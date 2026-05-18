import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useWishlistStore } from '../store/wishlistStore';
import { useAuthStore } from '../store/authStore';
import * as Crypto from 'expo-crypto';

interface Product {
  id: string;
  name: string;
  price: number;
  original_price: number;
  category: string;
  image: string;
  rating: number;
  review_count: number;
}

export function ProductCard({ product }: { product: Product }) {
  const { items, addItem } = useWishlistStore();
  const user = useAuthStore((s) => s.user);
  const isInWishlist = items.some((i) => i.product_id === product.id);

  const dropPct =
    product.original_price > 0
      ? ((product.original_price - product.price) / product.original_price) * 100
      : 0;

  async function handleWishlist() {
    if (!user) {
      router.push('/login');
      return;
    }
    if (isInWishlist) return;
    const id = await Crypto.randomUUIDAsync();
    await addItem({ id, product_id: product.id, target_price: null });
  }

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/product/${product.id}`)}
      activeOpacity={0.85}
    >
      {product.image ? (
        <Image source={{ uri: product.image }} style={styles.image} resizeMode="cover" />
      ) : (
        <View style={[styles.image, styles.imagePlaceholder]}>
          <Text style={{ fontSize: 32 }}>🛍️</Text>
        </View>
      )}

      <View style={styles.body}>
        <Text style={styles.category}>{product.category}</Text>
        <Text style={styles.name} numberOfLines={2}>{product.name}</Text>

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

        {product.rating > 0 && (
          <Text style={styles.rating}>{'★'.repeat(Math.round(product.rating))} {product.rating.toFixed(1)}</Text>
        )}

        <TouchableOpacity
          style={[styles.wishlistBtn, isInWishlist && styles.wishlistBtnActive]}
          onPress={handleWishlist}
        >
          <Text style={[styles.wishlistBtnText, isInWishlist && styles.wishlistBtnTextActive]}>
            {isInWishlist ? '❤️ Saved' : '🤍 Save'}
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 3,
  },
  image: { width: '100%', height: 180, backgroundColor: '#f0f0f0' },
  imagePlaceholder: { alignItems: 'center', justifyContent: 'center' },
  body: { padding: 12 },
  category: { fontSize: 11, color: '#888', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 3 },
  name: { fontSize: 15, fontWeight: '600', marginBottom: 6 },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  price: { fontSize: 17, fontWeight: '800', color: '#2563EB' },
  originalPrice: { fontSize: 13, color: '#999', textDecorationLine: 'line-through' },
  badge: { backgroundColor: '#dc2626', borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  rating: { color: '#f59e0b', fontSize: 12, marginBottom: 8 },
  wishlistBtn: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignSelf: 'flex-start',
  },
  wishlistBtnActive: { borderColor: '#dc2626', backgroundColor: '#fff5f5' },
  wishlistBtnText: { fontSize: 13, color: '#555' },
  wishlistBtnTextActive: { color: '#dc2626' },
});
