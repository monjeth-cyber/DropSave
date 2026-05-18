import { create } from 'zustand';

export interface Alert {
  productId: string;
  oldPrice: number;
  newPrice: number;
}

interface AlertState {
  alerts: Alert[];
  pushAlert: (alert: Alert) => void;
  clearAlert: (productId: string) => void;
  clearAll: () => void;
}

export const useAlertStore = create<AlertState>((set) => ({
  alerts: [],

  pushAlert: (alert) =>
    set((state) => ({ alerts: [...state.alerts, alert] })),

  clearAlert: (productId) =>
    set((state) => ({
      alerts: state.alerts.filter((a) => a.productId !== productId),
    })),

  clearAll: () => set({ alerts: [] }),
}));
