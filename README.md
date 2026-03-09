# React Exchange Platform

Multi-asset exchange dashboard (crypto, stocks, forex) built with React + Vite + TypeScript. **Frontend only** — no backend or real API; all market and order data uses **mock data**.

---

## Tech Stack

| Category  | Technology |
|-----------|------------|
| Framework | React 19 |
| Build     | Vite 7 |
| Language  | TypeScript |
| Styling   | Tailwind CSS v4 (`@tailwindcss/vite`) |
| State     | Zustand |
| Chart     | lightweight-charts |

Theme: dark (`#0b0e11`, `#1e2329`, `#2b3139`) with yellow accent (`#facc15`).

---

## Getting Started

```bash
# Install dependencies
npm install

# Development (hot reload)
npm run dev

# Production build
npm run build

# Preview production build locally
npm run preview
```

After `npm run dev`, open the URL shown (typically `http://localhost:5173`).

---

## Project Structure (`src/`)

```
src/
├── main.tsx              # Entry: mount React + global CSS
├── App.tsx               # Root layout: Header + 3 columns (Watchlist | Center | OrderBook+OrderForm)
├── index.css             # Global styles + Tailwind + scrollbar
├── components/           # UI components
│   ├── Header.tsx        # Logo, nav (Trade/Markets/Portfolio/History), time, Live, Notifications
│   ├── Watchlist.tsx     # Tabs Crypto/Stocks/Forex + ticker list (select = selectedSymbol)
│   ├── AssetStats.tsx    # Price, 24h range, stat cards (volume, high, low, spread, bid, ask)
│   ├── Chart.tsx         # Candlestick (lightweight-charts) for selected symbol
│   ├── OrderBook.tsx     # Order book (asks/bids) from mock, mid price
│   ├── OrderForm.tsx     # Place order form (Buy/Sell, Market/Limit, amount, reduce-only)
│   ├── TradingTabs.tsx   # Tab Positions | Open Orders
│   ├── Positions.tsx    # Position list (mock) + PnL/margin summary
│   └── OpenOrders.tsx   # Open order list (mock) + summary
├── store/
│   └── marketStore.ts    # Zustand: tickers, prices, directions, selectedSymbol, selectedAssetClass, candles
├── hooks/
│   └── useMarketStream.ts # Simulated stream: price tick + candle append; reload candles on symbol change
├── utils/
│   ├── format.ts         # formatPrice, formatVolume, formatPercent, formatSpread, formatRelativeTime
│   └── mockData.ts       # simulatePriceTick, generateHistoricalCandles, getMockOrderBook, MOCK_*
└── types/
    └── market.ts         # AssetClass, Ticker, MarketPrice, CandleData, OrderBookLevel, Position, OpenOrder, etc.
```

---

## Main Features

- **Header**: Logo "EX", nav (Trade, Markets, Portfolio, History), server time, "Live" badge, Notifications button.
- **Watchlist (left)**: Filter Crypto / Stocks / Forex; ticker list with price and 24h change. Click a ticker to select symbol (updates chart, order book, and stats).
- **Center**:
  - **AssetStats**: Last price, 24h change, 24h range bar, Volume / High / Low / Spread / Bid / Ask cards.
  - **Chart**: 1m candlestick chart for selected symbol; size follows container (ResizeObserver).
  - **TradingTabs**: **Positions** (mock open positions) and **Open Orders** (mock open orders).
- **Right**:
  - **Order Book**: Asks (red) above, mid price, bids (green) below; data from `getMockOrderBook(symbol, mid)`.
  - **Place Order**: Buy/Sell, Market/Limit, amount (quick %), limit price (Last/Bid/Ask), reduce-only; total & fee summary; submit logs to console only.

No authentication, no backend API. All prices and order book are generated on the frontend (mock).

---

## Scripts

| Command            | Description |
|--------------------|-------------|
| `npm run dev`      | Development server with HMR |
| `npm run build`    | `tsc -b` then `vite build` |
| `npm run preview`  | Serve production build locally |
| `npm run lint`     | Run ESLint |

---

## About the Author

**Framma Akbar** — Tech Leader & Strategist.

For more: [framma.id](https://framma.id/)

---

## License

Private (as per `package.json`).
