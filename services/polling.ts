import { supabase } from './supabase';
import db from './sqlite';
import { isAnomaly } from '../utils/zscore';
import { useAlertStore } from '../store/alertStore';
import { useAuthStore } from '../store/authStore';

export async function pollProducts() {
  const { data: products } = await supabase
    .from('products')
    .select('id, price');

  for (const item of products ?? []) {
    await saveSnapshot(item.id, item.price);
    await detectPriceDrop(item.id);
  }
}

async function saveSnapshot(productId: string, price: number) {
  await db.runAsync(
    'INSERT INTO price_snapshots (product_id, price, recorded_at) VALUES (?, ?, ?)',
    [productId, price, Date.now()]
  );
}

async function detectPriceDrop(productId: string) {
  const rows = await db.getAllAsync<{ price: number }>(
    'SELECT price FROM price_snapshots WHERE product_id = ? ORDER BY recorded_at ASC',
    [productId]
  );
  const prices = rows.map((r) => r.price);

  if (isAnomaly(prices)) {
    const oldPrice = prices[prices.length - 2];
    const newPrice = prices[prices.length - 1];

    const user = useAuthStore.getState().user;
    if (user) {
      await supabase.from('alerts').insert({
        user_id: user.id,
        product_id: productId,
        old_price: oldPrice,
        new_price: newPrice,
      });
    }

    useAlertStore.getState().pushAlert({ productId, oldPrice, newPrice });
  }
}
