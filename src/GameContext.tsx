import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { GameState, Order, MadeDrink, OrderResult, Page, Topping, DailyRecord } from './types';
import { DEFAULT_STATE, SHOP_UPGRADES, getToppingMaxStock, NEW_TOPPING_BONUS_STOCK } from './constants';
import { generateDayOrders, evaluateDrink, isOrderExpired } from './gameLogic';

const STORAGE_KEY = 'bubble_tea_shop_save';

function loadState(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as GameState;
      const merged = { ...DEFAULT_STATE, ...parsed };
      if (!merged.toppingStock) {
        const maxStock = getToppingMaxStock(merged.shopLevel);
        merged.toppingStock = {
          '珍珠': merged.unlockedToppings.includes('珍珠') ? maxStock : 0,
          '椰果': merged.unlockedToppings.includes('椰果') ? maxStock : 0,
          '布丁': merged.unlockedToppings.includes('布丁') ? maxStock : 0,
          '仙草': merged.unlockedToppings.includes('仙草') ? maxStock : 0,
          '芋圆': merged.unlockedToppings.includes('芋圆') ? maxStock : 0,
          '红豆': merged.unlockedToppings.includes('红豆') ? maxStock : 0,
        };
      }
      return merged;
    }
  } catch {}
  return { ...DEFAULT_STATE };
}

