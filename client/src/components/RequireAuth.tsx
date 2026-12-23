'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppProvider';

/** Redirects to /login when there is no session, and to /onboarding until setup is done. */
export default function RequireAuth({ children, allowNotOnboarded = false }: { children: ReactNode; allowNotOnboarded?: boolean }) {
  const { user, loading } = useApp();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace('/login');
    else if (!user.onboarded && !allowNotOnboarded) router.replace('/onboarding');
  }, [user, loading, router, allowNotOnboarded]);

  if (loading || !user || (!user.onboarded && !allowNotOnboarded)) {
    return (
      <div className="container" style={{ padding: '40px 22px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="skeleton" style={{ height: 40, width: '40%' }} />
        <div className="skeleton" style={{ height: 160 }} />
        <div style={{ display: 'flex', gap: 16 }}>
          <div className="skeleton" style={{ height: 120, flex: 1 }} />
          <div className="skeleton" style={{ height: 120, flex: 1 }} />
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
