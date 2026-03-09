/**
 * Formatting utilities for prices, volumes, percentages, spread, and relative time.
 * Uses Intl for locale-aware number formatting.
 */
const compactFormatter = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 2,
});

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 6,
});

const percentFormatter = new Intl.NumberFormat('en-US', {
  style: 'percent',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  signDisplay: 'always',
});

/** Format number as USD (e.g. $67,450.00). */
export function formatPrice(value: number): string {
  return currencyFormatter.format(value);
}

/** Format large numbers in compact form (e.g. 1.2B). */
export function formatVolume(value: number): string {
  return compactFormatter.format(value);
}

/** Format value as percent; input is already in percent (e.g. 1.5 -> "+1.50%"). */
export function formatPercent(value: number): string {
  return percentFormatter.format(value / 100);
}

/** Format spread with 4 decimal places. */
export function formatSpread(value: number): string {
  return value.toFixed(4);
}

/** Human-readable relative time from timestamp (e.g. "2m ago", "1h ago"). */
export function formatRelativeTime(ms: number): string {
  const sec = Math.floor((Date.now() - ms) / 1000);
  if (sec < 60) return `${sec}s ago`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  return `${day}d ago`;
}
