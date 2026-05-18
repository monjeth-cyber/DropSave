import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { supabase } from '../../services/supabase';
import { ProductCard } from '../../components/ProductCard';
import { usePolling } from '../../hooks/usePolling';
import { useSettingsStore } from '../../store/settingsStore';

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

const PAGE_SIZE = 10;

export default function BrowseScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const pollingInterval = useSettingsStore((s) => s.pollingInterval);

  usePolling(pollingInterval);

  const fetchProducts = useCallback(
    async (reset = false) => {
      if (loading) return;
      setLoading(true);
      setError(null);

      const currentPage = reset ? 0 : page;
      const start = currentPage * PAGE_SIZE;
      const end = start + PAGE_SIZE - 1;

      let query = supabase
        .from('products')
        .select('id, name, price, original_price, category, image, rating, review_count')
        .range(start, end);

      if (search.trim()) {
        query = query.ilike('name', `%${search.trim()}%`);
      }

      const { data, error: fetchError } = await query;
      setLoading(false);

      if (fetchError) {
        setError(fetchError.message);
        return;
      }

      const rows = data ?? [];
      if (reset) {
        setProducts(rows);
        setPage(1);
      } else {
        setProducts((prev) => [...prev, ...rows]);
        setPage((p) => p + 1);
      }
      setHasMore(rows.length === PAGE_SIZE);
    },
    [loading, page, search]
  );

  useEffect(() => {
    fetchProducts(true);
  }, [search]);

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Failed to load products: {error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.searchBar}
        placeholder="Search products..."
        value={search}
        onChangeText={setSearch}
        clearButtonMode="while-editing"
      />
      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ProductCard product={item} />}
        onEndReached={() => hasMore && fetchProducts()}
        onEndReachedThreshold={0.4}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.center}>
              <Text style={styles.emptyText}>No products found.</Text>
            </View>
          ) : null
        }
        ListFooterComponent={loading ? <ActivityIndicator style={{ padding: 16 }} /> : null}
        contentContainerStyle={{ padding: 12 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f8f8' },
  searchBar: {
    margin: 12,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
    fontSize: 16,
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  errorText: { color: '#dc2626', textAlign: 'center' },
  emptyText: { color: '#888', fontSize: 16 },
});
