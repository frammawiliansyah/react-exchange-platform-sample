/**
 * Order book panel: asks (red) above mid price, bids (green) below.
 * Uses getMockOrderBook(selectedSymbol, mid) for synthetic depth; mid from store price.
 */
import { memo, useMemo } from 'react';
import { useMarketStore } from '../store/marketStore';
import { formatPrice } from '../utils/format';
import { getMockOrderBook } from '../utils/mockData';
import type { OrderBookLevel } from '../types/market';

const ROWS = 14;
const DEPTH_PCT_MAX = 0.5;

/** Bid depth bar (green). */
function DepthBar({ pct }: { pct: number }) {
  return (
    <div
      className="absolute inset-y-0 right-0 bg-green-500/25 rounded-l transition-all duration-300"
      style={{ width: `${Math.min(pct * 100, 100)}%` }}
      aria-hidden
    />
  );
}

/** Ask depth bar (red). */
function AskBar({ pct }: { pct: number }) {
  return (
    <div
      className="absolute inset-y-0 right-0 bg-red-500/25 rounded-l transition-all duration-300"
      style={{ width: `${Math.min(pct * 100, 100)}%` }}
      aria-hidden
    />
  );
}

/** Single row: depth bar, price, size; type drives color and bar component. */
const OrderBookRow = memo(function OrderBookRow({
  price,
  size,
  total,
  maxTotal,
  type,
}: {
  price: number;
  size: number;
  total: number;
  maxTotal: number;
  type: 'bid' | 'ask';
}) {
  const pct = maxTotal > 0 ? total / maxTotal : 0;
  const Bar = type === 'bid' ? DepthBar : AskBar;
  const priceClass = type === 'bid' ? 'text-green-400' : 'text-red-400';
  return (
    <div className="relative flex items-center justify-between py-0.5 sm:py-1 px-1.5 sm:px-2 rounded text-[10px] sm:text-xs font-mono hover:bg-[#2b3139]/30 transition-colors min-w-0">
      <Bar pct={pct * DEPTH_PCT_MAX} />
      <span className={`relative z-10 font-semibold truncate ${priceClass}`}>{formatPrice(price)}</span>
      <span className="relative z-10 text-gray-400 tabular-nums shrink-0 ml-1">{size.toFixed(4)}</span>
    </div>
  );
});

export const OrderBook = memo(function OrderBook() {
  const selectedSymbol = useMarketStore((s) => s.selectedSymbol);
  const price = useMarketStore((s) => s.prices.get(selectedSymbol));
  const mid = price?.price ?? 0;

  const { bids, asks } = useMemo(() => {
    if (mid <= 0) return { bids: [] as OrderBookLevel[], asks: [] as OrderBookLevel[] };
    return getMockOrderBook(selectedSymbol, mid);
  }, [selectedSymbol, mid]);

  const asksSlice = asks.slice(0, ROWS);
  const bidsSlice = bids.slice(0, ROWS);
  const maxBidTotal = Math.max(...bidsSlice.map((b) => b.total ?? 0), 1);
  const maxAskTotal = Math.max(...asksSlice.map((a) => a.total ?? 0), 1);

  return (
    <div className="h-full flex flex-col min-h-0 overflow-hidden min-w-0">
      {/* Header */}
      <div className="shrink-0 px-2 sm:px-3 py-2 border-b border-[#2b3139]/80 bg-[#0b0e11]/40 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-yellow-400/10 border border-yellow-400/20 flex items-center justify-center">
              <svg className="w-3.5 h-3.5 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <div>
              <h3 className="text-white text-xs font-bold tracking-tight">Order Book</h3>
              <span className="text-[10px] text-gray-500 font-medium">{selectedSymbol}</span>
            </div>
          </div>
        </div>
      </div>
      {/* Column labels */}
      <div className="shrink-0 flex items-center justify-between px-2 sm:px-3 py-1.5 text-[10px] text-gray-500 uppercase tracking-wider font-medium border-b border-[#2b3139]/50">
        <span>Price</span>
        <span>Size</span>
      </div>
      {/* Book content */}
      <div className="flex-1 min-h-0 overflow-hidden flex flex-col gap-0 px-1 sm:px-2 py-1 min-w-0">
        <div className="flex-1 min-h-0 overflow-y-auto space-y-0">
          {asksSlice.map((a, i) => (
            <OrderBookRow
              key={`a-${i}-${a.price}`}
              price={a.price}
              size={a.size}
              total={a.total ?? 0}
              maxTotal={maxAskTotal}
              type="ask"
            />
          ))}
        </div>
        <div className="shrink-0 py-2.5 px-3 my-1.5 rounded-xl bg-gradient-to-r from-[#0b0e11] to-[#1e2329] border border-yellow-400/20 text-center">
          <span className="text-base font-mono font-bold text-yellow-400 tabular-nums">
            {mid > 0 ? formatPrice(mid) : '—'}
          </span>
          <span className="block text-[9px] text-gray-500 mt-0.5 uppercase tracking-wider">Mid</span>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto space-y-0">
          {bidsSlice.map((b, i) => (
            <OrderBookRow
              key={`b-${i}-${b.price}`}
              price={b.price}
              size={b.size}
              total={b.total ?? 0}
              maxTotal={maxBidTotal}
              type="bid"
            />
          ))}
        </div>
      </div>
    </div>
  );
});
