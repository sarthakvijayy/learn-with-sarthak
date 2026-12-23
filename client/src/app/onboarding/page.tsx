'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import RequireAuth from '@/components/RequireAuth';
import { useApp } from '@/context/AppProvider';
import { api } from '@/lib/api';
import { CATEGORIES, LANGUAGES, TEACHERS, teacherById, type Category, type Language, type TeacherId } from '@/lib/constants';
import { Back, CategoryIcon, Check } from '@/components/Icons';

function Onboarding() {
  const { user, setUser } = useApp();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [name, setName] = useState(user?.name || '');
  const [category, setCategory] = useState<Category>(user?.category || 'govt');
  const [language, setLanguage] = useState<Language>(user?.teachingLanguage || 'en');
  const [teacher, setTeacher] = useState<TeacherId>(user?.teacher || 'mentor');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

    useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [step]);

  async function finish() {
    setBusy(true);
    setError('');
    try {
      const res = await api.updateMe({ ...(name.trim() ? { name: name.trim() } : {}), category, teachingLanguage: language, teacher });
      setUser(res.user);
      router.replace('/chat');
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  const selected = (on: boolean) => ({
    borderColor: on ? 'var(--brand)' : 'var(--line)',
    background: on ? '#F5F8FF' : '#fff',
    boxShadow: on ? '0 0 0 4px rgba(29,78,216,.12)' : 'none',
  });

  return (
    <div className="container-sm" style={{ padding: '28px 20px 60px', display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button aria-label="Go back" className="btn btn-ghost btn-sm" style={{ width: 44, padding: 0 }} disabled={step === 1} onClick={() => setStep(1)}><Back size={18} /></button>
        <div className="progress" style={{ flex: 1, height: 8 }}><span style={{ width: step === 1 ? '50%' : '100%' }} /></div>
        <span className="subtle" style={{ fontSize: 13, fontWeight: 600 }}>Step {step} of 2</span>
      </div>

      <AnimatePresence mode="wait">
        {step === 1 ? (
          <motion.div key="s1" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.35 }} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <h1 style={{ fontSize: 32 }}>What are you studying?</h1>
              <p className="muted">We’ll set up the right teacher and syllabus for you.</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label htmlFor="name" className="label">Your name (optional)</label>
              <input id="name" className="input" placeholder="e.g. Riya" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} />
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              {CATEGORIES.map((c, i) => {
                const on = category === c.id;
                return (
                  <motion.button
                    key={c.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setCategory(c.id)}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    whileTap={{ scale: 0.98 }}
                    className="lift"
                    style={{ flex: '1 1 210px', textAlign: 'left', padding: 16, borderRadius: 16, border: '1.5px solid', display: 'flex', gap: 14, alignItems: 'center', ...selected(on) }}
                  >
                    <span style={{ flex: 'none', width: 48, height: 48, borderRadius: 14, background: c.bg, color: c.fg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><CategoryIcon id={c.id} /></span>
                    <span style={{ flex: 1, display: 'flex', flexDirection: 'column' }}><b style={{ fontWeight: 600 }}>{c.title}</b><span className="subtle" style={{ fontSize: 13 }}>{c.sub}</span></span>
                    {on && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ width: 24, height: 24, borderRadius: '50%', background: 'var(--brand)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Check size={13} strokeWidth={3.5} /></motion.span>}
                  </motion.button>
                );
              })}
            </div>
            <button className="btn btn-primary btn-block btn-lg" onClick={() => setStep(2)}>Continue →</button>
          </motion.div>
        ) : (
          <motion.div key="s2" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.35 }} style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <h1 style={{ fontSize: 32 }}>Choose your learning style</h1>
              <p className="muted">Pick the language and teaching style that suit you best.</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div><span className="label">Teaching language</span><p className="subtle" style={{ fontSize: 13 }}>Used for video lessons and explanations. You can change it anytime.</p></div>
              <div className="segmented" role="group" aria-label="Teaching language">
                {LANGUAGES.map((l) => <button key={l.id} type="button" aria-pressed={language === l.id} onClick={() => setLanguage(l.id)}>{l.label}</button>)}
              </div>
              <AnimatePresence mode="wait">
                <motion.div key={language} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} style={{ background: '#fff', border: '1px dashed var(--line-2)', borderRadius: 14, padding: '12px 14px', lineHeight: 1.55 }}>
                  <span className="subtle" style={{ display: 'block', fontSize: 11, fontWeight: 700, letterSpacing: '.06em', marginBottom: 4 }}>PREVIEW</span>
                  {LANGUAGES.find((l) => l.id === language)?.sample}
                </motion.div>
              </AnimatePresence>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <span className="label">Teaching style</span>
              {TEACHERS.map((t) => {
                const on = teacher === t.id;
                return (
                  <motion.button key={t.id} type="button" aria-pressed={on} onClick={() => setTeacher(t.id)} whileTap={{ scale: 0.99 }} className="lift" style={{ textAlign: 'left', padding: 14, borderRadius: 16, border: '1.5px solid', display: 'flex', gap: 12, alignItems: 'flex-start', ...selected(on) }}>
                    <span style={{ flex: 'none', width: 44, height: 44, borderRadius: '50%', background: t.bg, color: t.fg, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{t.initial}</span>
                    <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 3 }}>
                      <span style={{ fontWeight: 600 }}>{t.role} <span className="subtle" style={{ fontWeight: 500 }}>· {t.name}</span></span>
                      <span className="muted" style={{ fontSize: 14, lineHeight: 1.5 }}>“{t.line}”</span>
                    </span>
                    {on && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ flex: 'none', width: 24, height: 24, borderRadius: '50%', background: 'var(--brand)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Check size={13} strokeWidth={3.5} /></motion.span>}
                  </motion.button>
                );
              })}
            </div>

            {error && <p className="error-text" role="alert">{error}</p>}
            <button className="btn btn-primary btn-block btn-lg shine" onClick={finish} disabled={busy}>{busy ? 'Saving…' : `Meet ${teacherById(teacher).name} →`}</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <RequireAuth allowNotOnboarded>
      <Onboarding />
    </RequireAuth>
  );
}
