import { View, Text, TouchableOpacity, StyleSheet, FlatList } from 'react-native';
import { router } from 'expo-router';
import { useAlertStore } from '../../store/alertStore';

export default function AlertModal() {
  const alerts = useAlertStore((s) => s.alerts);
  const clearAlert = useAlertStore((s) => s.clearAlert);
  const clearAll = useAlertStore((s) => s.clearAll);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🔔 Price Drop Alerts</Text>

      {alerts.length === 0 ? (
        <Text style={styles.empty}>No active alerts.</Text>
      ) : (
        <FlatList
          data={alerts}
          keyExtractor={(item) => item.productId}
          renderItem={({ item }) => {
            const savings = (item.oldPrice - item.newPrice).toFixed(2);
            const dropPct = (((item.oldPrice - item.newPrice) / item.oldPrice) * 100).toFixed(0);
            return (
              <View style={styles.alertCard}>
                <View style={styles.alertInfo}>
                  <Text style={styles.alertDrop}>-{dropPct}% drop detected</Text>
                  <Text style={styles.alertPrices}>
                    ${item.oldPrice.toFixed(2)} → ${item.newPrice.toFixed(2)}
                  </Text>
                  <Text style={styles.alertSavings}>You save ${savings}</Text>
                </View>
                <View style={styles.alertActions}>
                  <TouchableOpacity
                    style={styles.viewBtn}
                    onPress={() => {
                      clearAlert(item.productId);
                      router.push(`/product/${item.productId}`);
                    }}
                  >
                    <Text style={styles.viewBtnText}>View →</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => clearAlert(item.productId)}>
                    <Text style={styles.dismissText}>Dismiss</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          }}
        />
      )}

      {alerts.length > 0 && (
        <TouchableOpacity style={styles.clearAllBtn} onPress={clearAll}>
          <Text style={styles.clearAllText}>Clear All</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity style={styles.closeBtn} onPress={() => router.back()}>
        <Text style={styles.closeBtnText}>Close</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 24 },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 20 },
  empty: { color: '#888', fontSize: 16 },
  alertCard: {
    backgroundColor: '#fff5f5',
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  alertInfo: { flex: 1 },
  alertDrop: { fontSize: 16, fontWeight: '700', color: '#dc2626' },
  alertPrices: { fontSize: 14, color: '#555', marginTop: 2 },
  alertSavings: { fontSize: 13, color: '#16a34a', marginTop: 2 },
  alertActions: { alignItems: 'center', gap: 8 },
  viewBtn: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  viewBtnText: { color: '#fff', fontWeight: '600' },
  dismissText: { color: '#888', fontSize: 13 },
  clearAllBtn: { padding: 14, alignItems: 'center' },
  clearAllText: { color: '#dc2626', fontWeight: '600' },
  closeBtn: {
    backgroundColor: '#f3f4f6',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  closeBtnText: { fontWeight: '600', fontSize: 16 },
});
