'use client';

import { useEffect, type ReactNode } from 'react';
import { AuthProvider } from '@/hooks/use-auth';
import { Toaster } from '@/components/ui/toaster';
import { useMissionStore } from '@/stores/mission-store';
import { usePlayerStore } from '@/stores/player-store';
import { useUiStore } from '@/stores/ui-store';

/**
 * Global client providers: auth layer, persisted store rehydration, toasts.
 * Persisted stores skip hydration so the server HTML and first client render match.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  useEffect(() => {
    let cancelled = false;

    const hydrate = async () => {
      try {
        await Promise.all([
          usePlayerStore.persist.rehydrate(),
          useMissionStore.persist.rehydrate(),
        ]);
      } catch (error) {
        console.warn('Store rehydration failed:', error);
      }
      if (!cancelled) useUiStore.getState().setHydrated(true);
    };

    void hydrate();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <AuthProvider>
      {children}
      <Toaster />
    </AuthProvider>
  );
}
