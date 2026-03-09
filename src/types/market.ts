/**
 * Shared TypeScript types and interfaces for the exchange dashboard.
 * Covers: tickers, market prices, candles, order book, positions, open orders.
 */
export type AssetClass = 'crypto' | 'stocks' | 'forex';

/** Instrument metadata (symbol, name, asset class). */
export interface Ticker {
  readonly symbol: string;
  readonly name: string;
  readonly assetClass: AssetClass;
}

/** Live price and 24h stats for one symbol. */
export interface MarketPrice {
  readonly symbol: string;
  readonly price: number;
  readonly change24h: number;
  readonly changePercent24h: number;
  readonly high24h: number;
  readonly low24h: number;
  readonly volume24h: number;
  readonly spread: number;
  readonly bid: number;
  readonly ask: number;
  readonly lastUpdated: number;
}

/** OHLCV candle (time in seconds, typically UTCTimestamp). */
export interface CandleData {
  readonly time: number;
  readonly open: number;
  readonly high: number;
  readonly low: number;
  readonly close: number;
  readonly volume: number;
}

export type PriceDirection = 'up' | 'down' | 'neutral';

/** Ticker with live price and direction (for watchlist display). */
export interface WatchlistItem extends Ticker {
  readonly price: number;
  readonly change24h: number;
  readonly changePercent24h: number;
  readonly direction: PriceDirection;
}

/** Single level in order book (price, size, optional cumulative total). */
export interface OrderBookLevel {
  readonly price: number;
  readonly size: number;
  readonly total?: number;
}

/** Open position with PnL, leverage, margin, liquidation. */
export interface Position {
  readonly id: string;
  readonly symbol: string;
  readonly side: 'long' | 'short';
  readonly size: number;
  readonly entryPrice: number;
  readonly markPrice: number;
  readonly unrealizedPnl: number;
  readonly unrealizedPnlPercent: number;
  readonly leverage?: number;
  readonly liquidationPrice?: number | null;
  readonly margin?: number;
  readonly marginType?: 'cross' | 'isolated';
  readonly openedAt?: number;
}

export type OrderType = 'market' | 'limit';
export type OrderSide = 'buy' | 'sell';

/** Open order (limit/market) with fill status and optional reduce-only/trigger. */
export interface OpenOrder {
  readonly id: string;
  readonly symbol: string;
  readonly side: OrderSide;
  readonly type: OrderType;
  readonly price: number | null;
  readonly amount: number;
  readonly filled: number;
  readonly status: 'open' | 'partially_filled';
  readonly createdAt: number;
  readonly reduceOnly?: boolean;
  readonly triggerPrice?: number | null;
  readonly avgFillPrice?: number | null;
}