function saveState(state: GameState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

interface GameContextType {
  state: GameState;
  page: Page;
  setPage: (p: Page) => void;
  activeOrder: Order | null;
  setActiveOrder: (o: Order | null) => void;
  startNewDay: () => void;
  submitDrink: (drink: MadeDrink) => OrderResult;
  removeExpiredOrders: () => void;
  buyTopping: (topping: Topping, cost: number) => boolean;
  upgradeShop: () => boolean;
  showToast: (msg: string) => void;
  toast: string | null;
  goldFlash: boolean;
  lastResult: OrderResult | null;
  setLastResult: (r: OrderResult | null) => void;
  resetGame: () => void;
}

const GameContext = createContext<GameContextType | null>(null);

export function useGame(): GameContextType {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<GameState>(loadState);
  const [page, setPage] = useState<Page>('shop');
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [goldFlash, setGoldFlash] = useState(false);
  const [lastResult, setLastResult] = useState<OrderResult | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>();

  // Persist state
  useEffect(() => {
    saveState(state);
  }, [state]);

  const showToast = useCallback((msg: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(msg);
    toastTimer.current = setTimeout(() => setToast(null), 2000);
  }, []);

  const flashGold = useCallback(() => {
    setGoldFlash(true);
    setTimeout(() => setGoldFlash(false), 500);
  }, []);

  const startNewDay = useCallback(() => {
    setState(prev => {
      const orders = generateDayOrders(prev.unlockedToppings, prev.day);
      const maxStock = getToppingMaxStock(prev.shopLevel);
      const newStock = { ...prev.toppingStock };
      for (const topping of prev.unlockedToppings) {
        newStock[topping] = maxStock;
      }
      return {
        ...prev,
        currentOrders: orders,
        ordersCompletedToday: 0,
        dailyRevenue: 0,
        toppingStock: newStock,
        lastPlayTime: Date.now(),
      };
    });
    showToast('新的一天开始了！配料已补货');
    setPage('shop');
  }, [showToast]);

  const removeExpiredOrders = useCallback(() => {
    setState(prev => {
      const validOrders = prev.currentOrders.filter(o => !isOrderExpired(o));
      if (validOrders.length === prev.currentOrders.length) return prev;
      return { ...prev, currentOrders: validOrders };
    });
  }, []);

  const submitDrink = useCallback((drink: MadeDrink): OrderResult => {
    if (!activeOrder) throw new Error('No active order');

    const result = evaluateDrink(activeOrder, drink, state.shopLevel);

    setState(prev => {
      const newOrders = prev.currentOrders.filter(o => o.id !== activeOrder.id);
      const completed = prev.ordersCompletedToday + 1;
      const newRevenue = prev.dailyRevenue + result.totalReward;
      const newGold = prev.gold + result.totalReward;

      const newStock = { ...prev.toppingStock };
      for (const t of drink.toppings) {
        if (newStock[t] > 0) {
          newStock[t] -= 1;
        }
      }

      // Keep last 20 reviews
      const newReviews = [result, ...prev.reviews].slice(0, 20);

      let updatedState = {
        ...prev,
        gold: newGold,
        currentOrders: newOrders,
        ordersCompletedToday: completed,
        dailyRevenue: newRevenue,
        totalEarned: prev.totalEarned + result.totalReward,
        toppingStock: newStock,
        reviews: newReviews,
        lastPlayTime: Date.now(),
      };

      // If all orders done, end the day
      if (newOrders.length === 0) {
        const avgSat = newReviews.length > 0
          ? newReviews.slice(0, completed).reduce((s, r) => s + r.satisfaction, 0) / Math.min(completed, newReviews.length)
          : 0;

        const record: DailyRecord = {
          day: prev.day,
          revenue: newRevenue,
          ordersCompleted: completed,
          avgSatisfaction: Math.round(avgSat),
        };

        updatedState = {
          ...updatedState,
          day: prev.day + 1,
          history: [...prev.history, record],
        };
      }

      return updatedState;
    });

    flashGold();
    return result;
  }, [activeOrder, state.shopLevel, flashGold]);

  const buyTopping = useCallback((topping: Topping, cost: number): boolean => {
    if (state.gold < cost) {
      showToast('金币不足！');
      return false;
    }
    if (state.unlockedToppings.includes(topping)) {
      showToast('已经拥有这个配料了');
      return false;
    }
    const maxStock = getToppingMaxStock(state.shopLevel);
    setState(prev => ({
      ...prev,
      gold: prev.gold - cost,
      unlockedToppings: [...prev.unlockedToppings, topping],
      toppingStock: {
        ...prev.toppingStock,
        [topping]: maxStock + NEW_TOPPING_BONUS_STOCK,
      },
    }));
    flashGold();
    showToast(`解锁了「${topping}」！获得 ${maxStock + NEW_TOPPING_BONUS_STOCK} 份初始库存`);
    return true;
  }, [state.gold, state.unlockedToppings, state.shopLevel, showToast, flashGold]);

  const upgradeShop = useCallback((): boolean => {
    const nextLevel = state.shopLevel + 1;
    const upgrade = SHOP_UPGRADES.find(u => u.level === nextLevel);
    if (!upgrade) {
      showToast('已经是最高级了！');
      return false;
    }
    if (state.gold < upgrade.cost) {
      showToast('金币不足！');
      return false;
    }
    const newMaxStock = getToppingMaxStock(nextLevel);
    setState(prev => {
      const newStock = { ...prev.toppingStock };
      for (const topping of prev.unlockedToppings) {
        if (newStock[topping] < newMaxStock) {
          newStock[topping] = newMaxStock;
        }
      }
      return {
        ...prev,
        gold: prev.gold - upgrade.cost,
        shopLevel: nextLevel,
        toppingStock: newStock,
      };
    });
    flashGold();
    showToast(`店铺升级为「${upgrade.name}」！配料库存上限提升至 ${newMaxStock}，已补货`);
    return true;
  }, [state.gold, state.shopLevel, showToast, flashGold]);

  const resetGame = useCallback(() => {
    setState({ ...DEFAULT_STATE, lastPlayTime: Date.now() });
    setPage('shop');
    setActiveOrder(null);
    setLastResult(null);
    showToast('游戏已重置');
  }, [showToast]);

  return (
    <GameContext.Provider value={{
      state, page, setPage,
      activeOrder, setActiveOrder,
      startNewDay, submitDrink, removeExpiredOrders,
      buyTopping, upgradeShop,
      showToast, toast, goldFlash,
      lastResult, setLastResult,
      resetGame,
    }}>
      {children}
    </GameContext.Provider>
  );
}
