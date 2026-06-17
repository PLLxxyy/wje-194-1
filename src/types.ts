export type TeaBase = '红茶' | '绿茶' | '乌龙';
export type Topping = '珍珠' | '椰果' | '布丁' | '仙草' | '芋圆' | '红豆';

export type ToppingStock = Record<Topping, number>;

export interface Order {
  id: string;
  customerName: string;
  desiredTea: TeaBase;
  desiredToppings: Topping[];
  desiredSweetness: number;   // 0-100
  desiredIce: number;         // 0-100
  baseReward: number;
  timeLimit: number;          // seconds
  createdAt: number;          // timestamp
}

export interface MadeDrink {
  tea: TeaBase;
  toppings: Topping[];
  sweetness: number;
  ice: number;
}

export interface OrderResult {
  order: Order;
  drink: MadeDrink;
  satisfaction: number;       // 0-100
  tip: number;
  totalReward: number;
  review: string;
  stars: number;              // 1-5
}

export interface DailyRecord {
  day: number;
  revenue: number;
  ordersCompleted: number;
  avgSatisfaction: number;
}

export interface GameState {
  gold: number;
  day: number;
  ordersCompletedToday: number;
  dailyRevenue: number;
  totalEarned: number;
  shopLevel: number;          // 1-5
  unlockedToppings: Topping[];
  toppingStock: ToppingStock;
  currentOrders: Order[];
  history: DailyRecord[];
  reviews: OrderResult[];
  lastPlayTime: number;
}

export type Page = 'shop' | 'making' | 'upgrade' | 'stats';
