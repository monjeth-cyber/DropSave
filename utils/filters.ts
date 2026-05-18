import db from '../services/sqlite';

/** Returns the Unix timestamp for exactly 48 hours ago. */
export function get48HourCutoff(): number {
  return Date.now() - 48 * 60 * 60 * 1000;
}

/** Fetches all price snapshots recorded within the last 48 hours. */
export async function getRecentDrops() {
  const cutoff = get48HourCutoff();
  return db.getAllAsync<{ id: number; product_id: string; price: number; recorded_at: number }>(
    'SELECT * FROM price_snapshots WHERE recorded_at >= ?',
    [cutoff]
  );
}
