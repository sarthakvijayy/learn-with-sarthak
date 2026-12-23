'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { useApp } from '@/context/AppProvider';
import { AnimatedWords, Reveal, Stagger, StaggerItem } from '@/components/Reveal';
import SpotlightCard from '@/components/SpotlightCard';
import { Arrow, CategoryIcon, Check, Flame, Sparkle } from '@/components/Icons';
import { BRAND, CATEGORIES, LANGUAGES } from '@/lib/constants';

const EXAMS = ['CBSE Boards', 'SSC', 'UPSC', 'Banking', 'Railways', 'Coding interviews', 'Sales careers', 'State PSCs'];

export default function HomePage() {
  const { user, openPaywall } = useApp();
  const router = useRouter();
  const start = () => router.push(user ? '/dashboard' : '/login');

  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const cardY = useTransform(scrollYProgress, [0, 1], [0, -80]);
  const chipY = useTransform(scrollYProgress, [0, 1], [0, -160]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 96, paddingBottom: 40 }}>
      {/* ── Hero ───────────────────────────────────────── */}
      <section ref={heroRef} className="container" style={{ display: 'flex', flexWrap: 'wrap', gap: 56, alignItems: 'center', paddingTop: 40 }}>
        <div style={{ flex: '1 1 460px', display: 'flex', flexDirection: 'column', gap: 26 }}>
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            onClick={() => openPaywall('upgrade')}
            className="shine"
            style={{ alignSelf: 'flex-start', position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', gap: 10, background: 'var(--ink)', color: '#fff', border: 0, borderRadius: 999, padding: '6px 16px 6px 6px', fontSize: 13, fontWeight: 500 }}
          >
            <span style={{ background: 'var(--accent)', color: 'var(--ink)', fontSize: 11, fontWeight: 700, letterSpacing: '.05em', padding: '5px 10px', borderRadius: 999 }}>LAUNCH OFFER</span>
            <span>Founding Member · <s style={{ opacity: 0.55 }}>₹{BRAND.regularPriceInr.toLocaleString('en-IN')}</s> <b style={{ color: 'var(--accent-soft)' }}>₹{BRAND.priceInr}/year</b> (UPI)</span>
            <Arrow size={14} />
          </motion.button>

          <h1>
            <AnimatedWords text="Stop boring study sessions. Learn with" />
            <motion.em className="shimmer-text" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7, duration: 0.6 }}>Sarthak</motion.em>.
          </h1>

          <Reveal delay={0.3}>
            <p className="lead" style={{ maxWidth: 530 }}>
              AI teachers that explain every concept with everyday examples — in English, Hinglish or Hindi. Short quizzes, gentle reminders and progress you can see.
            </p>
          </Reveal>

          <Reveal delay={0.4}>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <button className="btn btn-primary btn-lg shine" onClick={start}>Start Free Demo <Arrow size={16} /></button>
              <button className="btn btn-ghost btn-lg" onClick={() => openPaywall('upgrade')}>View pricing</button>
            </div>
          </Reveal>

          <Reveal delay={0.5}>
            <div style={{ display: 'flex', gap: 22, flexWrap: 'wrap', fontSize: 14, color: 'var(--muted)' }}>
              {[`${BRAND.freeDailyDoubts} free doubts daily`, 'No card needed', 'English · Hinglish · हिंदी'].map((t) => (
                <span key={t} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <span style={{ width: 18, height: 18, borderRadius: '50%', background: 'var(--success-tint)', color: 'var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Check size={11} strokeWidth={3.5} /></span>
                  {t}
                </span>
              ))}
            </div>
          </Reveal>
        </div>

        {/* Hero visual */}
        <motion.div
          initial={{ opacity: 0, y: 40, rotate: -2 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ duration: 0.9, delay: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
          style={{ flex: '1 1 380px', maxWidth: 480, position: 'relative', padding: '34px 24px 52px' }}
        >
          <div aria-hidden="true" style={{ position: 'absolute', inset: '0 10px 0 30px', borderRadius: 32, background: '#E3ECFB', transform: 'rotate(-3deg)' }} />
          <motion.div style={{ y: cardY, position: 'relative' }}>
            <div className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14, borderRadius: 24, boxShadow: 'var(--shadow-lg)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingBottom: 14, borderBottom: '1px solid var(--surface-2)' }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--accent-tint)', color: '#B4531B', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>A</div>
                <div style={{ flex: 1 }}><div style={{ fontWeight: 600 }}>Aarav</div><div style={{ fontSize: 12, color: 'var(--success)' }}>online · Friendly Mentor</div></div>
                <span className="pill pill-outline">Hinglish</span>
              </div>
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.9 }} style={{ alignSelf: 'flex-end', background: 'var(--brand)', color: '#fff', padding: '10px 14px', borderRadius: '18px 18px 4px 18px', fontSize: 14 }}>What is GDP?</motion.div>
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.5 }} style={{ background: 'var(--bg)', padding: '12px 14px', borderRadius: '18px 18px 18px 4px', fontSize: 14, lineHeight: 1.6 }}>
                Socho poora desh ek badi dukaan hai. Saal bhar mein jo bhi bika — samose se software tak — sabka total bill hi GDP hai!
              </motion.div>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 }} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <span className="pill pill-outline" style={{ fontWeight: 500 }}>Give an example</span>
                <span className="pill pill-outline" style={{ fontWeight: 500 }}>Take a 5-min quiz</span>
              </motion.div>
            </div>
          </motion.div>
          <motion.div className="float" style={{ y: chipY, position: 'absolute', top: 4, right: 0 }}>
            <div style={{ background: '#fff', border: '1px solid var(--line)', borderRadius: 999, padding: '8px 14px 8px 8px', display: 'flex', alignItems: 'center', gap: 8, boxShadow: '0 14px 30px -12px rgba(22,21,31,.25)', fontSize: 13, fontWeight: 600 }}>
              <span className="flicker" style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--accent-tint)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Flame size={15} /></span>
              7-day streak
            </div>
          </motion.div>
          <div className="float" style={{ animationDelay: '-3s', position: 'absolute', bottom: 0, left: 0, background: 'var(--ink)', color: '#fff', borderRadius: 18, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 18px 36px -14px rgba(22,21,31,.5)' }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}><span style={{ fontSize: 11, opacity: 0.7 }}>Quiz result</span><span style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 600 }}>4 / 5</span></div>
            <span style={{ fontSize: 12, fontWeight: 600, background: 'var(--accent)', color: 'var(--ink)', padding: '4px 9px', borderRadius: 999 }}>+90 XP</span>
          </div>
        </motion.div>
      </section>

      {/* ── Exam marquee ───────────────────────────────── */}
      <section aria-label="Built for learners preparing for" style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
        <span className="subtle" style={{ fontSize: 13 }}>Built for learners preparing for</span>
        <div style={{ width: '100%', overflow: 'hidden', maskImage: 'linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)', WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)' }}>
          <div style={{ display: 'flex', width: 'max-content', animation: 'marquee 28s linear infinite' }}>
            {[...EXAMS, ...EXAMS].map((e, i) => (
              <span key={i} style={{ fontFamily: 'var(--font-serif)', fontSize: 24, fontWeight: 500, color: 'var(--muted)', padding: '0 28px', display: 'flex', alignItems: 'center', gap: 28, whiteSpace: 'nowrap' }}>
                {e} <Sparkle size={12} color="var(--line-2)" />
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── Courses ────────────────────────────────────── */}
      <section id="courses" className="container" style={{ display: 'flex', flexDirection: 'column', gap: 28, scrollMarginTop: 90 }}>
        <Reveal>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 560 }}>
              <span className="eyebrow">Courses</span>
              <h2>One teacher for every <em>stage</em> of learning.</h2>
            </div>
            <p className="muted" style={{ maxWidth: 340, lineHeight: 1.6 }}>From the first ABC to the final interview round — the syllabus adapts to where you are.</p>
          </div>
        </Reveal>
        <Stagger style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
          {CATEGORIES.map((c) => (
            <StaggerItem key={c.id} style={{ flex: '1 1 200px', display: 'flex' }}>
              <SpotlightCard as="button" onClick={start} style={{ width: '100%', padding: 22, border: 0, borderRadius: 22, display: 'flex', flexDirection: 'column', gap: 14, minHeight: 260, background: c.bg }}>
                <span style={{ width: 46, height: 46, borderRadius: '50%', background: '#fff', color: c.fg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><CategoryIcon id={c.id} /></span>
                <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ fontFamily: 'var(--font-serif)', fontWeight: 600, fontSize: 22, letterSpacing: '-0.01em' }}>{c.title}</span>
                  <span style={{ fontSize: 13, color: 'var(--muted)' }}>{c.sub}</span>
                </span>
                <span style={{ fontSize: 14, lineHeight: 1.55, color: 'var(--ink-2)', flex: 1 }}>“{c.line}”</span>
                <span style={{ fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>Explore <Arrow size={14} /></span>
              </SpotlightCard>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* ── Languages ──────────────────────────────────── */}
      <section id="languages" className="container" style={{ scrollMarginTop: 90 }}>
        <Reveal>
          <div style={{ background: 'var(--ink)', color: '#fff', borderRadius: 32, padding: 'clamp(28px,5vw,56px)', display: 'flex', flexDirection: 'column', gap: 32 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'flex-end', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 560 }}>
                <span className="eyebrow" style={{ color: 'var(--accent-soft)' }}>Your language, your choice</span>
                <h2 style={{ color: '#fff' }}>Learn in the language you <em style={{ color: 'var(--brand-soft)' }}>think</em> in.</h2>
              </div>
              <p style={{ color: '#C9C5D2', lineHeight: 1.6, maxWidth: 360 }}>Every video lesson and explanation comes in three languages. Switch anytime — even in the middle of a lesson.</p>
            </div>
            <Stagger style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
              {LANGUAGES.map((l) => {
                const hi = l.id === 'hinglish';
                return (
                  <StaggerItem key={l.id} style={{ flex: '1 1 260px' }}>
                    <div className="lift" style={{ height: '100%', background: hi ? 'var(--brand)' : '#24222F', border: hi ? 0 : '1px solid #34313F', borderRadius: 22, padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
                      <span className="pill" style={{ alignSelf: 'flex-start', background: hi ? '#fff' : 'transparent', color: hi ? 'var(--brand-dark)' : '#E7E4EE', border: hi ? 0 : '1px solid #4A4658' }}>{l.label}</span>
                      <p style={{ fontFamily: l.id === 'hindi' ? 'var(--font-sans)' : 'var(--font-serif)', fontSize: l.id === 'hindi' ? 21 : 22, lineHeight: 1.5 }}>“{l.sample}”</p>
                    </div>
                  </StaggerItem>
                );
              })}
            </Stagger>
          </div>
        </Reveal>
      </section>

      {/* ── How it works ───────────────────────────────── */}
      <section className="container" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        <Reveal>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 560 }}>
            <span className="eyebrow">How it works</span>
            <h2>Three steps. Two minutes.</h2>
          </div>
        </Reveal>
        <Stagger style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
          {[
            ['01', 'Pick your course', 'School, competitive exams, coding or business — your syllabus is set up for you.', 'var(--brand-soft)'],
            ['02', 'Choose teacher and language', 'A teaching style you enjoy, in English, Hinglish or Hindi.', 'var(--accent-soft)'],
            ['03', 'Ask, watch, practise', 'Ask doubts, watch short video lessons and lock concepts in with 5-minute quizzes.', '#9CCBA6'],
          ].map(([n, t, d, c]) => (
            <StaggerItem key={n} style={{ flex: '1 1 260px' }}>
              <SpotlightCard className="card" style={{ height: '100%', padding: 26, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <span style={{ fontFamily: 'var(--font-serif)', fontSize: 46, fontWeight: 500, color: c, lineHeight: 1 }}>{n}</span>
                <h3 style={{ fontSize: 22 }}>{t}</h3>
                <p className="muted" style={{ lineHeight: 1.6 }}>{d}</p>
              </SpotlightCard>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* ── Pricing ────────────────────────────────────── */}
      <section id="pricing" className="container" style={{ scrollMarginTop: 90 }}>
        <Reveal>
          <div className="card" style={{ display: 'flex', flexWrap: 'wrap', gap: 40, alignItems: 'center', borderRadius: 32, padding: 'clamp(28px,5vw,52px)' }}>
            <div style={{ flex: '1 1 360px', display: 'flex', flexDirection: 'column', gap: 14 }}>
              <span className="eyebrow">Pricing</span>
              <h2>Start free. Go unlimited when you’re <em>ready</em>.</h2>
              <p className="muted" style={{ lineHeight: 1.6, maxWidth: 440 }}>The free demo gives you {BRAND.freeDailyDoubts} doubts every day. Founding Members get everything, for a full year, at the launch price.</p>
            </div>
            <div style={{ flex: '1 1 320px', maxWidth: 420, background: 'var(--bg)', borderRadius: 24, padding: 26, display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}><span style={{ fontWeight: 600 }}>Founding Member</span><span className="pill pill-ink">LIMITED TIME</span></div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                <span style={{ fontFamily: 'var(--font-serif)', fontSize: 56, fontWeight: 600, lineHeight: 1, letterSpacing: '-0.03em' }}>₹{BRAND.priceInr}</span>
                <span className="muted">/year</span>
                <s className="subtle">₹{BRAND.regularPriceInr.toLocaleString('en-IN')}</s>
              </div>
              {['Unlimited doubts and quizzes', 'Video lessons in 3 languages', 'All 4 teachers, voice doubts, WhatsApp reminders'].map((f) => (
                <span key={f} style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 14 }}><Check size={16} strokeWidth={2.6} color="var(--success)" />{f}</span>
              ))}
              <button className="btn btn-primary btn-block shine" onClick={() => openPaywall('upgrade')}>Become a Founding Member</button>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ── Final CTA ──────────────────────────────────── */}
      <section className="container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 20 }}>
        <Reveal><h2 style={{ fontSize: 'clamp(34px,5vw,58px)', maxWidth: 760 }}>Your first doubt is <em>on us</em>.</h2></Reveal>
        <Reveal delay={0.1}><p className="muted" style={{ fontSize: 17 }}>Set up in two minutes. No card, no UPI — just start asking.</p></Reveal>
        <Reveal delay={0.2}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button className="btn btn-primary btn-lg shine" onClick={start}>Start Free Demo <Arrow size={16} /></button>
            <Link href="/about" className="btn btn-ghost btn-lg">About us</Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
