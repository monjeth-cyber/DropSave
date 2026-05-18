import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Switch, Alert } from 'react-native';
import { router } from 'expo-router';
import { supabase } from '../../services/supabase';
import { useAuthStore } from '../../store/authStore';
import { useSettingsStore } from '../../store/settingsStore';

const POLLING_OPTIONS = [
  { label: '15 minutes', value: 15 * 60 * 1000 },
  { label: '30 minutes', value: 30 * 60 * 1000 },
  { label: '1 hour', value: 60 * 60 * 1000 },
];

export default function ProfileScreen() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const pollingInterval = useSettingsStore((s) => s.pollingInterval);
  const notificationsEnabled = useSettingsStore((s) => s.notificationsEnabled);
  const setPollingInterval = useSettingsStore((s) => s.setPollingInterval);
  const setNotificationsEnabled = useSettingsStore((s) => s.setNotificationsEnabled);

  async function handleLogout() {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await supabase.auth.signOut();
          logout();
          router.replace('/login');
        },
      },
    ]);
  }

  if (!user) {
    return (
      <View style={styles.center}>
        <Text style={styles.label}>You are not signed in.</Text>
        <TouchableOpacity style={styles.button} onPress={() => router.replace('/login')}>
          <Text style={styles.buttonText}>Go to Login</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 20 }}>
      <Text style={styles.sectionTitle}>Account</Text>
      <Text style={styles.email}>{user.email}</Text>

      <Text style={styles.sectionTitle}>Polling Interval</Text>
      {POLLING_OPTIONS.map((opt) => (
        <TouchableOpacity
          key={opt.value}
          style={[styles.option, pollingInterval === opt.value && styles.optionSelected]}
          onPress={() => setPollingInterval(opt.value)}
        >
          <Text
            style={[styles.optionText, pollingInterval === opt.value && styles.optionTextSelected]}
          >
            {opt.label}
          </Text>
        </TouchableOpacity>
      ))}

      <View style={styles.row}>
        <Text style={styles.label}>Price Drop Notifications</Text>
        <Switch
          value={notificationsEnabled}
          onValueChange={setNotificationsEnabled}
        />
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Sign Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f8f8' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#666',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 24,
    marginBottom: 8,
  },
  email: { fontSize: 16, fontWeight: '500' },
  option: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    marginBottom: 8,
    backgroundColor: '#fff',
  },
  optionSelected: { borderColor: '#2563EB', backgroundColor: '#eff6ff' },
  optionText: { fontSize: 15, color: '#333' },
  optionTextSelected: { color: '#2563EB', fontWeight: '600' },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    marginTop: 16,
  },
  label: { fontSize: 16 },
  button: {
    backgroundColor: '#2563EB',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
    width: '100%',
  },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  logoutButton: {
    marginTop: 32,
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#dc2626',
    alignItems: 'center',
  },
  logoutText: { color: '#dc2626', fontWeight: '600', fontSize: 16 },
});
