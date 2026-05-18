import { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import db from '../../services/sqlite';
import { supabase } from '../../services/supabase';
import { useWishlistStore, WishlistItem } from '../../store/wishlistStore';

interface WishlistItemWithProduct extends WishlistItem {
  name?: string;
  price?: number;
  original_price?: number;
  image?: string;
}

export default function WishlistScreen() {
  const { items, load, removeItem, syncToCloud } = useWishlistStore();
  const [products, setProducts] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      await load();
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    if (items.length === 0) return;
    const ids = items.map((i) => i.product_id);
    supabase
      .from('products')
      .select('id, name, price, original_price, image')
      .in('id', ids)
      .then(({ data }) => {
        if (data) {
          const map: Record<string, any> = {};
          data.forEach((p) => (map[p.id] = p));
          setProducts(map);
        }
      });
    syncToCloud();
  }, [items.length]);

  function handleDelete(id: string) {
    Alert.alert('Remove', 'Remove this item from your wishlist?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => removeItem(id) },
    ]);
  }

  function renderItem({ item }: { item: WishlistItem }) {
    const product = products[item.product_id];
    if (!product) return null;

    const dropPct =
      product.original_price > 0
        ? ((product.original_price - product.price) / product.original_price) * 100
        : 0;

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push(`/product/${item.product_id}`)}
      >
        <View style={styles.cardContent}>
          <Text style={styles.name}>{product.name}</Text>
          <View style={styles.priceRow}>
            <Text style={styles.price}>${product.price.toFixed(2)}</Text>
            {product.original_price > product.price && (
              <Text style={styles.originalPrice}>${product.original_price.toFixed(2)}</Text>
            )}
            {dropPct >= 5 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>-{dropPct.toFixed(0)}%</Text>
              </View>
            )}
          </View>
          {item.target_price != null && (
            <Text style={styles.targetPrice}>Target: ${item.target_price.toFixed(2)}</Text>
          )}
        </View>
        <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item.id)}>
          <Text style={styles.deleteBtnText}>✕</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <FlatList
      data={items}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      ListEmptyComponent={
        <View style={styles.center}>
          <Text style={styles.emptyText}>Your wishlist is empty.</Text>
        </View>
      }
      contentContainerStyle={{ padding: 12, flexGrow: 1 }}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  emptyText: { color: '#888', fontSize: 16 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  cardContent: { flex: 1 },
  name: { fontWeight: '600', fontSize: 16, marginBottom: 4 },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  price: { fontSize: 16, fontWeight: '700', color: '#2563EB' },
  originalPrice: { fontSize: 13, color: '#999', textDecorationLine: 'line-through' },
  badge: {
    backgroundColor: '#dc2626',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  targetPrice: { fontSize: 12, color: '#16a34a', marginTop: 4 },
  deleteBtn: { padding: 8 },
  deleteBtnText: { fontSize: 18, color: '#999' },
});
