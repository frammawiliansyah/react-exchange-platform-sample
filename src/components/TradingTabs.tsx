/**
 * Center-bottom tabs: Positions | Open Orders. Renders Positions or OpenOrders based on active tab.
 */
import { memo, useState } from 'react';
import { Positions } from './Positions';
import { OpenOrders } from './OpenOrders';

const TABS = [
  { id: 'positions', label: 'Positions', icon: ChartIcon },
  { id: 'orders', label: 'Open Orders', icon: ListIcon },
] as const;

function ChartIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 3v18h18" />
      <path d="M18 9l-5 5-4-4-3 3" />
    </svg>
  );
}

function ListIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
    </svg>
  );
}

export const TradingTabs = memo(function TradingTabs() {
  const [activeId, setActiveId] = useState<(typeof TABS)[number]['id']>('positions');

  return (
    <div className="bg-[#1e2329] rounded-xl border border-[#2b3139] overflow-hidden flex flex-col h-full min-h-0 min-w-0">
      {/* Tab bar */}
      <div className="shrink-0 flex border-b border-[#2b3139] bg-[#0b0e11]/50 min-w-0">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveId(tab.id)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-2 text-xs font-medium transition-all duration-200 border-b-2 ${
              activeId === tab.id
                ? 'border-yellow-400 text-yellow-400 bg-yellow-400/10'
                : 'border-transparent text-gray-500 hover:text-gray-300 hover:bg-[#1e2329]/40'
            }`}
          >
            <tab.icon className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline truncate">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 min-h-0 overflow-hidden min-w-0">
        {activeId === 'positions' && <Positions />}
        {activeId === 'orders' && <OpenOrders />}
      </div>
    </div>
  );
});
