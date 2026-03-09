# React Exchange Platform

Dashboard exchange multi-asset (crypto, saham, forex) berbasis React + Vite + TypeScript. **Frontend only** — tidak ada backend atau API nyata; semua data pasar dan order menggunakan **mock data**.

---

## Tech Stack

| Kategori   | Teknologi |
|-----------|-----------|
| Framework | React 19 |
| Build     | Vite 7 |
| Bahasa    | TypeScript |
| Styling   | Tailwind CSS v4 (`@tailwindcss/vite`) |
| State     | Zustand |
| Chart     | lightweight-charts |

Tema: dark (`#0b0e11`, `#1e2329`, `#2b3139`) dengan aksen kuning (`#facc15`).

---

## Cara Menjalankan

```bash
# Install dependensi
npm install

# Development (hot reload)
npm run dev

# Build production
npm run build

# Preview build production
npm run preview
```

Setelah `npm run dev`, buka URL yang ditampilkan (biasanya `http://localhost:5173`).

---

## Struktur Folder `src/`

```
src/
├── main.tsx              # Entry: mount React + global CSS
├── App.tsx               # Layout utama: Header + 3 kolom (Watchlist | Center | OrderBook+OrderForm)
├── index.css             # Global styles + Tailwind + scrollbar
├── components/           # UI components
│   ├── Header.tsx        # Logo, nav (Trade/Markets/Portfolio/History), waktu, Live, Notifications
│   ├── Watchlist.tsx     # Tabs Crypto/Stocks/Forex + daftar ticker (pilih = selectedSymbol)
│   ├── AssetStats.tsx    # Harga, 24h range, kartu stat (volume, high, low, spread, bid, ask)
│   ├── Chart.tsx        # Candlestick (lightweight-charts) untuk selected symbol
│   ├── OrderBook.tsx     # Order book (asks/bids) dari mock, mid price
│   ├── OrderForm.tsx     # Form place order (Buy/Sell, Market/Limit, amount, reduce-only)
│   ├── TradingTabs.tsx   # Tab Positions | Open Orders
│   ├── Positions.tsx     # Daftar posisi (mock) + summary PnL/margin
│   └── OpenOrders.tsx    # Daftar open order (mock) + summary
├── store/
│   └── marketStore.ts    # Zustand: tickers, prices, directions, selectedSymbol, selectedAssetClass, candles
├── hooks/
│   └── useMarketStream.ts # Simulasi stream: price tick + candle append; reload candles on symbol change
├── utils/
│   ├── format.ts         # formatPrice, formatVolume, formatPercent, formatSpread, formatRelativeTime
│   └── mockData.ts       # simulatePriceTick, generateHistoricalCandles, getMockOrderBook, MOCK_* 
└── types/
    └── market.ts         # AssetClass, Ticker, MarketPrice, CandleData, OrderBookLevel, Position, OpenOrder, dll.
```

---

## Fitur Utama

- **Header**: Logo "EX", navigasi (Trade, Markets, Portfolio, History), waktu server, badge "Live", tombol Notifications.
- **Watchlist (kiri)**: Filter Crypto / Stocks / Forex; daftar ticker dengan harga dan perubahan 24j. Klik ticker untuk memilih simbol (mengubah chart, order book, dan stat).
- **Tengah**: 
  - **AssetStats**: Harga terakhir, perubahan 24j, bar range 24j, kartu Volume / High / Low / Spread / Bid / Ask.
  - **Chart**: Grafik candlestick 1m untuk simbol terpilih; ukuran mengikuti container (ResizeObserver).
  - **TradingTabs**: **Positions** (posisi terbuka mock) dan **Open Orders** (order terbuka mock).
- **Kanan**: 
  - **Order Book**: Asks (merah) di atas, mid price, bids (hijau) di bawah; data dari `getMockOrderBook(symbol, mid)`.
  - **Place Order**: Buy/Sell, Market/Limit, amount (quick %), limit price (Last/Bid/Ask), reduce-only; summary total & fee; submit hanya log ke console.

Tidak ada autentikasi, tidak ada API backend. Semua harga dan order book dihasilkan di frontend (mock).

---

## Scripts

| Perintah       | Deskripsi |
|----------------|-----------|
| `npm run dev`  | Server development dengan HMR |
| `npm run build`| `tsc -b` lalu `vite build` |
| `npm run preview` | Menjalankan build production secara lokal |
| `npm run lint` | Menjalankan ESLint |

---

## Lisensi

Private (sesuai `package.json`).
