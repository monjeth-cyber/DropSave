import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Dimensions, ScrollView } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import db from '../../services/sqlite';
import { calculateZScore } from '../../utils/zscore';

interface Point {
  x: number;
  y: number;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CHART_WIDTH = SCREEN_WIDTH - 40;
const CHART_HEIGHT = 200;
const PADDING = 20;

function normalizePoints(prices: number[]): Point[] {
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return prices.map((p, i) => ({
    x: (i / Math.max(prices.length - 1, 1)) * (CHART_WIDTH - PADDING * 2) + PADDING,
    y: CHART_HEIGHT - PADDING - ((p - min) / (max - min || 1)) * (CHART_HEIGHT - PADDING * 2),
  }));
}

function buildPath(points: Point[]): string {
  return points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
}

export default function PriceHistoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [prices, setPrices] = useState<number[]>([]);
  const [timestamps, setTimestamps] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    db.getAllAsync<{ price: number; recorded_at: number }>(
      'SELECT price, recorded_at FROM price_snapshots WHERE product_id = ? ORDER BY recorded_at ASC',
      [id]
    ).then((rows) => {
      setPrices(rows.map((r) => r.price));
      setTimestamps(rows.map((r) => r.recorded_at));
      setLoading(false);
    });
  }, [id]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (prices.length < 2) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyText}>Not enough data yet. Check back after the next poll.</Text>
      </View>
    );
  }

  const points = normalizePoints(prices);
  const path = buildPath(points);
  const mean = prices.reduce((a, b) => a + b, 0) / prices.length;
  const avgY = normalizePoints([...prices.slice(0, -1), mean]).at(-1)!.y;

  const avgLineY =
    CHART_HEIGHT -
    PADDING -
    ((mean - Math.min(...prices)) / (Math.max(...prices) - Math.min(...prices) || 1)) *
      (CHART_HEIGHT - PADDING * 2);

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 20 }}>
      <Text style={styles.title}>Price History</Text>

      {/* SVG chart rendered as positioned absolute views */}
      <View style={[styles.chartContainer, { width: CHART_WIDTH, height: CHART_HEIGHT }]}>
        {/* Dotted average line */}
        <View
          style={[
            styles.avgLine,
            { top: avgLineY, width: CHART_WIDTH - PADDING * 2, left: PADDING },
          ]}
        />

        {/* Price line segments */}
        {points.slice(1).map((pt, i) => {
          const prev = points[i];
          const dx = pt.x - prev.x;
          const dy = pt.y - prev.y;
          const length = Math.sqrt(dx * dx + dy * dy);
          const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
          const zScore = calculateZScore(prices.slice(0, i + 2));
          const isAnomaly = zScore <= -1.5;
          return (
            <View
              key={i}
              style={{
                position: 'absolute',
                left: prev.x,
                top: prev.y,
                width: length,
                height: 2,
                backgroundColor: isAnomaly ? '#dc2626' : '#2563EB',
                transformOrigin: '0 50%',
                transform: [{ rotate: `${angle}deg` }],
              }}
            />
          );
        })}

        {/* Dots on anomaly points */}
        {points.map((pt, i) => {
          const z = calculateZScore(prices.slice(0, i + 1));
          if (z > -1.5) return null;
          return (
            <View
              key={`dot-${i}`}
              style={[styles.anomalyDot, { left: pt.x - 5, top: pt.y - 5 }]}
            />
          );
        })}
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <Stat label="Current" value={`$${prices.at(-1)!.toFixed(2)}`} />
        <Stat label="Avg" value={`$${mean.toFixed(2)}`} />
        <Stat label="Low" value={`$${Math.min(...prices).toFixed(2)}`} />
        <Stat label="High" value={`$${Math.max(...prices).toFixed(2)}`} />
      </View>

      {/* Raw data table */}
      <Text style={styles.sectionTitle}>Snapshot Log</Text>
      {prices.map((p, i) => (
        <View key={i} style={styles.row}>
          <Text style={styles.rowDate}>
            {new Date(timestamps[i]).toLocaleString()}
          </Text>
          <Text style={styles.rowPrice}>${p.toFixed(2)}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  emptyText: { color: '#888', textAlign: 'center', fontSize: 15 },
  title: { fontSize: 20, fontWeight: '700', marginBottom: 16 },
  chartContainer: {
    position: 'relative',
    backgroundColor: '#f8f8f8',
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 20,
  },
  avgLine: {
    position: 'absolute',
    height: 1,
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: '#f59e0b',
  },
  anomalyDot: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#dc2626',
  },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
  stat: { alignItems: 'center' },
  statLabel: { fontSize: 12, color: '#888' },
  statValue: { fontSize: 15, fontWeight: '700' },
  sectionTitle: { fontSize: 13, color: '#666', fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  rowDate: { fontSize: 13, color: '#555' },
  rowPrice: { fontSize: 13, fontWeight: '600' },
});
