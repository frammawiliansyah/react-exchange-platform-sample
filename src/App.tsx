/**
 * Root layout component.
 * Composes: Header, Watchlist (left), AssetStats + Chart + TradingTabs (center), OrderBook + OrderForm (right).
 * useMarketStream() runs the simulated market data updates for all tickers.
 */
import { Header } from './components/Header';
import { Watchlist } from './components/Watchlist';
import { Chart } from './components/Chart';
import { AssetStats } from './components/AssetStats';
import { OrderBook } from './components/OrderBook';
import { OrderForm } from './components/OrderForm';
import { TradingTabs } from './components/TradingTabs';
import { useMarketStream } from './hooks/useMarketStream';

export default function App() {
  useMarketStream();

  return (
    <div className="h-screen w-screen max-w-full bg-[#0b0e11] flex flex-col min-h-0 overflow-hidden">
      <Header />

      <main className="flex-1 flex gap-2 sm:gap-3 p-2 sm:p-3 min-h-0 min-w-0 overflow-hidden">
        {/* Left: Watchlist */}
        <aside className="w-48 sm:w-56 shrink-0 flex flex-col min-h-0 overflow-hidden min-w-0">
          <Watchlist />
        </aside>

        {/* Center: Stats + Chart + Tabs */}
        <section className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden gap-2 sm:gap-3">
          <div className="shrink-0 min-w-0">
            <AssetStats />
          </div>
          <div className="flex-1 min-h-0 overflow-hidden min-w-0">
            <Chart />
          </div>
          <div className="h-56 sm:h-64 shrink-0 overflow-hidden min-w-0">
            <TradingTabs />
          </div>
        </section>

        {/* Right: Order Book + Place Order */}
        <aside className="w-72 sm:w-80 shrink-0 flex flex-col gap-2 sm:gap-3 min-h-0 overflow-hidden min-w-0">
          <div className="flex-1 min-h-[200px] sm:min-h-[280px] overflow-hidden rounded-xl border border-[#2b3139] flex flex-col bg-[#1e2329]">
            <OrderBook />
          </div>
          <div className="shrink-0 min-h-0 overflow-y-auto overflow-x-hidden max-h-[400px] sm:max-h-[420px] rounded-xl">
            <OrderForm />
          </div>
        </aside>
      </main>
    </div>
  );
}
