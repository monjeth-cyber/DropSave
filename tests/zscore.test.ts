import { calculateZScore, isAnomaly } from '../utils/zscore';

describe('Z-Score', () => {
  test('calculates correct z-score for sharp drop', () => {
    const prices = [100, 100, 100, 100, 50];
    expect(calculateZScore(prices)).toBeLessThan(-1.5);
  });

  test('detects anomaly on significant price drop', () => {
    expect(isAnomaly([5000, 4900, 5100, 4950, 3000])).toBe(true);
  });

  test('returns 0 for empty array', () => {
    expect(calculateZScore([])).toBe(0);
  });

  test('returns 0 for single price', () => {
    expect(calculateZScore([999])).toBe(0);
  });

  test('handles all identical prices without crashing', () => {
    expect(calculateZScore([100, 100, 100])).toBe(0);
  });
});
