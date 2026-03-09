/**
 * Place order form: Buy/Sell, Market/Limit, amount (with quick %), limit price (Last/Bid/Ask), reduce-only.
 * Summary: exec price, total, est. fee, available (mock). Submit logs to console only (no backend).
 */
import { memo, useState, useCallback } from 'react';
import { useMarketStore } from '../store/marketStore';
import { formatPrice } from '../utils/format';
import type { OrderType, OrderSide } from '../types/market';

const MOCK_AVAILABLE = 10_000;
const FEE_RATE_PCT = 0.1;

const QUICK_AMOUNT_PCTS = [25, 50, 75, 100] as const;

export const OrderForm = memo(function OrderForm() {
  const selectedSymbol = useMarketStore((s) => s.selectedSymbol);
  const price = useMarketStore((s) => s.prices.get(selectedSymbol));
  const markPrice = price?.price ?? 0;
  const bid = price?.bid ?? markPrice;
  const ask = price?.ask ?? markPrice;

  const [orderType, setOrderType] = useState<OrderType>('limit');
  const [side, setSide] = useState<OrderSide>('buy');
  const [amount, setAmount] = useState('');
  const [limitPrice, setLimitPrice] = useState('');
  const [reduceOnly, setReduceOnly] = useState(false);

  const amountNum = parseFloat(amount) || 0;
  const limitNum = parseFloat(limitPrice) || 0;
  const execPrice = orderType === 'market' ? markPrice : limitNum;
  const total = amountNum * (execPrice || 0);
  const estFee = total * (FEE_RATE_PCT / 100);
  const totalWithFee = total + estFee;

  const setAmountFromPct = useCallback((pct: number) => {
    if (markPrice <= 0) return;
    const maxQty = MOCK_AVAILABLE / markPrice;
    const qty = (maxQty * pct) / 100;
    setAmount(qty.toFixed(6).replace(/\.?0+$/, ''));
  }, [markPrice]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      console.log('Order (mock):', {
        symbol: selectedSymbol,
        orderType,
        side,
        amount: amountNum,
        limitPrice: limitNum,
        reduceOnly,
        total: totalWithFee,
      });
    },
    [selectedSymbol, orderType, side, amountNum, limitNum, reduceOnly, totalWithFee],
  );

  return (
    <div className="bg-[#1e2329] rounded-xl border border-[#2b3139] overflow-hidden flex flex-col shrink-0 min-w-0">
      {/* Header */}
      <div className="shrink-0 px-3 sm:px-4 py-2.5 sm:py-3 border-b border-[#2b3139] bg-[#0b0e11]/40 min-w-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-yellow-400/10 border border-yellow-400/20 flex items-center justify-center shrink-0">
            <svg className="w-4 h-4 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className="flex-1 min-w-0 overflow-hidden">
            <h3 className="text-white text-xs sm:text-sm font-bold tracking-tight truncate">Place Order</h3>
            <div className="flex items-center gap-2 mt-0.5 min-w-0">
              <span className="text-[10px] sm:text-xs text-gray-500 truncate">{selectedSymbol}</span>
              {markPrice > 0 && (
                <span className="text-[10px] font-mono text-yellow-400/90 bg-yellow-400/10 px-1.5 py-0.5 rounded">
                  {formatPrice(markPrice)}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-2 sm:p-3 space-y-3 sm:space-y-4 min-w-0">
        {/* Buy / Sell */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setSide('buy')}
            className={`flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all duration-200 border-2 ${
              side === 'buy'
                ? 'bg-green-500/20 text-green-400 border-green-500/50 shadow-[0_0_20px_rgba(34,197,94,0.15)]'
                : 'bg-[#0b0e11] text-gray-500 border-[#2b3139] hover:border-green-500/30 hover:text-green-400/80'
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
            </svg>
            Buy
          </button>
          <button
            type="button"
            onClick={() => setSide('sell')}
            className={`flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all duration-200 border-2 ${
              side === 'sell'
                ? 'bg-red-500/20 text-red-400 border-red-500/50 shadow-[0_0_20px_rgba(239,68,68,0.15)]'
                : 'bg-[#0b0e11] text-gray-500 border-[#2b3139] hover:border-red-500/30 hover:text-red-400/80'
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
            Sell
          </button>
        </div>

        {/* Order type */}
        <div>
          <label className="block text-[10px] text-gray-500 uppercase tracking-wider mb-1.5 font-medium">Order Type</label>
          <div className="flex gap-1 p-1 rounded-xl bg-[#0b0e11] border border-[#2b3139]/60">
            <button
              type="button"
              onClick={() => setOrderType('market')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition-all ${
                orderType === 'market' ? 'bg-[#2b3139] text-white shadow-inner' : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
              Market
            </button>
            <button
              type="button"
              onClick={() => setOrderType('limit')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition-all ${
                orderType === 'limit' ? 'bg-[#2b3139] text-white shadow-inner' : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Limit
            </button>
          </div>
        </div>

        {/* Amount + quick % */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[10px] text-gray-500 uppercase tracking-wider font-medium">Amount</label>
            <div className="flex gap-1">
              {QUICK_AMOUNT_PCTS.map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => setAmountFromPct(pct)}
                  className="px-2 py-0.5 rounded text-[10px] font-mono text-gray-500 hover:bg-[#2b3139] hover:text-yellow-400 transition-colors"
                >
                  {pct}%
                </button>
              ))}
            </div>
          </div>
          <input
            type="text"
            inputMode="decimal"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ''))}
            className="w-full px-3 py-2.5 rounded-xl bg-[#0b0e11] border border-[#2b3139] text-white text-sm font-mono placeholder-gray-600 focus:border-yellow-500/50 focus:ring-1 focus:ring-yellow-500/20 focus:outline-none transition-all"
          />
        </div>

        {/* Limit price (only for limit) */}
        {orderType === 'limit' && (
          <div>
            <label className="block text-[10px] text-gray-500 uppercase tracking-wider mb-1.5 font-medium">Limit Price</label>
            <div className="flex gap-1 mb-1.5">
              <button
                type="button"
                onClick={() => setLimitPrice(String(markPrice))}
                className="flex-1 py-1 rounded-lg text-[10px] font-mono text-gray-500 bg-[#0b0e11] border border-[#2b3139] hover:border-yellow-500/40 hover:text-yellow-400/90 transition-colors"
              >
                Last
              </button>
              <button
                type="button"
                onClick={() => setLimitPrice(String(bid))}
                className="flex-1 py-1 rounded-lg text-[10px] font-mono text-green-500/90 bg-green-500/10 border border-green-500/30 hover:bg-green-500/20 transition-colors"
              >
                Bid
              </button>
              <button
                type="button"
                onClick={() => setLimitPrice(String(ask))}
                className="flex-1 py-1 rounded-lg text-[10px] font-mono text-red-500/90 bg-red-500/10 border border-red-500/30 hover:bg-red-500/20 transition-colors"
              >
                Ask
              </button>
            </div>
            <input
              type="text"
              inputMode="decimal"
              placeholder={markPrice > 0 ? formatPrice(markPrice) : '0.00'}
              value={limitPrice}
              onChange={(e) => setLimitPrice(e.target.value.replace(/[^0-9.]/g, ''))}
              className="w-full px-3 py-2.5 rounded-xl bg-[#0b0e11] border border-[#2b3139] text-white text-sm font-mono placeholder-gray-600 focus:border-yellow-500/50 focus:ring-1 focus:ring-yellow-500/20 focus:outline-none transition-all"
            />
          </div>
        )}

        {/* Reduce Only (optional) */}
        <label className="flex items-center gap-2 cursor-pointer group">
          <input
            type="checkbox"
            checked={reduceOnly}
            onChange={(e) => setReduceOnly(e.target.checked)}
            className="w-4 h-4 rounded border-[#2b3139] bg-[#0b0e11] text-yellow-500 focus:ring-yellow-500/50"
          />
          <span className="text-xs text-gray-400 group-hover:text-gray-300">Reduce only</span>
        </label>

        {/* Summary card */}
        <div className="rounded-xl bg-[#0b0e11] border border-[#2b3139]/60 p-3 space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-gray-500">Exec. Price</span>
            <span className="font-mono text-gray-300">{execPrice > 0 ? formatPrice(execPrice) : '—'}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-gray-500">Total</span>
            <span className="font-mono font-semibold text-white">{total > 0 ? formatPrice(total) : '—'}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-gray-500">Est. Fee ({FEE_RATE_PCT}%)</span>
            <span className="font-mono text-gray-400">{total > 0 ? formatPrice(estFee) : '—'}</span>
          </div>
          <div className="border-t border-[#2b3139]/60 pt-2 flex justify-between text-xs">
            <span className="text-gray-500">Available</span>
            <span className="font-mono text-green-400/90">{formatPrice(MOCK_AVAILABLE)}</span>
          </div>
        </div>

        <button
          type="submit"
          className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all duration-200 border-2 ${
            side === 'buy'
              ? 'bg-green-500/20 text-green-400 border-green-500/50 hover:bg-green-500/30 hover:shadow-[0_0_24px_rgba(34,197,94,0.2)]'
              : 'bg-red-500/20 text-red-400 border-red-500/50 hover:bg-red-500/30 hover:shadow-[0_0_24px_rgba(239,68,68,0.2)]'
          }`}
        >
          {side === 'buy' ? (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          )}
          {side === 'buy' ? 'Buy' : 'Sell'} {selectedSymbol}
        </button>
      </form>
    </div>
  );
});
