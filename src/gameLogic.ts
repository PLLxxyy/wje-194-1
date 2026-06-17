import { Order, TeaBase, Topping, MadeDrink, OrderResult, GameState } from './types';
import { TEA_BASES, ALL_TOPPINGS, CUSTOMER_NAMES, SHOP_UPGRADES, ORDERS_PER_DAY } from './constants';

let orderIdCounter = 0;

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickN<T>(arr: T[], n: number): T[] {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, n);
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function snapSweetness(v: number): number {
  return Math.round(v / 25) * 25;
}

function snapIce(v: number): number {
  const steps = [0, 25, 50, 75, 100];
  let closest = steps[0];
  for (const s of steps) {
    if (Math.abs(s - v) < Math.abs(closest - v)) closest = s;
  }
  return closest;
}

export function generateOrder(availableToppings: Topping[], day: number): Order {
  const toppingCount = Math.random() < 0.6 ? 1 : Math.random() < 0.8 ? 2 : 3;
  const desiredToppings = pickN(availableToppings, Math.min(toppingCount, availableToppings.length));
  const baseReward = 15 + Math.floor(day * 2.5) + desiredToppings.length * 5;

  return {
    id: `order_${++orderIdCounter}`,
    customerName: pick(CUSTOMER_NAMES),
    desiredTea: pick(TEA_BASES),
    desiredToppings,
    desiredSweetness: snapSweetness(randomInt(0, 100)),
    desiredIce: snapIce(randomInt(0, 100)),
    baseReward,
    timeLimit: 90 + Math.max(0, 30 - day * 2),
    createdAt: Date.now(),
  };
}

export function generateDayOrders(availableToppings: Topping[], day: number): Order[] {
  const count = Math.min(ORDERS_PER_DAY, 3 + Math.floor(day / 2));
  const orders: Order[] = [];
  for (let i = 0; i < count; i++) {
    orders.push(generateOrder(availableToppings, day));
  }
  return orders;
}

function calcSatisfaction(order: Order, drink: MadeDrink): number {
  let score = 0;

  // Tea match (30%)
  if (drink.tea === order.desiredTea) {
    score += 30;
  } else {
    score += 8;
  }

  // Toppings match (30%)
  const desiredSet = new Set(order.desiredToppings);
  const drinkSet = new Set(drink.toppings);
  let toppingHits = 0;
  for (const t of desiredSet) {
    if (drinkSet.has(t)) toppingHits++;
  }
  const toppingExtra = drinkSet.size - toppingHits;
  const toppingScore = desiredSet.size > 0
    ? (toppingHits / desiredSet.size) * 30 - toppingExtra * 3
    : (drinkSet.size === 0 ? 30 : 0);
  score += Math.max(0, Math.min(30, toppingScore));

  // Sweetness (20%)
  const sweetDiff = Math.abs(drink.sweetness - order.desiredSweetness);
  score += Math.max(0, 20 - sweetDiff * 0.4);

  // Ice (20%)
  const iceDiff = Math.abs(drink.ice - order.desiredIce);
  score += Math.max(0, 20 - iceDiff * 0.4);

  return Math.round(Math.max(0, Math.min(100, score)));
}

function getReviewText(satisfaction: number): string {
  if (satisfaction >= 90) return pick([
    '完美！这就是我想要的味道！',
    '太好喝了，下次还来！',
    '简直一模一样，太厉害了！',
    '每一口都是享受，好评！',
  ]);
  if (satisfaction >= 70) return pick([
    '还不错，挺好喝的。',
    '味道不错，下次可以更好。',
    '整体满意，继续保持！',
    '蛮好喝的，但还差一点点。',
  ]);
  if (satisfaction >= 50) return pick([
    '一般般吧，可以做得更好。',
    '味道还行，但不太是我想要的。',
    '凑合喝吧。',
    '下次记得按我说的做哦。',
  ]);
  return pick([
    '这跟我点的不一样啊...',
    '太难喝了，差评！',
    '完全不是我想要的味道。',
    '浪费钱了，不推荐。',
  ]);
}

function getStars(satisfaction: number): number {
  if (satisfaction >= 90) return 5;
  if (satisfaction >= 75) return 4;
  if (satisfaction >= 55) return 3;
  if (satisfaction >= 35) return 2;
  return 1;
}

export function evaluateDrink(order: Order, drink: MadeDrink, shopLevel: number): OrderResult {
  const satisfaction = calcSatisfaction(order, drink);

  // Tip = base * satisfaction factor * shop bonus
  const shopBonus = SHOP_UPGRADES[shopLevel - 1]?.bonus ?? 0;
  const tipRate = satisfaction >= 80 ? 0.5 : satisfaction >= 60 ? 0.2 : satisfaction >= 40 ? 0.05 : 0;
  const tip = Math.round(order.baseReward * tipRate * (1 + shopBonus));
  const totalReward = order.baseReward + tip;

  return {
    order,
    drink,
    satisfaction,
    tip,
    totalReward,
    review: getReviewText(satisfaction),
    stars: getStars(satisfaction),
  };
}

export function calcTimeRemaining(order: Order): number {
  const elapsed = (Date.now() - order.createdAt) / 1000;
  return Math.max(0, order.timeLimit - elapsed);
}

export function isOrderExpired(order: Order): boolean {
  return calcTimeRemaining(order) <= 0;
}
