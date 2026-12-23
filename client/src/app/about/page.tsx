import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Reveal, Stagger, StaggerItem } from '@/components/Reveal';
import SpotlightCard from '@/components/SpotlightCard';

export const metadata: Metadata = {
  title: 'About',
  description: 'Learn With Sarthak is an AI-powered learning platform built for India, founded by Sarthak Vijayvargiya.',
};

const VALUES = [
  ['01', 'Clarity over cramming', 'We explain the why, not just the what — using examples from everyday Indian life.', 'var(--brand-soft)'],
  ['02', 'Your language, your pace', 'Learn in English, Hinglish or Hindi, and switch whenever you like.', 'var(--accent-soft)'],
  ['03', 'Practice that sticks', 'Five-minute quizzes, instant feedback and streaks turn learning into a daily habit.', '#9CCBA6'],
  ['04', 'Affordable for all', 'A free daily plan for everyone, and unlimited learning for less than ₹100 a month.', '#D7A6C0'],
];

export default function AboutPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 96, paddingBottom: 40 }}>
      {/* Hero */}
      <section className="container" style={{ display: 'flex', flexWrap: 'wrap', gap: 56, alignItems: 'center', paddingTop: 40 }}>
        <div style={{ flex: '1 1 480px', display: 'flex', flexDirection: 'column', gap: 22 }}>
          <Reveal><span className="eyebrow">About us</span></Reveal>
          <Reveal delay={0.05}><h1 style={{ fontSize: 'clamp(40px,5.5vw,66px)' }}>Making learning <em className="shimmer-text">meaningful</em> for every learner.</h1></Reveal>
          <Reveal delay={0.1}>
            <p className="lead" style={{ maxWidth: 560 }}>
              Learn With Sarthak is an AI-powered learning platform built for India. Our AI teachers explain concepts the way a good mentor would — with everyday examples, in English, Hinglish or Hindi — so that learning finally makes sense.
            </p>
          </Reveal>
        </div>
        <Reveal delay={0.15} style={{ flex: '1 1 320px', maxWidth: 420 }}>
          <div style={{ position: 'relative', padding: 18 }}>
            <div aria-hidden="true" style={{ position: 'absolute', inset: '0 0 0 24px', borderRadius: 32, background: '#E7EEF9', transform: 'rotate(3deg)' }} />
            <div className="card float" style={{ position: 'relative', borderRadius: 28, padding: 28, display: 'flex', justifyContent: 'center' }}>
              <Image src="/images/logo-full.png" alt="Learn With Sarthak — EdTech Platform logo" width={830} height={900} style={{ width: '100%', maxWidth: 320, height: 'auto' }} priority />
            </div>
          </div>
        </Reveal>
      </section>

      {/* Who we are */}
      <section className="container" style={{ display: 'flex', flexWrap: 'wrap', gap: 40 }}>
        <Reveal style={{ flex: '1 1 320px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span className="eyebrow">Who we are</span>
            <h2>One platform for every <em>stage</em> of learning.</h2>
          </div>
        </Reveal>
        <Reveal delay={0.1} style={{ flex: '1.4 1 420px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, fontSize: 17, lineHeight: 1.7, color: 'var(--ink-2)' }}>
            <p>We help learners at every stage — from nursery and school students to government-exam aspirants, coding students and working professionals in sales, finance and management.</p>
            <p>Every lesson brings together three things: clear explanations with relatable examples, short video lessons in the learner’s preferred language, and quick practice quizzes with instant feedback. Gentle reminders and daily streaks help learners turn study into a habit.</p>
          </div>
        </Reveal>
      </section>

      {/* Values */}
      <section className="container" style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        <Reveal>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 560 }}>
            <span className="eyebrow">What we believe</span>
            <h2>The principles behind every lesson.</h2>
          </div>
        </Reveal>
        <Stagger style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
          {VALUES.map(([n, t, d, c]) => (
            <StaggerItem key={n} style={{ flex: '1 1 240px' }}>
              <SpotlightCard className="card" style={{ height: '100%', padding: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <span style={{ fontFamily: 'var(--font-serif)', fontSize: 42, fontWeight: 500, color: c, lineHeight: 1 }}>{n}</span>
                <h3>{t}</h3>
                <p className="muted" style={{ lineHeight: 1.6 }}>{d}</p>
              </SpotlightCard>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Why Sarthak */}
      <section className="container">
        <Reveal>
          <div style={{ background: 'var(--ink)', color: '#fff', borderRadius: 32, padding: 'clamp(28px,5vw,56px)', display: 'flex', flexWrap: 'wrap', gap: 28, alignItems: 'center' }}>
            <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span className="eyebrow" style={{ color: 'var(--accent-soft)' }}>Why “Sarthak”?</span>
              <span style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(46px,6vw,70px)', fontWeight: 500, lineHeight: 1.1 }}>सार्थक</span>
              <span style={{ fontSize: 15, color: '#C9C5D2' }}>sār·thak · meaningful, purposeful</span>
            </div>
            <p style={{ flex: '1.4 1 360px', fontFamily: 'var(--font-serif)', fontSize: 'clamp(22px,2.6vw,28px)', lineHeight: 1.45, color: '#F3F1F7' }}>
              In Hindi, <em style={{ color: 'var(--brand-soft)' }}>sarthak</em> means something that is truly meaningful. That’s our promise: every minute you spend learning here should be time well spent.
            </p>
          </div>
        </Reveal>
      </section>

      {/* Founder */}
      <section className="container">
        <Reveal>
          <div className="card" style={{ borderRadius: 32, padding: 'clamp(22px,4vw,44px)', display: 'flex', flexWrap: 'wrap', gap: 'clamp(28px,5vw,56px)', alignItems: 'center' }}>
            <div style={{ flex: '1 1 300px', maxWidth: 400, position: 'relative' }}>
              <div aria-hidden="true" style={{ position: 'absolute', inset: '16px -12px -12px 16px', borderRadius: 26, background: '#E7EEF9' }} />
              <Image
                src="/images/founder.jpg"
                alt="Sarthak Vijayvargiya, founder of Learn With Sarthak"
                width={900}
                height={985}
                style={{ position: 'relative', width: '100%', height: 'auto', aspectRatio: '4 / 5', objectFit: 'cover', objectPosition: '50% 20%', borderRadius: 26 }}
              />
            </div>
            <div style={{ flex: '1.3 1 360px', display: 'flex', flexDirection: 'column', gap: 16 }}>
              <span className="eyebrow">Founded by</span>
              <h2 style={{ fontSize: 'clamp(34px,4.5vw,50px)' }}>Sarthak Vijayvargiya</h2>
              <span className="muted" style={{ fontWeight: 500 }}>Founder, Learn With Sarthak</span>
              {/* TODO(Sarthak): replace this note with your own words. */}
              <p style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(20px,2.2vw,24px)', lineHeight: 1.5, color: 'var(--ink-2)', borderLeft: '3px solid var(--brand)', paddingLeft: 18 }}>
                “I started Learn With Sarthak with one simple belief: every student deserves a teacher who explains things in a way that truly makes sense to them — in the language they think in.”
              </p>
              <span style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: 22, color: 'var(--brand)' }}>— Sarthak</span>
            </div>
          </div>
        </Reveal>
      </section>

      {/* CTA */}
      <section className="container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 20 }}>
        <Reveal><h2 style={{ fontSize: 'clamp(34px,5vw,54px)' }}>Start learning with <em>Sarthak</em> today.</h2></Reveal>
        <Reveal delay={0.1}><p className="muted" style={{ fontSize: 17 }}>Your first doubts are free, every day. No card, no UPI.</p></Reveal>
        <Reveal delay={0.2}><Link href="/login" className="btn btn-primary btn-lg shine">Start Free Demo →</Link></Reveal>
      </section>
    </div>
  );
}
