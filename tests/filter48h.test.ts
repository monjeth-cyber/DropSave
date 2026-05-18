import { get48HourCutoff } from '../utils/filters';

describe('48-Hour Filter', () => {
  test('cutoff is exactly 48 hours ago', () => {
    const expected = Date.now() - 48 * 60 * 60 * 1000;
    expect(Math.abs(get48HourCutoff() - expected)).toBeLessThan(100);
  });

  test('old snapshot falls before cutoff', () => {
    const old = Date.now() - 50 * 60 * 60 * 1000;
    expect(old).toBeLessThan(get48HourCutoff());
  });

  test('recent snapshot falls after cutoff', () => {
    const recent = Date.now() - 10 * 60 * 60 * 1000;
    expect(recent).toBeGreaterThan(get48HourCutoff());
  });
});
