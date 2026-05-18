import { create } from 'zustand';
import db from '../services/sqlite';
import { supabase } from '../services/supabase';

export interface WishlistItem {
  id: string;
  product_id: string;
  target_price: number | null;
  synced: number;
}

interface WishlistState {
  items: WishlistItem[];
  load: () => Promise<void>;
  addItem: (item: Omit<WishlistItem, 'synced'>) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  syncToCloud: () => Promise<void>;
}

export const useWishlistStore = create<WishlistState>((set, get) => ({
  items: [],

  load: async () => {
    const rows = await db.getAllAsync<WishlistItem>('SELECT * FROM wishlist');
    set({ items: rows });
  },

  addItem: async (item) => {
    const existing = get().items.find((i) => i.product_id === item.product_id);
    if (existing) return; // no duplicate

    await db.runAsync(
      'INSERT INTO wishlist (id, product_id, target_price, synced) VALUES (?, ?, ?, 0)',
      [item.id, item.product_id, item.target_price ?? null]
    );
    set((state) => ({ items: [...state.items, { ...item, synced: 0 }] }));
  },

  removeItem: async (id) => {
    await db.runAsync('DELETE FROM wishlist WHERE id = ?', [id]);
    set((state) => ({ items: state.items.filter((i) => i.id !== id) }));
  },

  syncToCloud: async () => {
    const unsynced = get().items.filter((i) => i.synced === 0);
    for (const item of unsynced) {
      const { error } = await supabase.from('wishlist_items').upsert({
        id: item.id,
        product_id: item.product_id,
        target_price: item.target_price,
      });
      if (!error) {
        await db.runAsync('UPDATE wishlist SET synced = 1 WHERE id = ?', [item.id]);
        set((state) => ({
          items: state.items.map((i) =>
            i.id === item.id ? { ...i, synced: 1 } : i
          ),
        }));
      }
    }
  },
}));
