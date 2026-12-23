'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import RequireAuth from '@/components/RequireAuth';
import { Stagger, StaggerItem } from '@/components/Reveal';
import { useApp } from '@/context/AppProvider';
import { api, type Dashboard, type User } from '@/lib/api';
import { CATEGORIES, languageLabel, teacherById } from '@/lib/constants';
import { Bell, Chat, Check, Flame, Phone } from '@/components/Icons';

const TIMES = ['07:00', '13:00', '18:00', '21:00'];
const fmtTime = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};

function DashboardView() {
  const { user, setUser, openPaywall } = useApp();
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.dashboard().then(setData).catch((e) => setError(e.message));
  }, []);

  async function saveReminder(patch: Partial<User['reminder']>) {
    if (!user) return;
    const reminder = { ...user.reminder, ...patch };
    setUser({ ...user, reminder });
    try {
      const res = await api.updateMe({ reminder: patch });
      setUser(res.user);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  if (error && !data) return <div className="container" style={{ padding: 40 }}><p className="error-text">{error}</p></div>;
  if (!data || !user) {
    return (
      <div className="container" style={{ padding: '30px 22px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="skeleton" style={{ height: 54, width: 320 }} />
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>{[0, 1, 2].map((i) => <div key={i} className="skeleton" style={{ height: 170, flex: '1 1 260px' }} />)}</div>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}><div className="skeleton" style={{ height: 320, flex: '1 1 450px' }} /><div className="skeleton" style={{ height: 320, flex: '1 1 340px' }} /></div>
      </div>
    );
  }

  const teacher = teacherById(user.teacher);
  const category = CATEGORIES.find((c) => c.id === user.category);
  const maxMin = Math.max(60, ...data.week.map((d) => d.minutes));
  const weekPct = Math.min(100, Math.round((data.weekMinutes / data.weeklyGoalMinutes) * 100));
  const hours = (m: number) => (m / 60).toFixed(m % 60 ? 1 : 0);
  const firstName = user.name?.split(' ')[0];

  return (
    <div className="container" style={{ padding: '20px 22px 60px', display: 'flex', flexDirection: 'column', gap: 18 }}>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
        <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'var(--brand-tint)', color: 'var(--brand-dark)', fontWeight: 700, fontSize: 20, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{(firstName || 'L')[0].toUpperCase()}</div>
        <div style={{ flex: '1 1 240px' }}>
          <h1 style={{ fontSize: 32 }}>Welcome back{firstName ? `, ${firstName}` : ''}</h1>
          <p className="subtle" style={{ fontSize: 14 }}>{category?.title} · Teacher: {teacher.name} · {languageLabel(user.teachingLanguage)}</p>
        </div>
        {user.plan === 'pro' ? (
          <span className="pill pill-ink" style={{ padding: '9px 14px' }}>FOUNDING MEMBER · PRO</span>
        ) : (
          <button className="btn btn-brand btn-sm shine" onClick={() => openPaywall('upgrade')}>Upgrade · ₹999/yr</button>
        )}
      </motion.div>

      <Stagger style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
        <StaggerItem style={{ flex: '1 1 310px' }}>
          <div className="card" style={{ height: '100%', padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 56, height: 56, borderRadius: 16, background: 'var(--accent-tint)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Flame size={30} className="flicker" /></div>
              <div>
                <div style={{ fontFamily: 'var(--font-serif)', fontWeight: 600, fontSize: 26, lineHeight: 1.1 }}>{data.streak} Day{data.streak === 1 ? '' : 's'} Streak</div>
                <div className="subtle" style={{ fontSize: 14 }}>{data.week[6].active ? 'You’ve studied today. Keep it going!' : `Study today to make it ${data.streak + 1}!`}</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              {data.week.map((d, i) => (
                <motion.div key={d.day} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 + i * 0.06 }} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }}>
                  <span style={{ width: '100%', height: 30, borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid', borderColor: d.active ? '#FED7AA' : 'var(--line)', background: d.active ? 'var(--accent-tint)' : '#fff', color: d.active ? '#B4531B' : 'var(--line-2)' }}>
                    {d.active ? <Check size={14} strokeWidth={3} /> : '·'}
                  </span>
                  <span className="subtle" style={{ fontSize: 11 }}>{d.label}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </StaggerItem>

        <StaggerItem style={{ flex: '1 1 230px' }}>
          <div className="card" style={{ height: '100%', padding: 20, display: 'flex', flexDirection: 'column', gap: 8, justifyContent: 'center' }}>
            <span className="subtle" style={{ fontSize: 13 }}>Total XP</span>
            <span style={{ fontFamily: 'var(--font-serif)', fontWeight: 600, fontSize: 38, lineHeight: 1, color: 'var(--brand-dark)' }}>{data.xp.toLocaleString('en-IN')} XP</span>
            <span style={{ fontWeight: 600, fontSize: 14 }}>Level {data.level.level} · {data.level.name}</span>
            <div className="progress" style={{ height: 8 }}><span style={{ width: `${Math.round((data.level.xpIntoLevel / 200) * 100)}%` }} /></div>
            <span className="subtle" style={{ fontSize: 12 }}>{data.level.xpForNext} XP to the next level</span>
          </div>
        </StaggerItem>

        <StaggerItem style={{ flex: '1 1 250px' }}>
          <Link href="/chat" className="lift" style={{ height: '100%', padding: 22, borderRadius: 22, background: 'var(--brand)', color: '#fff', display: 'flex', flexDirection: 'column', gap: 8, justifyContent: 'center', boxShadow: '0 18px 36px -16px rgba(29,78,216,.55)', position: 'relative', overflow: 'hidden' }}>
            <span className="shine" style={{ position: 'absolute', inset: 0 }} />
            <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: '.08em', opacity: 0.85 }}>CONTINUE LEARNING</span>
            <span style={{ fontFamily: 'var(--font-serif)', fontWeight: 600, fontSize: 22, lineHeight: 1.2 }}>Inflation, explained with chai and momos</span>
            <span style={{ fontSize: 13, opacity: 0.9 }}>Video lesson + AI teacher · {languageLabel(user.teachingLanguage)}</span>
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--accent-soft)' }}>Talk to {teacher.name} →</span>
          </Link>
        </StaggerItem>
      </Stagger>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
        <div style={{ flex: '1 1 450px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 8 }}>
              <h3>Weekly progress</h3>
              <span style={{ fontSize: 14, fontWeight: 600 }}><span style={{ color: 'var(--success)' }}>{hours(data.weekMinutes)}</span> / {hours(data.weeklyGoalMinutes)} hours goal</span>
            </div>
            <div className="progress"><motion.span initial={{ width: 0 }} animate={{ width: `${weekPct}%` }} transition={{ duration: 1, delay: 0.4 }} style={{ background: 'var(--success)' }} /></div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end', height: 130 }}>
              {data.week.map((d, i) => (
                <div key={d.day} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, justifyContent: 'flex-end', height: '100%' }}>
                  <span className="subtle" style={{ fontSize: 11, fontWeight: 600 }}>{d.minutes ? `${d.minutes}m` : '–'}</span>
                  <motion.span initial={{ height: 0 }} animate={{ height: Math.max(4, Math.round((d.minutes / maxMin) * 90)) }} transition={{ duration: 0.8, delay: 0.3 + i * 0.06, ease: [0.2, 0.8, 0.2, 1] }} style={{ width: '100%', maxWidth: 34, borderRadius: '7px 7px 3px 3px', background: d.minutes ? 'var(--success)' : 'var(--line)' }} />
                  <span className="subtle" style={{ fontSize: 11 }}>{d.label}</span>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
              <h3>Weak topics</h3><span className="subtle" style={{ fontSize: 13 }}>Based on your quiz accuracy</span>
            </div>
            {data.weakTopics.length === 0 ? (
              <div style={{ padding: '18px 0', display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start' }}>
                <p className="muted">Take a quiz and we’ll show the topics that need a little more practice here.</p>
                <Link href="/quiz" className="btn btn-ghost btn-sm">Take a 5-min quiz</Link>
              </div>
            ) : (
              data.weakTopics.map((w) => (
                <div key={w.topic} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderTop: '1px solid var(--surface-2)' }}>
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}><b style={{ fontWeight: 600 }}>{w.topic}</b><span style={{ fontSize: 13, fontWeight: 700, color: '#C2410C' }}>{w.accuracy}%</span></div>
                    <span className="subtle" style={{ fontSize: 12 }}>{w.attempted} question{w.attempted === 1 ? '' : 's'} attempted</span>
                    <div className="progress" style={{ height: 6 }}><span style={{ width: `${w.accuracy}%`, background: 'var(--accent)' }} /></div>
                  </div>
                  <Link href="/chat" className="btn btn-ghost btn-sm">Revise</Link>
                </div>
              ))
            )}
          </motion.div>
        </div>

        <motion.div className="card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} style={{ flex: '1 1 340px', alignSelf: 'flex-start', padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--brand-tint)', color: 'var(--brand-dark)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Bell size={20} /></div>
            <div style={{ flex: 1 }}><h3 style={{ fontSize: 19 }}>Study reminder</h3><p className="subtle" style={{ fontSize: 13 }}>A gentle nudge at the same time every day</p></div>
            <button className="switch" aria-label="Daily reminder on or off" aria-pressed={user.reminder.enabled} onClick={() => saveReminder({ enabled: !user.reminder.enabled })}><motion.span layout /></button>
          </div>

          {user.reminder.enabled ? (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <span className="label">Daily time</span>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {TIMES.map((t) => {
                    const on = user.reminder.time === t;
                    return <button key={t} aria-pressed={on} onClick={() => saveReminder({ time: t })} style={{ flex: '1 1 80px', minHeight: 42, borderRadius: 12, border: `1px solid ${on ? 'var(--brand)' : 'var(--line)'}`, background: on ? 'var(--brand)' : '#fff', color: on ? '#fff' : 'var(--ink)', fontWeight: 600, fontSize: 14, transition: 'all .2s' }}>{fmtTime(t)}</button>;
                  })}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <span className="label">Send via</span>
                <div style={{ display: 'flex', gap: 8 }}>
                  {([['whatsapp', 'WhatsApp', Chat], ['push', 'Push notification', Phone]] as const).map(([key, label, Icon]) => {
                    const on = user.reminder[key];
                    return <button key={key} aria-pressed={on} onClick={() => saveReminder({ [key]: !on })} style={{ flex: 1, minHeight: 46, borderRadius: 12, border: `1px solid ${on ? '#16A34A' : 'var(--line)'}`, background: on ? 'var(--success-tint)' : '#fff', color: on ? '#14532D' : 'var(--subtle)', fontWeight: 600, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}><Icon size={17} />{label}</button>;
                  })}
                </div>
              </div>
              <div style={{ background: 'var(--surface-2)', borderRadius: 14, padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <span className="subtle" style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.06em' }}>PREVIEW</span>
                {user.reminder.whatsapp && (
                  <motion.div layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} style={{ background: '#E7F8EE', borderRadius: '4px 14px 14px 14px', padding: '10px 12px', maxWidth: '94%' }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#166534', marginBottom: 4 }}>Learn With Sarthak · WhatsApp</div>
                    <div style={{ fontSize: 14, lineHeight: 1.5 }}>Hi{firstName ? ` ${firstName}` : ''}! It’s {fmtTime(user.reminder.time)} — time for today’s 15-minute study session. {teacher.name} is ready for you{data.streak ? `, and so is your ${data.streak}-day streak` : ''}.</div>
                  </motion.div>
                )}
                {user.reminder.push && (
                  <motion.div layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} style={{ background: '#fff', borderRadius: 12, padding: '10px 12px', boxShadow: '0 2px 8px rgba(0,0,0,.08)' }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>Your streak is waiting</div>
                    <div className="muted" style={{ fontSize: 13 }}>Today’s 5-minute quiz is still pending. Let’s keep your streak alive!</div>
                  </motion.div>
                )}
                {!user.reminder.whatsapp && !user.reminder.push && <span className="muted" style={{ fontSize: 14 }}>Choose at least one channel.</span>}
              </div>
            </>
          ) : (
            <p className="muted" style={{ background: 'var(--surface-2)', borderRadius: 14, padding: 16 }}>Reminders are off. You can turn them back on anytime.</p>
          )}
        </motion.div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <RequireAuth>
      <DashboardView />
    </RequireAuth>
  );
}
