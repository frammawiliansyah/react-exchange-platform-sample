/**
 * Top bar: logo "EX", nav (Trade, Markets, Portfolio, History), server time, Live badge, Notifications.
 * No account block; nav links are placeholders (#).
 */
import { memo } from 'react';

/** Navigation links (Trade active by default). */
const NAV_ITEMS = [
  { id: 'trade', label: 'Trade', href: '#', active: true },
  { id: 'markets', label: 'Markets', href: '#' },
  { id: 'portfolio', label: 'Portfolio', href: '#' },
  { id: 'history', label: 'History', href: '#' },
] as const;

/** Single nav link with active state and underline. */
function NavLink({
  item,
}: {
  item: { id: string; label: string; href: string; active?: boolean };
}) {
  const isActive = item.active;
  return (
    <a
      href={item.href}
      className={`relative px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${
        isActive
          ? 'text-yellow-400 bg-yellow-400/10'
          : 'text-gray-400 hover:text-white hover:bg-[#2b3139]/60'
      }`}
    >
      {item.label}
      {isActive && (
        <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-yellow-400 rounded-full" />
      )}
    </a>
  );
}

export const Header = memo(function Header() {
  const now = new Date();
  const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const dateStr = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <header className="shrink-0 bg-[#1e2329] border-b border-[#2b3139] shadow-lg shadow-black/20 min-w-0">
      <div className="flex items-center justify-between h-14 px-3 sm:px-4 lg:px-6 gap-2 min-w-0">
        {/* Logo & Brand - vertically centered */}
        <div className="flex items-center gap-2 sm:gap-4 min-w-0 shrink-0 h-full">
          <a href="#" className="flex items-center gap-3 group h-full py-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-yellow-400/20 to-yellow-600/10 border border-yellow-400/30 flex items-center justify-center shadow-[0_0_20px_rgba(250,204,21,0.15)] group-hover:shadow-[0_0_24px_rgba(250,204,21,0.25)] transition-shadow shrink-0">
              <span className="text-yellow-400 font-bold text-base tracking-tighter">EX</span>
            </div>
            <div className="flex flex-col justify-center">
              <h1 className="text-white text-lg font-bold tracking-tight leading-tight">Exchange</h1>
              <p className="text-[10px] text-gray-500 uppercase tracking-widest leading-tight">Multi-Asset</p>
            </div>
          </a>

          {/* Nav */}
          <nav className="hidden md:flex items-center gap-0.5 ml-2 sm:ml-4 shrink-0">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.id} item={item} />
            ))}
          </nav>
        </div>

        {/* Right: Time, Status, Actions - vertically centered in header */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0 min-w-0 h-full">
          {/* Server time */}
          <div className="hidden md:flex flex-col items-end justify-center py-0">
            <span className="text-xs font-mono text-gray-400 tabular-nums leading-tight">{timeStr}</span>
            <span className="text-[10px] text-gray-500 leading-tight">{dateStr}</span>
          </div>

          {/* Connection status */}
          <div className="flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg bg-[#0b0e11] border border-[#2b3139] h-9">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse ring-2 ring-green-400/30" title="Connected" />
            <span className="text-xs text-gray-400 font-medium">Live</span>
          </div>

          {/* Notifications placeholder */}
          <button
            type="button"
            className="flex items-center justify-center p-2 rounded-lg h-9 w-9 text-gray-400 hover:text-white hover:bg-[#2b3139]/60 transition-colors relative"
            title="Notifications"
            aria-label="Notifications"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
});
