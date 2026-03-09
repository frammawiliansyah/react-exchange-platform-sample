/**
 * Candlestick chart (lightweight-charts) for selected symbol.
 * ResizeObserver keeps chart size in sync; candles from store, updated on symbol change and appendCandle.
 */
import { memo, useEffect, useRef } from 'react';
import {
  CandlestickSeries,
  ColorType,
  createChart,
  type IChartApi,
  type ISeriesApi,
  type UTCTimestamp,
} from 'lightweight-charts';
import { useMarketStore } from '../store/marketStore';

export const Chart = memo(function Chart() {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const selectedSymbol = useMarketStore((s) => s.selectedSymbol);
  const candles = useMarketStore((s) => s.candles);

  /* Initialize chart only when container has non-zero dimensions (avoids lightweight-charts error on 0x0). ResizeObserver handles resize. */
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let chart: IChartApi | null = null;
    let series: ISeriesApi<'Candlestick'> | null = null;

    const initOrResize = () => {
      const el = containerRef.current;
      if (!el) return;
      const { clientWidth, clientHeight } = el;
      if (clientWidth <= 0 || clientHeight <= 0) return;

      if (!chart) {
        chart = createChart(el, {
          layout: {
            background: { type: ColorType.Solid, color: '#0b0e11' },
            textColor: '#848e9c',
            fontFamily: "'Inter', system-ui, sans-serif",
          },
          grid: {
            vertLines: { color: '#1e2329' },
            horzLines: { color: '#1e2329' },
          },
          crosshair: {
            vertLine: { color: '#f0b90b', width: 1, style: 2, labelBackgroundColor: '#f0b90b' },
            horzLine: { color: '#f0b90b', width: 1, style: 2, labelBackgroundColor: '#f0b90b' },
          },
          rightPriceScale: {
            borderColor: '#1e2329',
            scaleMargins: { top: 0.1, bottom: 0.1 },
          },
          timeScale: {
            borderColor: '#1e2329',
            timeVisible: true,
            secondsVisible: false,
          },
          handleScale: { axisPressedMouseMove: true },
          handleScroll: { vertTouchDrag: false },
        });

        series = chart.addSeries(CandlestickSeries, {
          upColor: '#22c55e',
          downColor: '#ef4444',
          borderDownColor: '#ef4444',
          borderUpColor: '#22c55e',
          wickDownColor: '#ef4444',
          wickUpColor: '#22c55e',
        });

        chartRef.current = chart;
        seriesRef.current = series;

        const initialCandles = useMarketStore.getState().candles;
        if (series && initialCandles.length > 0) {
          series.setData(
            initialCandles.map((c) => ({
              time: c.time as UTCTimestamp,
              open: c.open,
              high: c.high,
              low: c.low,
              close: c.close,
            })),
          );
          chart.timeScale().fitContent();
        }
      } else {
        chart.resize(clientWidth, clientHeight);
      }
    };

    initOrResize();
    const observer = new ResizeObserver(initOrResize);
    observer.observe(container);

    return () => {
      observer.disconnect();
      if (chart) chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, []);

  // Update candle data
  useEffect(() => {
    if (seriesRef.current && candles.length > 0) {
      seriesRef.current.setData(
        candles.map((c) => ({
          time: c.time as UTCTimestamp,
          open: c.open,
          high: c.high,
          low: c.low,
          close: c.close,
        })),
      );
      chartRef.current?.timeScale().fitContent();
    }
  }, [candles]);

  return (
    <div className="bg-[#1e2329] rounded-xl border border-[#2b3139] p-2 sm:p-4 flex flex-col h-full min-h-0 overflow-hidden min-w-0">
      <div className="shrink-0 flex items-center justify-between gap-2 mb-2 sm:mb-3 min-w-0">
        <h2 className="text-white text-xs sm:text-sm font-semibold tracking-wide uppercase truncate">{selectedSymbol}</h2>
        <span className="text-[10px] sm:text-xs text-gray-500 shrink-0">1m</span>
      </div>
      <div ref={containerRef} className="flex-1 min-h-[240px] sm:min-h-[280px] w-full overflow-hidden rounded-lg" />
    </div>
  );
});
