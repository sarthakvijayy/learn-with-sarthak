'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { api, loadScript, type User } from '@/lib/api';
import { useApp } from '@/context/AppProvider';
import { GoogleIcon } from '@/components/Icons';

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';

type GoogleId = {
  accounts: { id: { initialize: (o: Record<string, unknown>) => void; renderButton: (el: HTMLElement, o: Record<string, unknown>) => void } };
};

export default function LoginPage() {
  const { user, setSession, openPaywall } = useApp();
  const router = useRouter();
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [devCode, setDevCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [seconds, setSeconds] = useState(0);
  const googleBtn = useRef<HTMLDivElement>(null);

  const afterLogin = (u: User) => {
    const wantsUpgrade = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('next') === 'upgrade';
    router.replace(u.onboarded ? '/dashboard' : '/onboarding');
    if (wantsUpgrade) setTimeout(() => openPaywall('upgrade'), 400);
  };

  useEffect(() => {
    if (user) router.replace(user.onboarded ? '/dashboard' : '/onboarding');
  }, [user, router]);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  // Google Identity Services renders its own official button when a client ID is configured.
  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || !googleBtn.current) return;
    loadScript('https://accounts.google.com/gsi/client')
      .then(() => {
        const g = (window as unknown as { google?: GoogleId }).google;
        if (!g || !googleBtn.current) return;
        g.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: async (resp: { credential: string }) => {
            try {
              setBusy(true);
              const res = await api.google(resp.credential);
              setSession(res.token, res.user);
              afterLogin(res.user);
            } catch (e) {
              setError((e as Error).message);
            } finally {
              setBusy(false);
            }
          },
        });
        g.accounts.id.renderButton(googleBtn.current, { theme: 'outline', size: 'large', shape: 'pill', width: 360, text: 'continue_with' });
      })
      .catch(() => setError('Could not load Google sign-in.'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function sendOtp(e?: React.FormEvent) {
    e?.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await api.sendOtp(phone);
      setDevCode(res.devCode || '');
      setStep('otp');
      setSeconds(30);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await api.verifyOtp(phone, code);
      setSession(res.token, res.user);
      afterLogin(res.user);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container-sm" style={{ padding: '40px 20px 60px' }}>
      <motion.div
        className="card"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
        style={{ padding: '32px 26px', display: 'flex', flexDirection: 'column', gap: 22, borderRadius: 28 }}
      >
        <motion.div initial={{ scale: 0.6, rotate: -8, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: 'spring', delay: 0.1 }}>
          <Image src="/images/logo-mark.png" alt="Learn With Sarthak logo" width={60} height={66} priority />
        </motion.div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <h1 style={{ fontSize: 34 }}>Welcome to Learn With <em>Sarthak</em></h1>
          <p className="muted">Sign in and choose your AI teacher. It takes less than a minute.</p>
        </div>

        {GOOGLE_CLIENT_ID ? (
          <div ref={googleBtn} style={{ display: 'flex', justifyContent: 'center', minHeight: 44 }} />
        ) : (
          <button className="btn btn-ghost btn-block btn-lg" type="button" onClick={() => setError('Google sign-in is not configured yet. Add NEXT_PUBLIC_GOOGLE_CLIENT_ID to the client .env file, or use your phone number below.')}>
            <GoogleIcon /> Continue with Google
          </button>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--subtle)', fontSize: 13 }}>
          <span style={{ flex: 1, height: 1, background: 'var(--line)' }} />or continue with phone<span style={{ flex: 1, height: 1, background: 'var(--line)' }} />
        </div>

        <AnimatePresence mode="wait">
          {step === 'phone' ? (
            <motion.form key="phone" onSubmit={sendOtp} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <label htmlFor="phone" className="label">Mobile number</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <span style={{ display: 'flex', alignItems: 'center', padding: '0 14px', border: '1px solid var(--line)', borderRadius: 14, background: 'var(--bg)', fontWeight: 600 }}>+91</span>
                <input id="phone" className="input" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="98765 43210" value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^\d ]/g, ''))} required />
              </div>
              <button className="btn btn-primary btn-block btn-lg shine" disabled={busy || phone.replace(/\D/g, '').length !== 10}>{busy ? 'Sending…' : 'Send OTP'}</button>
            </motion.form>
          ) : (
            <motion.form key="otp" onSubmit={verify} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <label htmlFor="otp" className="label">Enter the OTP sent to +91 {phone}</label>
              <input id="otp" className="input" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="• • • • • •" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} style={{ height: 60, fontSize: 24, fontWeight: 600, letterSpacing: '0.5em', textAlign: 'center' }} autoFocus />
              {devCode && <p className="subtle" style={{ fontSize: 13 }}>Development mode — your OTP is <b>{devCode}</b></p>}
              <button className="btn btn-primary btn-block btn-lg" disabled={busy || code.length !== 6}>{busy ? 'Verifying…' : 'Verify'}</button>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <button type="button" className="link-btn" style={{ fontSize: 13 }} disabled={seconds > 0 || busy} onClick={() => sendOtp()}>
                  {seconds > 0 ? `Resend OTP in 0:${String(seconds).padStart(2, '0')}` : 'Resend OTP'}
                </button>
                <button type="button" className="link-btn" style={{ fontSize: 13, color: 'var(--brand)' }} onClick={() => { setStep('phone'); setCode(''); }}>Change number</button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {error && <p className="error-text" role="alert">{error}</p>}
        <p className="subtle" style={{ fontSize: 12, textAlign: 'center' }}>By continuing, you agree to our Terms of Service and Privacy Policy.</p>
      </motion.div>
    </div>
  );
}
