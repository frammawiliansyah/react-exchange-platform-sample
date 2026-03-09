import { useEffect, useRef } from 'react';
import { useMarketStore } from '../store/marketStore';
import { generateHistoricalCandles, simulatePriceTick } from '../utils/mockData';

const TICK_INTERVAL = 250; // ms between price updates
const CANDLE_INTERVAL = 5_000; // ms between new candle appends

/**
 * Simulates a real-time market data stream.
 * In production, replace the setInterval logic with a WebSocket connection:
 *
 *   const ws = new WebSocket('wss://stream.exchange.com/v1/market');
 *   ws.onmessage = (e) => {
 *     const data = JSON.parse(e.data) as MarketPrice;
 *     updatePrice(data);
 *   };
 */
export function useMarketStream(): void {
  const tickerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const candleRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const { tickers, updatePrice, updateCandles, appendCandle, selectedSymbol } = useMarketStore.getState();

    // Load historical candles for selected symbol
    const historicalCandles = generateHistoricalCandles(selectedSymbol);
    updateCandles(historicalCandles);

    // Simulate real-time price ticks
    tickerRef.current = setInterval(() => {
      const symbols = tickers.map((t) => t.symbol);
      for (const symbol of symbols) {
        const tick = simulatePriceTick(symbol);
        updatePrice(tick);
      }
    }, TICK_INTERVAL);

    // Simulate candle updates for selected symbol
    candleRef.current = setInterval(() => {
      const { selectedSymbol: currentSymbol, prices } = useMarketStore.getState();
      const currentPrice = prices.get(currentSymbol);
      if (currentPrice) {
        const now = Math.floor(Date.now() / 1000);
        const p = currentPrice.price;
        appendCandle({
          time: now,
          open: p * (1 - Math.random() * 0.001),
          high: p * (1 + Math.random() * 0.002),
          low: p * (1 - Math.random() * 0.002),
          close: p,
          volume: Math.random() * 500_000,
        });
      }
    }, CANDLE_INTERVAL);

    return () => {
      if (tickerRef.current) clearInterval(tickerRef.current);
      if (candleRef.current) clearInterval(candleRef.current);
    };
  }, []);

  // Reload candles when selected symbol changes (subscription + effect)
  const selectedSymbol = useMarketStore((s) => s.selectedSymbol);
  const prevSymbol = useRef(selectedSymbol);

  useEffect(() => {
    if (prevSymbol.current !== selectedSymbol) {
      prevSymbol.current = selectedSymbol;
      const candles = generateHistoricalCandles(selectedSymbol);
      useMarketStore.getState().updateCandles(candles);
    }
  }, [selectedSymbol]);
}
