/**
 * Open orders tab: summary bar (count, total value, buy/sell counts) + list of order cards.
 * Data from MOCK_OPEN_ORDERS; Cancel is UI-only (no backend).
 */
import { memo } from 'react';
import { formatPrice, formatRelativeTime } from '../utils/format';
import { MOCK_OPEN_ORDERS } from '../utils/mockData';
import type { OpenOrder } from '../types/market';

/** Order notional: amount * (limit price or avg fill price). */
function orderValue(o: OpenOrder): number {
  const price = o.price ?? o.avgFillPrice ?? 0;
  return o.amount * price;
}

/** Single order card: symbol, side, type, status, value; price/amount/filled; progress bar; cancel. */
function OrderCard({ o }: { o: OpenOrder }) {
  const sideClass = o.side === 'buy' ? 'text-green-400' : 'text-red-400';
  const borderClass = o.side === 'buy' ? 'border-l-green-500/60' : 'border-l-red-500/60';
  const bgClass = o.side === 'buy' ? 'bg-green-500/5' : 'bg-red-500/5';
  const fillPct = o.amount > 0 ? (o.filled / o.amount) * 100 : 0;
  const remaining = o.amount - o.filled;
  const value = orderValue(o);

  return (
    <div
      className={`rounded-lg sm:rounded-xl border border-[#2b3139]/60 border-l-4 ${borderClass} ${bgClass} p-2 sm:p-3 space-y-2 sm:space-y-3 hover:border-[#2b3139] transition-colors min-w-0 overflow-hidden`}
    >
      {/* Row 1: Symbol, side, type, status, value */}
      <div className="flex items-center justify-between gap-2 flex-wrap min-w-0">
        <div className="flex items-center gap-2 flex-wrap min-w-0">
          <span className="text-white font-semibold text-xs sm:text-sm truncate">{o.symbol}</span>
          <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${sideClass} bg-black/20`}>
            {o.side}
          </span>
          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#0b0e11] border border-[#2b3139]/60 text-gray-400">
            {o.type}
          </span>
          {o.reduceOnly && (
            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-yellow-500/15 text-yellow-400 border border-yellow-500/30">
              Reduce
            </span>
          )}
          <span
            className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
              o.status === 'partially_filled' ? 'bg-yellow-500/15 text-yellow-400' : 'bg-gray-500/15 text-gray-400'
            }`}
          >
            {o.status === 'partially_filled' ? 'Partial' : 'Open'}
          </span>
        </div>
        <span className="text-[10px] sm:text-xs font-mono font-semibold text-white shrink-0">{formatPrice(value)}</span>
      </div>

      {/* Row 2: Price, Amount, Filled */}
      <div className="grid grid-cols-3 gap-1 sm:gap-2 text-[10px] min-w-0">
        <div className="min-w-0">
          <span className="text-gray-500 block uppercase tracking-wider mb-0.5">Price</span>
          <span className="font-mono text-gray-300 truncate block">
            {o.price != null ? formatPrice(o.price) : 'Market'}
          </span>
        </div>
        <div className="min-w-0">
          <span className="text-gray-500 block uppercase tracking-wider mb-0.5">Amount</span>
          <span className="font-mono text-white truncate block">{o.amount}</span>
        </div>
        <div className="min-w-0">
          <span className="text-gray-500 block uppercase tracking-wider mb-0.5">Filled</span>
          <span className="font-mono text-gray-400 truncate block">
            {o.filled} / {o.amount}
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div>
        <div className="h-1.5 w-full rounded-full bg-[#0b0e11] overflow-hidden">
          <div
            className="h-full rounded-full bg-yellow-500/70 transition-all duration-300"
            style={{ width: `${fillPct}%` }}
          />
        </div>
      </div>

      {/* Row 3: Avg fill (if partial), remaining, time, Cancel */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#2b3139]/50">
        <div className="flex items-center gap-3 flex-wrap text-[10px]">
          {o.avgFillPrice != null && o.filled > 0 && (
            <span className="text-gray-500">
              Avg fill <span className="font-mono text-gray-300">{formatPrice(o.avgFillPrice)}</span>
            </span>
          )}
          {remaining > 0 && (
            <span className="text-gray-500">
              Left <span className="font-mono text-gray-300">{remaining}</span>
            </span>
          )}
          <span className="text-gray-500">{formatRelativeTime(o.createdAt)}</span>
        </div>
        <button
          type="button"
          className="text-[10px] font-medium px-2 py-1 rounded text-red-400 hover:bg-red-500/20 border border-red-500/30 transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

/** Summary: order count, total value, buy/sell counts. */
function SummaryBar() {
  const totalValue = MOCK_OPEN_ORDERS.reduce((s, o) => s + orderValue(o), 0);
  const buyCount = MOCK_OPEN_ORDERS.filter((o) => o.side === 'buy').length;
  const sellCount = MOCK_OPEN_ORDERS.filter((o) => o.side === 'sell').length;

  return (
    <div className="shrink-0 flex items-center justify-between gap-2 sm:gap-3 px-2 sm:px-3 py-2 bg-[#0b0e11]/60 border-b border-[#2b3139]/60 rounded-t-xl min-w-0">
      <div className="flex items-center gap-4 flex-wrap">
        <div>
          <span className="text-[10px] text-gray-500 uppercase tracking-wider block">Orders</span>
          <span className="text-sm font-mono font-bold text-white">{MOCK_OPEN_ORDERS.length}</span>
        </div>
        <div>
          <span className="text-[10px] text-gray-500 uppercase tracking-wider block">Total value</span>
          <span className="text-sm font-mono font-semibold text-gray-300">{formatPrice(totalValue)}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-green-400/90">{buyCount} Buy</span>
          <span className="text-gray-500">·</span>
          <span className="text-[10px] text-red-400/90">{sellCount} Sell</span>
        </div>
      </div>
    </div>
  );
}

export const OpenOrders = memo(function OpenOrders() {
  const hasOrders = MOCK_OPEN_ORDERS.length > 0;

  return (
    <div className="h-full flex flex-col min-h-0 overflow-hidden min-w-0">
      <SummaryBar />
      {hasOrders ? (
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-2 space-y-2 min-w-0">
          {MOCK_OPEN_ORDERS.map((o) => (
            <OrderCard key={o.id} o={o} />
          ))}
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center py-12 px-4 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#0b0e11] border border-[#2b3139] flex items-center justify-center mb-3">
            <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <p className="text-gray-500 text-sm font-medium">No open orders</p>
          <p className="text-gray-600 text-xs mt-0.5">Orders you place will appear here</p>
        </div>
      )}
    </div>
  );
});
