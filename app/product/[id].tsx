import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { supabase } from '../../services/supabase';
import { useWishlistStore } from '../../store/wishlistStore';
import { useAuthStore } from '../../store/authStore';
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
  description?: string;
}

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [targetPrice, setTargetPrice] = useState('');
  const { items, addItem } = useWishlistStore();
  const user = useAuthStore((s) => s.user);

  const isInWishlist = items.some((i) => i.product_id === id);

  useEffect(() => {
    supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single()
      .then(({ data, error: fetchError }) => {
        setLoading(false);
        if (fetchError) setError(fetchError.message);
        else setProduct(data);
      });
  }, [id]);

  async function handleAddToWishlist() {
    if (!user) {
      Alert.alert('Sign in required', 'Please sign in to save items to your wishlist.');
      router.push('/login');
      return;
    }
    if (isInWishlist) return;

    const wishlistId = await Crypto.randomUUIDAsync();
    await addItem({
      id: wishlistId,
      product_id: id!,
      target_price: targetPrice ? parseFloat(targetPrice) : null,
    });
    Alert.alert('Added', `${product?.name} added to your wishlist.`);
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error || !product) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error ?? 'Product not found.'}</Text>
      </View>
    );
  }

  const dropPct =
    product.original_price > 0
      ? ((product.original_price - product.price) / product.original_price) * 100
      : 0;

  return (
    <ScrollView style={styles.container}>
      {product.image ? (
        <Image source={{ uri: product.image }} style={styles.image} resizeMode="cover" />
      ) : (
        <View style={[styles.image, styles.imagePlaceholder]}>
          <Text style={{ color: '#ccc', fontSize: 48 }}>🛍️</Text>
        </View>
      )}

      <View style={styles.body}>
        <Text style={styles.category}>{product.category}</Text>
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

        {product.rating > 0 && (
          <Text style={styles.rating}>
            {'★'.repeat(Math.round(product.rating))} {product.rating.toFixed(1)} ({product.review_count} reviews)
          </Text>
        )}

        {product.description ? (
          <Text style={styles.description}>{product.description}</Text>
        ) : null}

        <Text style={styles.label}>Set a target price (optional)</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. 29.99"
          keyboardType="decimal-pad"
          value={targetPrice}
          onChangeText={setTargetPrice}
        />

        <TouchableOpacity
          style={[styles.ctaButton, isInWishlist && styles.ctaButtonDisabled]}
          onPress={handleAddToWishlist}
          disabled={isInWishlist}
        >
          <Text style={styles.ctaButtonText}>
            {isInWishlist ? '✓ In Wishlist' : 'Add to Wishlist'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.historyButton}
          onPress={() => router.push(`/history/${id}`)}
        >
          <Text style={styles.historyButtonText}>View Price History →</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  errorText: { color: '#dc2626', textAlign: 'center' },
  image: { width: '100%', height: 280, backgroundColor: '#f0f0f0' },
  imagePlaceholder: { alignItems: 'center', justifyContent: 'center' },
  body: { padding: 20 },
  category: { fontSize: 12, color: '#888', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 },
  name: { fontSize: 22, fontWeight: '700', marginBottom: 12 },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  price: { fontSize: 24, fontWeight: '800', color: '#2563EB' },
  originalPrice: { fontSize: 16, color: '#999', textDecorationLine: 'line-through' },
  badge: { backgroundColor: '#dc2626', borderRadius: 4, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  rating: { color: '#f59e0b', marginBottom: 12 },
  description: { color: '#555', lineHeight: 22, marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 16,
  },
  ctaButton: {
    backgroundColor: '#2563EB',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 12,
  },
  ctaButtonDisabled: { backgroundColor: '#93c5fd' },
  ctaButtonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  historyButton: { alignItems: 'center', padding: 12 },
  historyButtonText: { color: '#2563EB', fontSize: 15, fontWeight: '600' },
});
