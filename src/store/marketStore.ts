/**
 * Global market state (Zustand): tickers, prices, directions, selected symbol/asset class, candles.
 * Actions: setSelectedSymbol, setSelectedAssetClass, updatePrice, updateCandles, appendCandle.
 * updatePrice also derives PriceDirection (up/down/neutral) from previous price.
 */
import { create } from 'zustand';
import type { AssetClass, CandleData, MarketPrice, PriceDirection, Ticker } from '../types/market';

/** Static list of tradeable instruments (crypto, stocks, forex). */
const TICKERS: readonly Ticker[] = [
  { symbol: 'BTC/USD', name: 'Bitcoin', assetClass: 'crypto' },
  { symbol: 'ETH/USD', name: 'Ethereum', assetClass: 'crypto' },
  { symbol: 'SOL/USD', name: 'Solana', assetClass: 'crypto' },
  { symbol: 'XRP/USD', name: 'Ripple', assetClass: 'crypto' },
  { symbol: 'AAPL', name: 'Apple Inc.', assetClass: 'stocks' },
  { symbol: 'TSLA', name: 'Tesla Inc.', assetClass: 'stocks' },
  { symbol: 'MSFT', name: 'Microsoft', assetClass: 'stocks' },
  { symbol: 'NVDA', name: 'NVIDIA', assetClass: 'stocks' },
  { symbol: 'EUR/USD', name: 'Euro/Dollar', assetClass: 'forex' },
  { symbol: 'GBP/USD', name: 'Pound/Dollar', assetClass: 'forex' },
  { symbol: 'USD/JPY', name: 'Dollar/Yen', assetClass: 'forex' },
  { symbol: 'AUD/USD', name: 'Aussie/Dollar', assetClass: 'forex' },
] as const;

interface MarketState {
  /** All available tickers. */
  tickers: readonly Ticker[];
  /** Last known price per symbol. */
  prices: Map<string, MarketPrice>;
  /** Last tick direction per symbol (for flash color). */
  directions: Map<string, PriceDirection>;
  /** Currently selected symbol (drives chart and order book). */
  selectedSymbol: string;
  /** Active watchlist tab filter. */
  selectedAssetClass: AssetClass;
  /** OHLCV candles for selected symbol. */
  candles: CandleData[];
  /** Select symbol and clear candles so chart can reload. */
  setSelectedSymbol: (symbol: string) => void;
  setSelectedAssetClass: (assetClass: AssetClass) => void;
  /** Update price and derive direction; replaces Maps to trigger re-renders. */
  updatePrice: (price: MarketPrice) => void;
  updateCandles: (candles: CandleData[]) => void;
  /** Append or update last candle by time (merge same-time updates). */
  appendCandle: (candle: CandleData) => void;
}

export const useMarketStore = create<MarketState>((set, get) => ({
  tickers: TICKERS,
  prices: new Map(),
  directions: new Map(),
  selectedSymbol: 'BTC/USD',
  selectedAssetClass: 'crypto',
  candles: [],

  setSelectedSymbol: (symbol: string) => {
    set({ selectedSymbol: symbol, candles: [] });
  },

  setSelectedAssetClass: (assetClass: AssetClass) => {
    set({ selectedAssetClass: assetClass });
  },

  /** Compute direction from previous price; clone Maps so React sees change. */
  updatePrice: (price: MarketPrice) => {
    const { prices, directions } = get();
    const prev = prices.get(price.symbol);
    let direction: PriceDirection = 'neutral';
    if (prev) {
      if (price.price > prev.price) direction = 'up';
      else if (price.price < prev.price) direction = 'down';
    }

    const nextPrices = new Map(prices);
    nextPrices.set(price.symbol, price);

    const nextDirections = new Map(directions);
    nextDirections.set(price.symbol, direction);

    set({ prices: nextPrices, directions: nextDirections });
  },

  updateCandles: (candles: CandleData[]) => {
    set({ candles });
  },

  /** If candle time matches last, update in place; otherwise append. */
  appendCandle: (candle: CandleData) => {
    const { candles } = get();
    const last = candles[candles.length - 1];
    if (last && last.time === candle.time) {
      const updated = [...candles];
      updated[updated.length - 1] = candle;
      set({ candles: updated });
    } else {
      set({ candles: [...candles, candle] });
    }
  },
}));
