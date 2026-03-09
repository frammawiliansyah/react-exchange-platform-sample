/**
 * Mock market data for the exchange dashboard (frontend only, no backend).
 * - simulatePriceTick: random walk around base prices per asset class volatility.
 * - generateHistoricalCandles: deterministic-ish OHLCV history.
 * - getMockOrderBook: synthetic bids/asks around mid price.
 * - MOCK_POSITIONS / MOCK_OPEN_ORDERS: static sample data.
 */
import type { AssetClass, CandleData, MarketPrice, OpenOrder, OrderBookLevel, Position } from '../types/market';

/** Base prices used for random walk and candle generation. */
const BASE_PRICES: Record<string, number> = {
  'BTC/USD': 67_450.0,
  'ETH/USD': 3_520.0,
  'SOL/USD': 148.5,
  'XRP/USD': 0.625,
  'AAPL': 178.25,
  'TSLA': 245.8,
  'MSFT': 415.6,
  'NVDA': 875.3,
  'EUR/USD': 1.0865,
  'GBP/USD': 1.2715,
  'USD/JPY': 151.35,
  'AUD/USD': 0.6545,
};

/** Volatility factor per asset class for price simulation. */
function volatility(assetClass: AssetClass): number {
  switch (assetClass) {
    case 'crypto': return 0.003;
    case 'stocks': return 0.001;
    case 'forex': return 0.0003;
  }
}

/** Infer asset class from symbol (crypto: X/USD except forex pairs; forex: EUR/USD etc; else stocks). */
function getAssetClass(symbol: string): AssetClass {
  if (symbol.includes('/USD') && !['EUR/USD', 'GBP/USD', 'USD/JPY', 'AUD/USD'].includes(symbol)) return 'crypto';
  if (['EUR/USD', 'GBP/USD', 'USD/JPY', 'AUD/USD'].includes(symbol)) return 'forex';
  return 'stocks';
}

/** Persists last simulated price per symbol for continuity. */
const priceState = new Map<string, number>();

/** Simulate one price tick (random walk); updates priceState and returns full MarketPrice. */
export function simulatePriceTick(symbol: string): MarketPrice {
  const base = priceState.get(symbol) ?? BASE_PRICES[symbol] ?? 100;
  const vol = volatility(getAssetClass(symbol));
  const delta = base * vol * (Math.random() - 0.5) * 2;
  const price = Math.max(base + delta, base * 0.5);
  priceState.set(symbol, price);

  const spreadFactor = getAssetClass(symbol) === 'forex' ? 0.0001 : 0.001;
  const spread = price * spreadFactor;
  const change24h = price - (BASE_PRICES[symbol] ?? 100);
  const changePercent24h = (change24h / (BASE_PRICES[symbol] ?? 100)) * 100;

  return {
    symbol,
    price,
    change24h,
    changePercent24h,
    high24h: Math.max(price * 1.02, BASE_PRICES[symbol] ?? 100),
    low24h: Math.min(price * 0.98, (BASE_PRICES[symbol] ?? 100) * 0.97),
    volume24h: Math.random() * 1_000_000_000 + 500_000_000,
    spread,
    bid: price - spread / 2,
    ask: price + spread / 2,
    lastUpdated: Date.now(),
  };
}

/** Generate count 1-minute candles ending at now; updates priceState for selected symbol. */
export function generateHistoricalCandles(symbol: string, count = 200): CandleData[] {
  const candles: CandleData[] = [];
  const base = BASE_PRICES[symbol] ?? 100;
  const vol = volatility(getAssetClass(symbol));
  let current = base * (1 - vol * 50);
  const now = Math.floor(Date.now() / 1000);
  const interval = 60; // 1-minute candles

  for (let i = 0; i < count; i++) {
    const open = current;
    const change = current * vol * (Math.random() - 0.48) * 2;
    const close = open + change;
    const high = Math.max(open, close) + Math.abs(change) * Math.random();
    const low = Math.min(open, close) - Math.abs(change) * Math.random();
    current = close;

    candles.push({
      time: now - (count - i) * interval,
      open,
      high,
      low,
      close,
      volume: Math.random() * 1_000_000 + 100_000,
    });
  }

  priceState.set(symbol, current);
  return candles;
}

/** Mock orderbook levels around mid price. Frontend only. */
export function getMockOrderBook(symbol: string, midPrice: number): { bids: OrderBookLevel[]; asks: OrderBookLevel[] } {
  const step = symbol.includes('USD') && !symbol.startsWith('USD') ? (midPrice < 1 ? 0.0001 : midPrice * 0.0001) : midPrice * 0.0002;
  const bids: OrderBookLevel[] = [];
  const asks: OrderBookLevel[] = [];
  let bidTotal = 0;
  let askTotal = 0;
  for (let i = 0; i < 12; i++) {
    const p = midPrice - (i + 1) * step;
    const size = Math.random() * 2 + 0.1;
    bidTotal += size;
    bids.push({ price: p, size, total: bidTotal });
  }
  for (let i = 0; i < 12; i++) {
    const p = midPrice + (i + 1) * step;
    const size = Math.random() * 2 + 0.1;
    askTotal += size;
    asks.push({ price: p, size, total: askTotal });
  }
  return { bids, asks };
}

/** Mock open positions. Frontend only. */
export const MOCK_POSITIONS: Position[] = [
  { id: '1', symbol: 'BTC/USD', side: 'long', size: 0.05, entryPrice: 66_200, markPrice: 67_450, unrealizedPnl: 62.5, unrealizedPnlPercent: 1.89, leverage: 10, liquidationPrice: 59_580, margin: 331, marginType: 'isolated', openedAt: Date.now() - 86400_000 * 2 },
  { id: '2', symbol: 'ETH/USD', side: 'short', size: 2, entryPrice: 3_600, markPrice: 3_520, unrealizedPnl: 160, unrealizedPnlPercent: 2.22, leverage: 5, liquidationPrice: 3_960, margin: 1440, marginType: 'cross', openedAt: Date.now() - 86400_000 * 1 },
  { id: '3', symbol: 'SOL/USD', side: 'long', size: 10, entryPrice: 145, markPrice: 148.5, unrealizedPnl: 35, unrealizedPnlPercent: 2.41, leverage: 20, liquidationPrice: 137.75, margin: 72.5, marginType: 'isolated', openedAt: Date.now() - 3600_000 * 12 },
];

/** Mock open orders. Frontend only. */
export const MOCK_OPEN_ORDERS: OpenOrder[] = [
  { id: 'o1', symbol: 'BTC/USD', side: 'buy', type: 'limit', price: 66_000, amount: 0.02, filled: 0, status: 'open', createdAt: Date.now() - 3600_000, reduceOnly: false },
  { id: 'o2', symbol: 'ETH/USD', side: 'sell', type: 'limit', price: 3_600, amount: 1.5, filled: 0.5, status: 'partially_filled', createdAt: Date.now() - 1800_000, avgFillPrice: 3_580, reduceOnly: false },
  { id: 'o3', symbol: 'SOL/USD', side: 'buy', type: 'market', price: null, amount: 5, filled: 0, status: 'open', createdAt: Date.now() - 600_000 },
  { id: 'o4', symbol: 'BTC/USD', side: 'sell', type: 'limit', price: 68_000, amount: 0.01, filled: 0, status: 'open', createdAt: Date.now() - 7200_000, reduceOnly: true },
];
