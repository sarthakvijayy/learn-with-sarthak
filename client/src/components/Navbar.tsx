'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Logo from './Logo';
import { useApp } from '@/context/AppProvider';

const PUBLIC_LINKS = [
  { href: '/#courses', label: 'Courses' },
  { href: '/#languages', label: 'Languages' },
  { href: '/#pricing', label: 'Pricing' },
  { href: '/about', label: 'About' },
];

const APP_LINKS = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/chat', label: 'AI Teacher' },
  { href: '/quiz', label: 'Practice' },
  { href: '/about', label: 'About' },
];

export default function Navbar() {
  const { user, logout, openPaywall } = useApp();
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  const links = user ? APP_LINKS : PUBLIC_LINKS;

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 40,
        transition: 'background .3s, box-shadow .3s, border-color .3s',
        background: scrolled ? 'rgba(251,248,243,.82)' : 'transparent',
        backdropFilter: scrolled ? 'blur(14px)' : 'none',
        WebkitBackdropFilter: scrolled ? 'blur(14px)' : 'none',
        borderBottom: `1px solid ${scrolled ? 'var(--line)' : 'transparent'}`,
      }}
    >
      <nav className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 72, gap: 16 }}>
        <Logo href={user ? '/dashboard' : '/'} />

        <div className="nav-desktop" style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
          {links.map((l) => {
            const active = pathname === l.href;
            return (
              <Link key={l.href} href={l.href} style={{ position: 'relative', fontSize: 14, fontWeight: active ? 600 : 500, color: active ? 'var(--ink)' : 'var(--muted)', padding: '8px 0' }}>
                {l.label}
                {active && <motion.span layoutId="nav-underline" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 2, background: 'var(--brand)', borderRadius: 2 }} />}
              </Link>
            );
          })}
        </div>

        <div className="nav-desktop" style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {user ? (
            <>
              {user.plan !== 'pro' && (
                <button className="btn btn-brand btn-sm shine" onClick={() => openPaywall('upgrade')}>Upgrade · ₹999/yr</button>
              )}
              <button className="btn btn-ghost btn-sm" onClick={() => { logout(); router.push('/'); }}>Log out</button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost btn-sm">Log in</Link>
              <Link href="/login" className="btn btn-primary btn-sm shine">Start free</Link>
            </>
          )}
        </div>

        <button className="nav-mobile btn btn-ghost btn-sm" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((o) => !o)}>
          {open ? 'Close' : 'Menu'}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="nav-mobile"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            style={{ overflow: 'hidden', background: 'var(--bg)', borderBottom: '1px solid var(--line)' }}
          >
            <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '8px 22px 18px' }}>
              {links.map((l) => (
                <Link key={l.href} href={l.href} style={{ padding: '12px 0', fontWeight: 500, borderBottom: '1px solid var(--line)' }}>{l.label}</Link>
              ))}
              <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                {user ? (
                  <>
                    {user.plan !== 'pro' && <button className="btn btn-brand btn-sm" style={{ flex: 1 }} onClick={() => openPaywall('upgrade')}>Upgrade</button>}
                    <button className="btn btn-ghost btn-sm" style={{ flex: 1 }} onClick={() => { logout(); router.push('/'); }}>Log out</button>
                  </>
                ) : (
                  <>
                    <Link href="/login" className="btn btn-ghost btn-sm" style={{ flex: 1 }}>Log in</Link>
                    <Link href="/login" className="btn btn-primary btn-sm" style={{ flex: 1 }}>Start free</Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .nav-mobile { display: none !important; }
        @media (max-width: 860px) {
          .nav-desktop { display: none !important; }
          .nav-mobile { display: inline-flex !important; }
          div.nav-mobile { display: block !important; }
        }
      `}</style>
    </header>
  );
}
