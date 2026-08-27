export type MarketCategory =
  | "politics"
  | "economics"
  | "sports"
  | "crypto"
  | "science"
  | "culture";

export type MarketStatus = "open" | "closed" | "resolved";
export type OrderSide = "yes" | "no";
export type OrderType = "buy" | "sell";
export type OrderStatus = "open" | "partial" | "filled" | "cancelled";
export type Resolution = "yes" | "no" | null;

export interface Market {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: MarketCategory;
  status: MarketStatus;
  closeTime: string;
  resolution: Resolution;
  yesPrice: number;
  volume: number;
  liquidity: number;
  imageUrl?: string;
}

export interface OrderBookLevel {
  price: number;
  quantity: number;
}

export interface OrderBook {
  yesBids: OrderBookLevel[];
  yesAsks: OrderBookLevel[];
  noBids: OrderBookLevel[];
  noAsks: OrderBookLevel[];
}

export interface Position {
  marketId: string;
  marketTitle: string;
  yesShares: number;
  noShares: number;
  avgYesCost: number;
  avgNoCost: number;
  currentValue: number;
  pnl: number;
}

export interface UserPortfolio {
  balance: number;
  portfolioValue: number;
  totalPnl: number;
  positions: Position[];
}

export const PLATFORM_FEE_BPS = 200; // 2%
export const MIN_ORDER_CENTS = 1;
export const MAX_PRICE_CENTS = 99;

export function formatCents(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export function formatPrice(cents: number): string {
  return `${cents}¢`;
}

export function impliedProbability(yesPriceCents: number): number {
  return Math.round(yesPriceCents);
}
