'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, tokenStore, type Usage, type User } from '@/lib/api';
import PaywallModal from '@/components/PaywallModal';

type PaywallReason = 'upgrade' | 'limit';

type AppState = {
  user: User | null;
  usage: Usage | null;
  loading: boolean;
  setSession: (token: string, user: User) => void;
  setUser: (user: User) => void;
  setUsage: (usage: Usage) => void;
  refresh: () => Promise<void>;
  logout: () => void;
  openPaywall: (reason?: PaywallReason) => void;
};

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [usage, setUsage] = useState<Usage | null>(null);
  const [loading, setLoading] = useState(true);
  const [paywall, setPaywall] = useState<{ open: boolean; reason: PaywallReason }>({ open: false, reason: 'upgrade' });

  const refresh = useCallback(async () => {
    if (!tokenStore.get()) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const res = await api.me();
      setUser(res.user);
      setUsage(res.usage);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const value = useMemo<AppState>(
    () => ({
      user,
      usage,
      loading,
      setSession: (token, u) => {
        tokenStore.set(token);
        setUser(u);
      },
      setUser,
      setUsage,
      refresh,
      logout: () => {
        tokenStore.clear();
        setUser(null);
        setUsage(null);
      },
      openPaywall: (reason = 'upgrade') => setPaywall({ open: true, reason }),
    }),
    [user, usage, loading, refresh]
  );

  return (
    <AppContext.Provider value={value}>
      {children}
      <PaywallModal open={paywall.open} reason={paywall.reason} onClose={() => setPaywall((p) => ({ ...p, open: false }))} />
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
}
