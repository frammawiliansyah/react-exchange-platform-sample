/**
 * Positions tab: summary bar (unrealized PnL, count, margin) + list of position cards.
 * Data from MOCK_POSITIONS; Close/TP-SL are UI-only (no backend).
 */
import { memo } from 'react';
import { formatPrice, formatPercent, formatRelativeTime } from '../utils/format';
import { MOCK_POSITIONS } from '../utils/mockData';
import type { Position } from '../types/market';

/** Single position card: symbol, side, leverage, PnL, entry/mark/liq, size, margin, TP/SL, Close. */
function PositionCard({ p }: { p: Position }) {
  const pnlClass = p.unrealizedPnl >= 0 ? 'text-green-400' : 'text-red-400';
  const sideClass = p.side === 'long' ? 'text-green-400' : 'text-red-400';
  const borderClass = p.side === 'long' ? 'border-l-green-500/60' : 'border-l-red-500/60';
  const bgClass = p.side === 'long' ? 'bg-green-500/5' : 'bg-red-500/5';

  return (
    <div
      className={`rounded-lg sm:rounded-xl border border-[#2b3139]/60 border-l-4 ${borderClass} ${bgClass} p-2 sm:p-3 space-y-2 sm:space-y-3 hover:border-[#2b3139] transition-colors min-w-0 overflow-hidden`}
    >
      {/* Row 1: Symbol, side, leverage, PnL */}
      <div className="flex items-center justify-between gap-2 flex-wrap min-w-0">
        <div className="flex items-center gap-2 flex-wrap min-w-0">
          <span className="text-white font-semibold text-xs sm:text-sm truncate">{p.symbol}</span>
          <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${sideClass} bg-black/20`}>
            {p.side}
          </span>
          {p.leverage != null && (
            <span className="text-[10px] font-mono text-gray-400 bg-[#0b0e11] px-1.5 py-0.5 rounded border border-[#2b3139]/60">
              {p.leverage}x
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-sm font-mono font-bold ${pnlClass}`}>
            {formatPrice(p.unrealizedPnl)}
          </span>
          <span className={`text-xs font-mono font-medium ${pnlClass}`}>
            {formatPercent(p.unrealizedPnlPercent)}
          </span>
        </div>
      </div>

      {/* Row 2: Entry, Mark, Liq.Price */}
      <div className="grid grid-cols-3 gap-1 sm:gap-2 text-[10px] min-w-0">
        <div className="min-w-0">
          <span className="text-gray-500 block uppercase tracking-wider mb-0.5">Entry</span>
          <span className="font-mono text-gray-300 truncate block">{formatPrice(p.entryPrice)}</span>
        </div>
        <div className="min-w-0">
          <span className="text-gray-500 block uppercase tracking-wider mb-0.5">Mark</span>
          <span className="font-mono text-white truncate block">{formatPrice(p.markPrice)}</span>
        </div>
        <div className="min-w-0">
          <span className="text-gray-500 block uppercase tracking-wider mb-0.5">Liq.</span>
          <span className="font-mono text-gray-400 truncate block">
            {p.liquidationPrice != null ? formatPrice(p.liquidationPrice) : '—'}
          </span>
        </div>
      </div>

      {/* Row 3: Size, Margin, Type, Opened */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#2b3139]/50">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-[10px] text-gray-500">
            Size <span className="font-mono text-gray-300">{p.size}</span>
          </span>
          {p.margin != null && (
            <span className="text-[10px] text-gray-500">
              Margin <span className="font-mono text-gray-300">{formatPrice(p.margin)}</span>
            </span>
          )}
          {p.marginType && (
            <span className="text-[10px] text-gray-500 capitalize">{p.marginType}</span>
          )}
          {p.openedAt != null && (
            <span className="text-[10px] text-gray-500">{formatRelativeTime(p.openedAt)}</span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            className="text-[10px] font-medium px-2 py-1 rounded text-gray-400 hover:text-yellow-400 hover:bg-yellow-400/10 border border-transparent hover:border-yellow-400/30 transition-colors"
          >
            TP/SL
          </button>
          <button
            type="button"
            className="text-[10px] font-medium px-2 py-1 rounded text-red-400 hover:bg-red-500/20 border border-red-500/30 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

/** Summary: total unrealized PnL, position count, total margin. */
function SummaryBar() {
  const totalPnl = MOCK_POSITIONS.reduce((s, p) => s + p.unrealizedPnl, 0);
  const totalMargin = MOCK_POSITIONS.reduce((s, p) => s + (p.margin ?? 0), 0);
  const pnlClass = totalPnl >= 0 ? 'text-green-400' : 'text-red-400';

  return (
    <div className="shrink-0 flex items-center justify-between gap-2 sm:gap-3 px-2 sm:px-3 py-2 bg-[#0b0e11]/60 border-b border-[#2b3139]/60 rounded-t-xl min-w-0">
      <div className="flex items-center gap-4 flex-wrap">
        <div>
          <span className="text-[10px] text-gray-500 uppercase tracking-wider block">Unrealized P&amp;L</span>
          <span className={`text-sm font-mono font-bold ${pnlClass}`}>{formatPrice(totalPnl)}</span>
        </div>
        <div>
          <span className="text-[10px] text-gray-500 uppercase tracking-wider block">Positions</span>
          <span className="text-sm font-mono font-semibold text-white">{MOCK_POSITIONS.length}</span>
        </div>
        <div>
          <span className="text-[10px] text-gray-500 uppercase tracking-wider block">Margin</span>
          <span className="text-sm font-mono font-semibold text-gray-300">{formatPrice(totalMargin)}</span>
        </div>
      </div>
    </div>
  );
}

export const Positions = memo(function Positions() {
  const hasPositions = MOCK_POSITIONS.length > 0;

  return (
    <div className="h-full flex flex-col min-h-0 overflow-hidden min-w-0">
      <SummaryBar />
      {hasPositions ? (
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-2 space-y-2 min-w-0">
          {MOCK_POSITIONS.map((p) => (
            <PositionCard key={p.id} p={p} />
          ))}
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center py-12 px-4 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#0b0e11] border border-[#2b3139] flex items-center justify-center mb-3">
            <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <p className="text-gray-500 text-sm font-medium">No open positions</p>
          <p className="text-gray-600 text-xs mt-0.5">Your positions will appear here</p>
        </div>
      )}
    </div>
  );
});
