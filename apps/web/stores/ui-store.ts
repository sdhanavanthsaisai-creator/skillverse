import { create } from 'zustand';

export type ToastTone = 'info' | 'success' | 'error' | 'achievement';

export interface Toast {
  id: string;
  title: string;
  description?: string;
  tone: ToastTone;
}

interface UiStore {
  hydrated: boolean;
  mobileNavOpen: boolean;
  toasts: Toast[];
  setHydrated: (hydrated: boolean) => void;
  setMobileNavOpen: (open: boolean) => void;
  pushToast: (toast: Omit<Toast, 'id'>) => void;
  dismissToast: (id: string) => void;
}

export const useUiStore = create<UiStore>()((set) => ({
  hydrated: false,
  mobileNavOpen: false,
  toasts: [],
  setHydrated: (hydrated) => set({ hydrated }),
  setMobileNavOpen: (mobileNavOpen) => set({ mobileNavOpen }),
  pushToast: (toast) => {
    const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    set((state) => ({ toasts: [...state.toasts.slice(-2), { ...toast, id }] }));
    window.setTimeout(
      () => {
        useUiStore.setState((state) => ({ toasts: state.toasts.filter((item) => item.id !== id) }));
      },
      toast.tone === 'achievement' ? 5200 : 3800,
    );
  },
  dismissToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
}));
