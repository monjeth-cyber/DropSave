import { create } from 'zustand';
import db from '../services/sqlite';

interface SettingsState {
  pollingInterval: number;
  notificationsEnabled: boolean;
  setPollingInterval: (ms: number) => Promise<void>;
  setNotificationsEnabled: (enabled: boolean) => Promise<void>;
  load: () => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  pollingInterval: 30 * 60 * 1000, // default 30 min
  notificationsEnabled: true,

  load: async () => {
    const rows = await db.getAllAsync<{ key: string; value: string }>(
      'SELECT key, value FROM settings'
    );
    const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    set({
      pollingInterval: map.pollingInterval
        ? Number(map.pollingInterval)
        : 30 * 60 * 1000,
      notificationsEnabled: map.notificationsEnabled !== 'false',
    });
  },

  setPollingInterval: async (ms) => {
    await db.runAsync(
      'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
      ['pollingInterval', String(ms)]
    );
    set({ pollingInterval: ms });
  },

  setNotificationsEnabled: async (enabled) => {
    await db.runAsync(
      'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
      ['notificationsEnabled', String(enabled)]
    );
    set({ notificationsEnabled: enabled });
  },
}));
