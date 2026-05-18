/**
 * Calculates the Z-score of the last price in the array relative to the
 * population mean and standard deviation of all prices.
 * Returns 0 for empty or single-element arrays, and 0 when std dev is 0.
 */
export function calculateZScore(prices: number[]): number {
  if (prices.length < 2) return 0;

  const mean = prices.reduce((a, b) => a + b, 0) / prices.length;
  const variance =
    prices.reduce((s, p) => s + Math.pow(p - mean, 2), 0) / prices.length;
  const std = Math.sqrt(variance);

  if (std === 0) return 0;

  return (prices[prices.length - 1] - mean) / std;
}

/**
 * Returns true when the latest price is a statistically significant drop
 * (Z-score ≤ -1.5), meaning it is at least 1.5 standard deviations below
 * the product's historical mean.
 */
export function isAnomaly(prices: number[]): boolean {
  return calculateZScore(prices) <= -1.5;
}
