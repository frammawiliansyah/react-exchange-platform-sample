/**
 * Left sidebar: Watchlist with Crypto/Stocks/Forex tabs and ticker list.
 * Selecting a ticker updates store selectedSymbol (chart + order book + stats).
 * Uses store prices/directions for live price and flash color.
 */
import { memo, useCallback } from 'react';
import { useMarketStore } from '../store/marketStore';
import { formatPercent, formatPrice } from '../utils/format';
import type { AssetClass, PriceDirection, Ticker } from '../types/market';

/** Tabs for filtering by asset class. */
const ASSET_TABS: { label: string; value: AssetClass; icon: React.ReactNode }[] = [
  {
    label: 'Crypto',
    value: 'crypto',
    icon: (
      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83M19.07 4.93l-2.83 2.83M7.76 16.24l-2.83 2.83" />
        <circle cx="12" cy="12" r="4" />
      </svg>
    ),
  },
  {
    label: 'Stocks',
    value: 'stocks',
    icon: (
      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 18l6-6 4 4 8-8" />
        <path d="M21 12v9H3" />
      </svg>
    ),
  },
  {
    label: 'Forex',
    value: 'forex',
    icon: (
      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
      </svg>
    ),
  },
];

/** Two-letter symbol prefix for avatar (e.g. BTC, ETH). */
function getSymbolIcon(symbol: string): string {
  const s = symbol.split('/')[0] ?? symbol;
  return s.slice(0, 2).toUpperCase();
}

/** Map change % to bar width 0..100 (50 = neutral). */
function trendBarPct(changePercent24h: number): number {
  const clamped = Math.max(-100, Math.min(100, changePercent24h));
  return 50 + clamped * 0.5;
}

function colorClass(direction: PriceDirection): string {
  switch (direction) {
    case 'up': return 'text-green-400';
    case 'down': return 'text-red-400';
    default: return 'text-gray-400';
  }
}

/** One ticker row: direction bar, icon, symbol, price, change %, mini trend bar. */
const WatchlistRow = memo(function WatchlistRow({
  ticker,
  isSelected,
  onSelect,
}: {
  ticker: Ticker;
  isSelected: boolean;
  onSelect: (symbol: string) => void;
}) {
  const price = useMarketStore((s) => s.prices.get(ticker.symbol));
  const direction = useMarketStore((s) => s.directions.get(ticker.symbol) ?? 'neutral');

  const handleClick = useCallback(() => {
    onSelect(ticker.symbol);
  }, [onSelect, ticker.symbol]);

  const isUp = price ? price.changePercent24h >= 0 : false;
  const trendWidth = price ? trendBarPct(price.changePercent24h) : 50;

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`group w-full text-left rounded-lg sm:rounded-xl transition-all duration-200 cursor-pointer overflow-hidden min-w-0
        ${isSelected
          ? 'bg-gradient-to-r from-yellow-400/15 to-transparent border border-yellow-400/40 shadow-[0_0_20px_rgba(250,204,21,0.08)]'
          : 'border border-transparent hover:bg-[#2b3139]/50 hover:border-[#2b3139]/60'
        }`}
    >
      <div className="flex items-center gap-3 p-2.5">
        {/* Left: accent + avatar */}
        <div className="flex items-center gap-2 shrink-0">
          <div
            className={`w-0.5 h-8 rounded-full transition-colors ${
              direction === 'up' ? 'bg-green-500' : direction === 'down' ? 'bg-red-500' : 'bg-gray-500'
            }`}
            aria-hidden
          />
          <div className="w-9 h-9 rounded-lg bg-[#0b0e11] border border-[#2b3139] flex items-center justify-center">
            <span className="text-[10px] font-bold text-yellow-400/90">{getSymbolIcon(ticker.symbol)}</span>
          </div>
        </div>

        {/* Center: symbol + name + mini trend bar */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-white truncate">{ticker.symbol}</span>
            <span className={`text-xs font-mono font-semibold shrink-0 ${colorClass(direction)}`}>
              {price ? formatPrice(price.price) : '—'}
            </span>
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-[10px] text-gray-500 truncate">{ticker.name}</span>
            {price && (
              <span
                className={`shrink-0 text-[10px] font-mono font-medium px-1.5 py-0.5 rounded ${
                  isUp ? 'bg-green-500/15 text-green-400' : 'bg-red-500/15 text-red-400'
                }`}
              >
                {formatPercent(price.changePercent24h)}
              </span>
            )}
          </div>
          {/* Mini trend bar */}
          {price && (
            <div className="mt-1.5 h-0.5 w-full rounded-full bg-[#0b0e11] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isUp ? 'bg-green-500/60' : 'bg-red-500/60'
                }`}
                style={{ width: `${trendWidth}%` }}
              />
            </div>
          )}
        </div>

        {/* Right: chevron on hover */}
        <div className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
          <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>
    </button>
  );
});

export const Watchlist = memo(function Watchlist() {
  const tickers = useMarketStore((s) => s.tickers);
  const selectedAssetClass = useMarketStore((s) => s.selectedAssetClass);
  const selectedSymbol = useMarketStore((s) => s.selectedSymbol);
  const setSelectedSymbol = useMarketStore((s) => s.setSelectedSymbol);
  const setSelectedAssetClass = useMarketStore((s) => s.setSelectedAssetClass);

  const filtered = tickers.filter((t) => t.assetClass === selectedAssetClass);

  const handleSelect = useCallback(
    (symbol: string) => {
      setSelectedSymbol(symbol);
    },
    [setSelectedSymbol],
  );

  return (
    <div className="bg-[#1e2329] rounded-xl border border-[#2b3139] flex flex-col h-full min-h-0 overflow-hidden min-w-0">
      {/* Header */}
      <div className="shrink-0 px-3 pt-2.5 pb-2 border-b border-[#2b3139]/80">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-yellow-400/10 border border-yellow-400/20 flex items-center justify-center">
              <svg className="w-4 h-4 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </div>
            <div>
              <h2 className="text-white text-sm font-bold tracking-tight">Watchlist</h2>
              <p className="text-[10px] text-gray-500">Select a market</p>
            </div>
          </div>
        </div>
      </div>

      {/* Asset class tabs - contained, no overflow */}
      <div className="shrink-0 px-2 sm:px-3 pt-2 pb-2 min-w-0 overflow-hidden">
        <div className="flex gap-0.5 sm:gap-1 p-1 rounded-lg sm:rounded-xl bg-[#0b0e11] border border-[#2b3139]/60 min-w-0 overflow-hidden">
          {ASSET_TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setSelectedAssetClass(tab.value)}
              className={`flex-1 min-w-0 flex items-center justify-center gap-1 py-1.5 sm:py-2 px-1 sm:px-2 rounded-md sm:rounded-lg text-[10px] sm:text-xs font-medium transition-all duration-200 overflow-hidden
                ${selectedAssetClass === tab.value
                  ? 'bg-yellow-400/15 text-yellow-400 border border-yellow-400/30 shadow-sm'
                  : 'text-gray-500 border border-transparent hover:text-gray-300 hover:bg-[#1e2329]/60'
                }`}
            >
              {tab.icon}
              <span className="truncate">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Ticker list */}
      <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-2 sm:px-3 pb-2 sm:pb-3 space-y-1.5">
        {filtered.map((ticker) => (
          <WatchlistRow
            key={ticker.symbol}
            ticker={ticker}
            isSelected={selectedSymbol === ticker.symbol}
            onSelect={handleSelect}
          />
        ))}
      </div>
    </div>
  );
});
