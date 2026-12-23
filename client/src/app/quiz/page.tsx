'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import RequireAuth from '@/components/RequireAuth';
import Confetti from '@/components/Confetti';
import { useApp } from '@/context/AppProvider';
import { api, type PublicQuiz } from '@/lib/api';
import { Check, Clock, Close, Star } from '@/components/Icons';

const QUIZ_SLUG = 'inflation-basics';
const PRAISE = ['Correct! Well done.', 'That’s right! Great thinking.', 'Correct! You’ve got the concept.', 'Spot on! This one often comes up in exams.', 'Perfect! You’ve spotted the pattern.'];

type Feedback = { correct: boolean; answerIndex: number; explanation: string; hint?: string; timeUp?: boolean };
type Result = { score: number; total: number; accuracy: number; xpEarned: number; totalXp: number; streak: number };

function Quiz() {
  const { refresh } = useApp();
  const [quiz, setQuiz] = useState<PublicQuiz | null>(null);
  const [error, setError] = useState('');
  const [qi, setQi] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [timer, setTimer] = useState(30);
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setError('');
    api.quiz(QUIZ_SLUG)
      .then((r) => { setQuiz(r.quiz); setTimer(r.quiz.secondsPerQuestion); })
      .catch((e) => setError(e.status === 404 ? 'No quiz found. Run `npm run seed` in the server folder to add the starter quiz.' : e.message));
  }, []);
  useEffect(load, [load]);

  const answer = useCallback(async (choice: number) => {
    if (!quiz || feedback || busy) return;
    setBusy(true);
    setPicked(choice);
    try {
      const fb = await api.checkAnswer(QUIZ_SLUG, qi, choice);
      setFeedback({ ...fb, timeUp: choice === -1 });
      setAnswers((a) => { const n = [...a]; n[qi] = choice; return n; });
    } catch (e) {
      setError((e as Error).message);
      setPicked(null);
    } finally {
      setBusy(false);
    }
  }, [quiz, feedback, busy, qi]);

  // Per-question countdown; when it hits zero the question is marked as "time's up".
  useEffect(() => {
    if (!quiz || feedback || result) return;
    if (timer <= 0) { answer(-1); return; }
    const t = setTimeout(() => setTimer((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [timer, quiz, feedback, result, answer]);

  async function next() {
    if (!quiz) return;
    if (qi < quiz.questions.length - 1) {
      setQi(qi + 1);
      setPicked(null);
      setFeedback(null);
      setTimer(quiz.secondsPerQuestion);
      return;
    }
    setBusy(true);
    try {
      const res = await api.submitQuiz(QUIZ_SLUG, answers);
      setResult(res);
      refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function restart() {
    if (!quiz) return;
    setQi(0); setAnswers([]); setPicked(null); setFeedback(null); setResult(null); setTimer(quiz.secondsPerQuestion);
  }

  if (error && !quiz) return <div className="container-sm" style={{ padding: 40 }}><p className="error-text">{error}</p><button className="btn btn-ghost" style={{ marginTop: 16 }} onClick={load}>Try again</button></div>;
  if (!quiz) return <div className="container-sm" style={{ padding: 40, display: 'flex', flexDirection: 'column', gap: 14 }}><div className="skeleton" style={{ height: 14 }} /><div className="skeleton" style={{ height: 260 }} /></div>;

  if (result) {
    const line = result.score === result.total ? 'Outstanding! A perfect score — you’ve mastered this topic.' : result.score >= 3 ? 'Great work! A little revision and full marks are within reach.' : 'Good effort! Every topper starts somewhere. Want to try again?';
    return (
      <div className="container-sm" style={{ padding: '30px 20px 60px' }}>
        <motion.div className="card" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} style={{ position: 'relative', overflow: 'hidden', padding: '36px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 18, borderRadius: 28 }}>
          <Confetti />
          <motion.div initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', delay: 0.2 }} style={{ width: 96, height: 96, borderRadius: '50%', background: 'var(--brand-tint)', color: 'var(--brand)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Star size={50} /></motion.div>
          <h1 style={{ fontSize: 40 }}>{result.score} / {result.total} correct</h1>
          <p className="muted" style={{ maxWidth: 420 }}>{line}</p>
          <div style={{ display: 'flex', gap: 10, width: '100%', flexWrap: 'wrap' }}>
            {[[`+${result.xpEarned} XP`, 'XP earned', 'var(--accent-tint)', '#9A3412'], [`${result.accuracy}%`, 'Accuracy', 'var(--success-tint)', 'var(--success)'], [`${result.streak} day${result.streak === 1 ? '' : 's'}`, 'Current streak', 'var(--brand-tint)', 'var(--brand-dark)']].map(([v, l, bg, fg], i) => (
              <motion.div key={l} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + i * 0.1 }} style={{ flex: '1 1 120px', background: bg, borderRadius: 14, padding: 14 }}>
                <div style={{ fontFamily: 'var(--font-serif)', fontWeight: 600, fontSize: 28, color: fg }}>{v}</div>
                <div style={{ fontSize: 13, color: fg }}>{l}</div>
              </motion.div>
            ))}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%' }}>
            <Link href="/dashboard" className="btn btn-primary btn-block btn-lg">Go to dashboard</Link>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={restart}>Try again</button>
              <Link href="/chat" className="btn btn-ghost" style={{ flex: 1 }}>Ask a doubt</Link>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  const q = quiz.questions[qi];
  const total = quiz.questions.length;
  const pct = Math.round(((qi + (feedback ? 1 : 0)) / total) * 100);
  const low = timer <= 10;

  return (
    <div className="container-sm" style={{ maxWidth: 680, padding: '24px 20px 60px', display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Link href="/chat" aria-label="Exit quiz" className="btn btn-ghost btn-sm" style={{ width: 42, padding: 0 }}><Close size={18} /></Link>
        <div className="progress" style={{ flex: 1 }}><span style={{ width: `${pct}%` }} /></div>
        <motion.div animate={low && !feedback ? { scale: [1, 1.08, 1] } : {}} transition={{ repeat: Infinity, duration: 1 }} style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, padding: '8px 12px', borderRadius: 12, fontVariantNumeric: 'tabular-nums', background: low ? 'var(--danger-tint)' : 'var(--brand-tint)', color: low ? '#991B1B' : 'var(--brand-deep)' }}>
          <Clock size={16} />0:{String(Math.max(0, timer)).padStart(2, '0')}
        </motion.div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, fontSize: 13, fontWeight: 600, color: 'var(--subtle)' }}>
        <span>{quiz.title} · Question {qi + 1} of {total}</span>
        <span className="pill pill-accent">+{quiz.xpPerCorrect} XP per correct answer</span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={qi} className="card" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.35 }} style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 18 }}>
          <h2 style={{ fontSize: 24, lineHeight: 1.35, fontWeight: 600 }}>{q.question}</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {q.options.map((opt, i) => {
              const isAnswer = feedback && i === feedback.answerIndex;
              const isWrongPick = feedback && i === picked && !feedback.correct;
              const bg = isAnswer ? 'var(--success-tint)' : isWrongPick ? 'var(--danger-tint)' : '#fff';
              const bd = isAnswer ? '#16A34A' : isWrongPick ? '#DC2626' : 'var(--line)';
              const fg = feedback && !isAnswer && !isWrongPick ? 'var(--subtle)' : 'var(--ink)';
              return (
                <motion.button
                  key={i}
                  onClick={() => answer(i)}
                  disabled={!!feedback || busy}
                  whileHover={!feedback ? { x: 4 } : {}}
                  animate={isWrongPick ? { x: [0, -8, 8, -6, 6, 0] } : isAnswer ? { scale: [1, 1.02, 1] } : {}}
                  transition={{ duration: 0.45 }}
                  style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', textAlign: 'left', minHeight: 58, padding: '10px 14px', borderRadius: 14, border: `1.5px solid ${bd}`, background: bg, color: fg, fontSize: 16, fontWeight: 500, cursor: feedback ? 'default' : 'pointer' }}
                >
                  <span style={{ flex: 'none', width: 30, height: 30, borderRadius: 9, border: `1.5px solid ${bd}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 600 }}>{'ABCDEF'[i]}</span>
                  <span style={{ flex: 1 }}>{opt}</span>
                  {isAnswer && <Check size={22} strokeWidth={2.6} color="#15803D" aria-label="Correct" />}
                  {isWrongPick && <Close size={22} strokeWidth={2.6} color="#B91C1C" aria-label="Incorrect" />}
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>

      <AnimatePresence>
        {feedback && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ type: 'spring', damping: 24, stiffness: 260 }}
            style={{ borderRadius: 18, border: `1.5px solid ${feedback.correct ? '#16A34A' : '#C2410C'}`, background: feedback.correct ? 'var(--success-tint)' : 'var(--accent-tint)', padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ width: 32, height: 32, borderRadius: '50%', background: feedback.correct ? '#16A34A' : '#C2410C', color: '#fff', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{feedback.correct ? '✓' : '!'}</span>
              <span style={{ fontWeight: 700, fontSize: 18, color: feedback.correct ? '#14532D' : '#9A3412' }}>
                {feedback.correct ? PRAISE[qi % PRAISE.length] : feedback.timeUp ? 'Time’s up' : 'Not quite — let’s learn from it'}
              </span>
            </div>
            <p>{feedback.correct ? 'Concept locked in. Let’s keep the momentum going!' : feedback.timeUp ? 'Try to answer a little faster — in the exam, the clock waits for no one.' : feedback.hint}</p>
            <div style={{ background: '#fff', borderRadius: 12, padding: '12px 14px', lineHeight: 1.55 }}><b style={{ color: 'var(--success)' }}>Correct logic:</b> {feedback.explanation}</div>
            {error && <p className="error-text">{error}</p>}
            <button className="btn btn-primary btn-block btn-lg" onClick={next} disabled={busy}>{qi === total - 1 ? (busy ? 'Scoring…' : 'See results') : 'Next question →'}</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function QuizPage() {
  return (
    <RequireAuth>
      <Quiz />
    </RequireAuth>
  );
}
