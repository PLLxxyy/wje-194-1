import React from 'react';
import { useGame } from '../GameContext';
import { ALL_TOPPINGS, SHOP_UPGRADES, getToppingMaxStock, NEW_TOPPING_BONUS_STOCK } from '../constants';

export default function UpgradeShop() {
  const { state, buyTopping, upgradeShop } = useGame();

  const nextUpgrade = SHOP_UPGRADES.find(u => u.level === state.shopLevel + 1);

  return (
    <div>
      <div className="card">
        <div className="card-title">💰 当前金币: <span style={{ color: '#ff9800' }}>{state.gold}</span></div>
        <div className="level-badge">
          🏪 当前: {SHOP_UPGRADES[state.shopLevel - 1]?.name} (等级 {state.shopLevel})
        </div>
      </div>

      {/* Shop Upgrade */}
      <div className="card">
        <div className="card-title">🏗️ 店铺升级</div>
        <div className="shop-section">
          {SHOP_UPGRADES.map((upgrade) => {
            const isCurrent = upgrade.level === state.shopLevel;
            const isOwned = upgrade.level <= state.shopLevel;
            const isNext = upgrade.level === state.shopLevel + 1;
            const maxStock = getToppingMaxStock(upgrade.level);

            return (
              <div key={upgrade.level} className={`shop-item ${isOwned ? 'owned' : ''}`}>
                <div className="shop-item-info">
                  <div className="shop-item-name">
                    {isCurrent ? '▶ ' : ''}{upgrade.name}
                    {isOwned && !isCurrent ? ' ✓' : ''}
                  </div>
                  <div className="shop-item-desc">
                    {upgrade.desc}
                    {upgrade.bonus > 0 && ` (小费+${Math.round(upgrade.bonus * 100)}%)`}
                    <div style={{ fontSize: 12, color: '#666', marginTop: 4 }}>
                      配料库存上限: {maxStock} 份/天
                    </div>
                  </div>
                </div>
                {isOwned ? (
                  isCurrent ? (
                    <span className="shop-buy-btn owned-btn">当前</span>
                  ) : null
                ) : isNext ? (
                  <button
                    className={`shop-buy-btn ${state.gold >= upgrade.cost ? 'can-buy' : 'cannot-buy'}`}
                    onClick={() => upgradeShop()}
                  >
                    {upgrade.cost} 金币
                  </button>
                ) : (
                  <span style={{ fontSize: 12, color: '#ccc' }}>未解锁</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Toppings */}
      <div className="card">
        <div className="card-title">🫘 解锁配料</div>
        <div className="shop-section">
          {ALL_TOPPINGS.map(({ name, cost, desc }) => {
            const owned = state.unlockedToppings.includes(name);
            const stock = state.toppingStock[name] ?? 0;
            const currentMaxStock = getToppingMaxStock(state.shopLevel);
            return (
              <div key={name} className={`shop-item ${owned ? 'owned' : ''}`}>
                <div className="shop-item-info">
                  <div className="shop-item-name">{name} {owned ? '✓' : ''}</div>
                  <div className="shop-item-desc">
                    {desc}
                    {owned ? (
                      <div style={{ fontSize: 12, color: '#666', marginTop: 4 }}>
                        今日库存: {stock} / {currentMaxStock}
                      </div>
                    ) : (
                      <div style={{ fontSize: 12, color: '#2196f3', marginTop: 4 }}>
                        解锁即送 {currentMaxStock + NEW_TOPPING_BONUS_STOCK} 份初始库存
                      </div>
                    )}
                  </div>
                </div>
                {!owned && (
                  <button
                    className={`shop-buy-btn ${state.gold >= cost ? 'can-buy' : 'cannot-buy'}`}
                    onClick={() => buyTopping(name, cost)}
                  >
                    {cost} 金币
                  </button>
                )}
                {owned && cost === 0 && (
                  <span style={{ fontSize: 12, color: '#999' }}>初始拥有</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Tips */}
      <div className="card">
        <div className="card-title">💡 经营建议</div>
        <p style={{ fontSize: 13, color: '#666', lineHeight: 1.8 }}>
          {state.shopLevel < 3
            ? '先升级店铺可以提高小费收入，解锁更多配料能满足更多顾客需求。'
            : state.unlockedToppings.length < 4
            ? '你的配料种类还不够丰富，试试解锁新配料吧！'
            : '你的店铺已经很不错了，继续提升满意度来赚取更多小费！'}
        </p>
      </div>
    </div>
  );
}
