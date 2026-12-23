'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { api, loadScript, ApiError } from '@/lib/api';
import { useApp } from '@/context/AppProvider';
import { BRAND } from '@/lib/constants';
import { Check, Close, Lock, Shield, Bolt } from './Icons';
import Confetti from './Confetti';

type RazorpayResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
declare global {
  interface Window {
    Razorpay?: new (opts: Record<string, unknown>) => { open: () => void; on: (e: string, cb: () => void) => void };
  }
}

const ROWS: { f: string; free: string | false; pro: string | true }[] = [
  { f: 'Daily doubts', free: `${BRAND.freeDailyDoubts}/day`, pro: 'Unlimited' },
  { f: 'AI teachers', free: '1', pro: 'All 4' },
  { f: 'Video lessons', free: 'Preview', pro: '3 languages' },
  { f: 'Practice quizzes', free: '1/day', pro: 'Unlimited + XP' },
  { f: 'Voice doubts', free: false, pro: true },
  { f: 'WhatsApp reminders', free: false, pro: true },
  { f: 'Weak-topic tracker', free: 'Basic', pro: 'Detailed' },
];

export default function PaywallModal({ open, reason, onClose }: { open: boolean; reason: 'upgrade' | 'limit'; onClose: () => void }) {
  const { user, setUser } = useApp();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError('');
    setSuccess(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  async function pay() {
    if (!user) {
      onClose();
      router.push('/login?next=upgrade');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const order = await api.createOrder();

      if (order.provider === 'mock') {
        // Development mode: simulates a successful payment.
        const res = await api.verifyPayment({ orderId: order.orderId });
        setUser(res.user);
        setSuccess(true);
        return;
      }

      await loadScript('https://checkout.razorpay.com/v1/checkout.js');
      if (!window.Razorpay) throw new Error('Could not load the payment window. Please try again.');

      await new Promise<void>((resolve, reject) => {
        const rzp = new window.Razorpay!({
          key: order.keyId,
          order_id: order.orderId,
          amount: order.amount,
          currency: order.currency,
          name: order.name,
          description: order.description,
          prefill: order.prefill,
          theme: { color: '#1D4ED8' },
          handler: async (r: RazorpayResponse) => {
            try {
              const res = await api.verifyPayment({ orderId: r.razorpay_order_id, paymentId: r.razorpay_payment_id, signature: r.razorpay_signature });
              setUser(res.user);
              setSuccess(true);
              resolve();
            } catch (e) {
              reject(e);
            }
          },
          modal: { ondismiss: () => resolve() },
        });
        rzp.on('payment.failed', () => reject(new Error('Payment failed. No money was charged — please try again.')));
        rzp.open();
      });
    } catch (e) {
      setError(e instanceof ApiError || e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          style={{ position: 'fixed', inset: 0, zIndex: 100, background: 'rgba(22,21,31,.55)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', overflowY: 'auto', padding: '64px 14px 24px' }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Upgrade to Pro"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.97 }}
            transition={{ type: 'spring', damping: 26, stiffness: 300 }}
            style={{ position: 'relative', overflow: 'hidden', width: '100%', maxWidth: 520, background: '#fff', borderRadius: 26, padding: 26, boxShadow: '0 40px 90px rgba(0,0,0,.3)' }}
          >
            <button aria-label="Close" onClick={onClose} style={{ position: 'absolute', top: 14, right: 14, width: 42, height: 42, borderRadius: 12, border: 0, background: 'var(--surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Close size={18} />
            </button>

            {success ? (
              <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 16, padding: '24px 4px 6px' }}>
                <Confetti />
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.1 }} style={{ width: 88, height: 88, borderRadius: '50%', background: 'var(--success-tint)', color: 'var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Check size={44} strokeWidth={2.6} />
                </motion.div>
                <h2 style={{ fontSize: 30 }}>Welcome, Founding Member!</h2>
                <p className="muted">Unlimited doubts, all 4 teachers, video lessons in 3 languages and WhatsApp reminders are now unlocked.</p>
                <button className="btn btn-primary btn-block btn-lg" onClick={() => { onClose(); router.push('/chat'); }}>Start learning →</button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {reason === 'limit' && (
                  <div style={{ background: 'var(--accent-tint)', border: '1px solid #fed7aa', color: '#7c2d12', borderRadius: 12, padding: '10px 12px', fontSize: 14, marginRight: 52 }}>
                    You’ve used all {BRAND.freeDailyDoubts} free doubts for today. Keep learning without limits.
                  </div>
                )}
                <span className="pill pill-ink shine" style={{ alignSelf: 'flex-start', position: 'relative', overflow: 'hidden' }}>LAUNCH OFFER · LIMITED TIME</span>
                <div>
                  <h2 style={{ fontSize: 30 }}>Become a Founding Member</h2>
                  <p className="muted" style={{ marginTop: 6 }}>Unlimited learning for a full year. One payment, no limits.</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
                  <span style={{ fontFamily: 'var(--font-serif)', fontWeight: 600, fontSize: 52, lineHeight: 1, letterSpacing: '-0.03em', color: 'var(--brand-dark)' }}>₹{BRAND.priceInr}</span>
                  <span style={{ fontWeight: 600 }}>/year</span>
                  <s className="subtle">₹{BRAND.regularPriceInr.toLocaleString('en-IN')}/yr</s>
                  <span className="pill" style={{ background: 'var(--success-tint)', color: 'var(--success)' }}>60% OFF</span>
                </div>
                <p className="muted" style={{ marginTop: -8, fontSize: 14 }}>That’s just ~₹83 a month.</p>

                <div style={{ border: '1px solid var(--line)', borderRadius: 14, overflow: 'hidden', fontSize: 14 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr' }}>
                    <div style={{ padding: 12, fontWeight: 600, color: 'var(--subtle)', background: 'var(--bg)' }}>Feature</div>
                    <div style={{ padding: 12, fontWeight: 600, textAlign: 'center', background: 'var(--bg)' }}>Free</div>
                    <div style={{ padding: 12, fontWeight: 600, textAlign: 'center', background: 'var(--brand)', color: '#fff' }}>Pro</div>
                    {ROWS.map((r) => (
                      <div key={r.f} style={{ display: 'contents' }}>
                        <div style={{ padding: '11px 12px', borderTop: '1px solid var(--line)', fontWeight: 500 }}>{r.f}</div>
                        <div style={{ padding: '11px 8px', borderTop: '1px solid var(--line)', textAlign: 'center', color: 'var(--subtle)', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                          {r.free === false ? <Close size={17} aria-label="Not included" /> : r.free}
                        </div>
                        <div style={{ padding: '11px 8px', borderTop: '1px solid var(--brand-tint-2)', textAlign: 'center', background: 'var(--brand-tint)', color: 'var(--brand-deep)', fontWeight: 600, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                          {r.pro === true ? <Check size={18} strokeWidth={2.6} color="var(--success)" aria-label="Included" /> : r.pro}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {error && <p className="error-text" role="alert">{error}</p>}
                <button className="btn btn-primary btn-block btn-lg shine" onClick={pay} disabled={busy}>
                  <Lock size={18} /> {busy ? 'Opening secure payment…' : `Pay ₹${BRAND.priceInr} via UPI / Razorpay`}
                </button>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
                  {['GPay', 'PhonePe', 'Paytm', 'BHIM UPI', 'Cards'].map((m) => <span key={m} className="pill pill-outline">{m}</span>)}
                </div>
                <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center', fontSize: 12, color: 'var(--muted)' }}>
                  <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}><Shield size={15} color="var(--success)" /> Secured by Razorpay</span>
                  <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}><Lock size={15} color="var(--success)" /> Encrypted checkout</span>
                  <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}><Bolt size={15} color="var(--success)" /> Instant activation</span>
                </div>
                <button className="link-btn" style={{ alignSelf: 'center', minHeight: 40 }} onClick={onClose}>Maybe later</button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
