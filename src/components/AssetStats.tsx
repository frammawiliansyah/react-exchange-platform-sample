/**
 * Selected asset stats: hero (symbol, price, change), 24h range bar, stat cards (volume, high, low, spread, bid, ask).
 * Reads selectedSymbol and prices/directions from store; no price = loading state.
 */
import { memo } from 'react';
import { useMarketStore } from '../store/marketStore';
import { formatPercent, formatPrice, formatSpread, formatVolume } from '../utils/format';

function getSymbolShort(symbol: string): string {
  return symbol.split('/')[0]?.slice(0, 2).toUpperCase() ?? symbol.slice(0, 2).toUpperCase();
}

/** Config for each stat card (key, label, formatter, icon, accent class). */
const STAT_CONFIG: Array<{
  key: keyof Pick<
    import('../types/market').MarketPrice,
    'volume24h' | 'high24h' | 'low24h' | 'spread' | 'bid' | 'ask'
  >;
  label: string;
  format: (v: number) => string;
  icon: React.ReactNode;
  accent: string;
}> = [
  {
    key: 'volume24h',
    label: '24h Volume',
    format: formatVolume,
    accent: 'border-l-4 border-l-blue-500/60 bg-blue-500/5',
    icon: (
      <svg className="w-4 h-4 text-blue-400/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
      </svg>
    ),
  },
  {
    key: 'high24h',
    label: '24h High',
    format: formatPrice,
    accent: 'border-l-4 border-l-green-500/60 bg-green-500/5',
    icon: (
      <svg className="w-4 h-4 text-green-400/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
      </svg>
    ),
  },
  {
    key: 'low24h',
    label: '24h Low',
    format: formatPrice,
    accent: 'border-l-4 border-l-red-500/60 bg-red-500/5',
    icon: (
      <svg className="w-4 h-4 text-red-400/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
      </svg>
    ),
  },
  {
    key: 'spread',
    label: 'Spread',
    format: formatSpread,
    accent: 'border-l-4 border-l-gray-500/60 bg-[#0b0e11]',
    icon: (
      <svg className="w-4 h-4 text-gray-400/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
      </svg>
    ),
  },
  {
    key: 'bid',
    label: 'Bid',
    format: formatPrice,
    accent: 'border-l-4 border-l-yellow-500/50 bg-yellow-500/5',
    icon: (
      <svg className="w-4 h-4 text-yellow-400/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    key: 'ask',
    label: 'Ask',
    format: formatPrice,
    accent: 'border-l-4 border-l-yellow-500/50 bg-yellow-500/5',
    icon: (
      <svg className="w-4 h-4 text-yellow-400/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
];

/** Single stat card with label, value, icon, and left accent border. */
const StatCard = memo(function StatCard({
  label,
  value,
  icon,
  accent,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  accent: string;
}) {
  return (
    <div className={`rounded-lg sm:rounded-xl border border-[#2b3139]/60 p-2 sm:p-3 flex flex-col gap-1 min-w-0 ${accent}`}>
      <div className="flex items-center justify-between gap-1">
        <span className="text-[10px] text-gray-500 uppercase tracking-wider font-medium truncate">{label}</span>
        {icon}
      </div>
      <span className="text-xs sm:text-sm font-mono font-semibold text-white truncate">{value}</span>
    </div>
  );
});

export const AssetStats = memo(function AssetStats() {
  const selectedSymbol = useMarketStore((s) => s.selectedSymbol);
  const price = useMarketStore((s) => s.prices.get(selectedSymbol));
  const direction = useMarketStore((s) => s.directions.get(selectedSymbol) ?? 'neutral');

  const priceColor = direction === 'up' ? 'text-green-400' : direction === 'down' ? 'text-red-400' : 'text-white';
  const isUp = price ? price.changePercent24h >= 0 : false;
  const rangePct =
    price && price.high24h > price.low24h
      ? ((price.price - price.low24h) / (price.high24h - price.low24h)) * 100
      : 50;

  if (!price) {
    return (
      <div className="bg-[#1e2329] rounded-xl border border-[#2b3139] p-3 sm:p-4 flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-xl bg-[#0b0e11] border border-[#2b3139] flex items-center justify-center animate-pulse">
          <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <div>
          <h2 className="text-white text-sm font-semibold">{selectedSymbol} Stats</h2>
          <p className="text-gray-500 text-xs">Waiting for market data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#1e2329] rounded-xl border border-[#2b3139] overflow-hidden min-w-0">
      {/* Hero: symbol + price + change */}
      <div className="relative px-3 sm:px-4 py-2.5 sm:py-3 border-b border-[#2b3139]/80">
        <div className="flex items-center justify-between gap-2 sm:gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-yellow-400/20 to-amber-600/10 border border-yellow-400/30 flex items-center justify-center shrink-0">
              <span className="text-yellow-400 font-bold text-sm">{getSymbolShort(selectedSymbol)}</span>
            </div>
            <div>
              <h2 className="text-white text-sm font-bold tracking-tight">{selectedSymbol}</h2>
              <p className="text-[10px] text-gray-500">Last price</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className={`text-xl sm:text-2xl font-mono font-bold tabular-nums ${priceColor}`}>
              {formatPrice(price.price)}
            </span>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-mono font-semibold ${
                isUp ? 'bg-green-500/15 text-green-400 border border-green-500/30' : 'bg-red-500/15 text-red-400 border border-red-500/30'
              }`}
            >
              {isUp ? (
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                </svg>
              ) : (
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                </svg>
              )}
              {formatPercent(price.changePercent24h)}
            </span>
          </div>
        </div>
        {/* 24h range bar */}
        <div className="mt-3">
          <div className="flex justify-between text-[10px] text-gray-500 font-mono mb-1">
            <span>{formatPrice(price.low24h)}</span>
            <span>24h range</span>
            <span>{formatPrice(price.high24h)}</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[#0b0e11] overflow-hidden">
            <div className="h-full flex rounded-full">
              <div
                className="bg-green-500/40 transition-all duration-300"
                style={{ width: `${rangePct}%` }}
              />
              <div className="w-1.5 h-full bg-white rounded-full shrink-0 shadow-sm" style={{ marginLeft: '-2px' }} />
              <div
                className="bg-red-500/40 flex-1 transition-all duration-300"
                style={{ width: `${100 - rangePct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Stat cards */}
      <div className="p-2 sm:p-3 min-w-0">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5 sm:gap-2 min-w-0">
          {STAT_CONFIG.map(({ key, label, format, icon, accent }) => (
            <StatCard
              key={key}
              label={label}
              value={format(price[key])}
              icon={icon}
              accent={accent}
            />
          ))}
        </div>
      </div>
    </div>
  );
});
