'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import RequireAuth from '@/components/RequireAuth';
import VideoLesson from '@/components/VideoLesson';
import { useApp } from '@/context/AppProvider';
import { api, ApiError, type ChatMessage } from '@/lib/api';
import { LANGUAGES, teacherById, type Language } from '@/lib/constants';
import { Back, Mic, Send } from '@/components/Icons';

type Kind = 'ask' | 'example' | 'summary' | 'quiz';

const WELCOME: Record<Language, string> = {
  en: 'Hi! I’m your AI teacher. Ask me any doubt — I’ll explain it with an everyday example. Today’s topic is inflation: try “What is inflation?”',
  hinglish: 'Hi! Main aapka AI teacher hoon. Koi bhi doubt poochiye — main roz ke example se samjhaunga. Aaj ka topic hai inflation: try kijiye “Inflation kya hota hai?”',
  hindi: 'नमस्ते! मैं आपका AI टीचर हूँ। कोई भी सवाल पूछिए — मैं रोज़मर्रा के उदाहरण से समझाऊँगा। आज का विषय है महंगाई: पूछिए “महंगाई क्या होती है?”',
};

type SpeechRec = { lang: string; interimResults: boolean; start: () => void; stop: () => void; onresult: (e: { results: { 0: { transcript: string } }[] }) => void; onend: () => void; onerror: () => void };

function Chat() {
  const { user, usage, setUsage, setUser, openPaywall } = useApp();
  const router = useRouter();
  const teacher = teacherById(user?.teacher);
  const language = (user?.teachingLanguage || 'en') as Language;

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [listening, setListening] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const recRef = useRef<SpeechRec | null>(null);

  useEffect(() => {
    api.chatHistory()
      .then((r) => { setMessages(r.messages); setUsage(r.usage); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [setUsage]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, typing]);

  const isPro = user?.plan === 'pro';
  const left = usage?.left ?? null;
  const limitHit = !isPro && left !== null && left <= 0;

  const send = useCallback(async (message: string, kind: Kind = 'ask') => {
    if (!message.trim() || typing) return;
    if (limitHit) return openPaywall('limit');
    setError('');
    setDraft('');
    const temp: ChatMessage = { _id: `tmp-${Date.now()}`, role: 'user', content: message, language, createdAt: new Date().toISOString() };
    setMessages((m) => [...m, temp]);
    setTyping(true);
    try {
      const res = await api.sendChat({ message, kind, language });
      setMessages((m) => [...m.filter((x) => x._id !== temp._id), ...res.messages]);
      setUsage(res.usage);
      if (!isPro && res.usage.left === 0) setTimeout(() => openPaywall('limit'), 900);
    } catch (e) {
      setMessages((m) => m.filter((x) => x._id !== temp._id));
      if (e instanceof ApiError && e.status === 402) openPaywall('limit');
      else setError((e as Error).message);
      setDraft(message);
    } finally {
      setTyping(false);
    }
  }, [typing, limitHit, openPaywall, language, setUsage, isPro]);

  async function changeLanguage(l: Language) {
    if (!user || l === language) return;
    setUser({ ...user, teachingLanguage: l });
    try { await api.updateMe({ teachingLanguage: l }); } catch { /* keep optimistic value */ }
  }

  function toggleMic() {
    if (listening) { recRef.current?.stop(); return; }
    const W = window as unknown as { SpeechRecognition?: new () => SpeechRec; webkitSpeechRecognition?: new () => SpeechRec };
    const Rec = W.SpeechRecognition || W.webkitSpeechRecognition;
    if (!Rec) { setError('Voice input isn’t supported in this browser. Try Chrome on Android or desktop.'); return; }
    const rec = new Rec();
    rec.lang = language === 'en' ? 'en-IN' : 'hi-IN';
    rec.interimResults = false;
    rec.onresult = (e) => setDraft((d) => `${d ? `${d} ` : ''}${e.results[0][0].transcript}`);
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    setListening(true);
    rec.start();
  }

  return (
    <div className="container" style={{ maxWidth: 860, padding: '8px 16px 0' }}>
      <div className="card" style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 96px)', minHeight: 560, overflow: 'hidden', borderRadius: 24 }}>
        {/* Header */}
        <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--line)', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button aria-label="Back to dashboard" className="btn btn-ghost btn-sm" style={{ width: 42, padding: 0 }} onClick={() => router.push('/dashboard')}><Back size={18} /></button>
            <div style={{ position: 'relative', width: 42, height: 42, borderRadius: '50%', background: teacher.bg, color: teacher.fg, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {teacher.initial}
              <span style={{ position: 'absolute', right: 0, bottom: 0, width: 11, height: 11, borderRadius: '50%', background: '#16A34A', border: '2px solid #fff' }} />
            </div>
            <div style={{ flex: '1 1 140px' }}>
              <div style={{ fontWeight: 600 }}>{teacher.name}</div>
              <div style={{ fontSize: 12, color: 'var(--success)' }}>{typing ? 'typing…' : `online · ${teacher.role}`}</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5, background: 'var(--bg)', border: '1px solid var(--line)', borderRadius: 12, padding: '7px 11px', minWidth: 170 }}>
              <span style={{ fontSize: 12, fontWeight: 600 }}>{isPro ? 'Pro · Unlimited doubts' : `${left ?? '–'}/${usage?.freeDailyDoubts ?? 15} free doubts left today`}</span>
              <div className="progress" style={{ height: 5 }}>
                <span style={{ width: `${isPro ? 100 : Math.round(((left ?? 0) / (usage?.freeDailyDoubts || 15)) * 100)}%`, background: isPro ? 'var(--success)' : (left ?? 0) <= 3 ? 'var(--danger)' : 'var(--brand)' }} />
              </div>
            </div>
            {!isPro && <button className="btn btn-brand btn-sm shine" onClick={() => openPaywall('upgrade')}>Upgrade</button>}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span className="subtle" style={{ fontSize: 12, fontWeight: 600 }}>Teaching language</span>
            <div className="segmented" role="group" aria-label="Teaching language" style={{ padding: 3 }}>
              {LANGUAGES.map((l) => <button key={l.id} aria-pressed={language === l.id} onClick={() => changeLanguage(l.id)} style={{ minHeight: 32, padding: '0 12px', fontSize: 13 }}>{l.label}</button>)}
            </div>
          </div>
        </div>

        {/* Messages */}
        <div ref={listRef} style={{ flex: 1, overflowY: 'auto', padding: '18px 16px', display: 'flex', flexDirection: 'column', gap: 14, background: 'var(--bg)' }}>
          <VideoLesson slug="inflation" title="Inflation, explained with chai and momos" duration="6:42" language={language} />

          {loading ? (
            <>
              <div className="skeleton" style={{ height: 64, width: '60%' }} />
              <div className="skeleton" style={{ height: 44, width: '40%', alignSelf: 'flex-end' }} />
              <div className="skeleton" style={{ height: 90, width: '75%' }} />
            </>
          ) : (
            <>
              {messages.length === 0 && <Bubble role="assistant" content={WELCOME[language]} teacher={teacher} />}
              <AnimatePresence initial={false}>
                {messages.map((m) => (
                  <Bubble key={m._id} role={m.role} content={m.content} tip={m.tip} teacher={teacher} action={m.action ? <Link href="/quiz" className="btn btn-brand btn-sm" style={{ alignSelf: 'flex-start' }}>Start quiz →</Link> : null} />
                ))}
              </AnimatePresence>
              {typing && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
                  <Avatar teacher={teacher} />
                  <div aria-label="Teacher is typing" style={{ background: '#fff', border: '1px solid var(--line)', padding: '14px 16px', borderRadius: '18px 18px 18px 4px', display: 'flex', gap: 5 }}>
                    <span className="typing-dot" /><span className="typing-dot" style={{ animationDelay: '.15s' }} /><span className="typing-dot" style={{ animationDelay: '.3s' }} />
                  </div>
                </motion.div>
              )}
            </>
          )}
          {listening && (
            <div style={{ alignSelf: 'center', display: 'flex', alignItems: 'center', gap: 10, background: 'var(--danger-tint)', color: '#991B1B', fontWeight: 600, fontSize: 14, padding: '10px 16px', borderRadius: 999 }}>
              <span className="ring" style={{ width: 10, height: 10, borderRadius: '50%', background: '#DC2626' }} />Listening… ask your question
            </div>
          )}
        </div>

        {/* Composer */}
        <div style={{ borderTop: '1px solid var(--line)', padding: '10px 12px 14px', display: 'flex', flexDirection: 'column', gap: 10, background: '#fff' }}>
          {limitHit && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', background: 'var(--accent-tint)', border: '1px solid #FED7AA', borderRadius: 12, padding: '10px 12px' }}>
              <span style={{ flex: '1 1 220px', fontSize: 14, color: '#7C2D12' }}>You’ve used all your free doubts for today. They reset at midnight — or unlock unlimited now.</span>
              <button className="btn btn-primary btn-sm" onClick={() => openPaywall('limit')}>Unlock for ₹999/yr</button>
            </div>
          )}
          {error && <p className="error-text" role="alert">{error}</p>}
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto' }}>
            {([['example', 'Give an example', '#FDF1E7', '#9A3412'], ['summary', 'Short summary', 'var(--brand-tint)', 'var(--brand-dark)'], ['quiz', 'Take a 5-min quiz', 'var(--success-tint)', 'var(--success)']] as const).map(([k, label, bg, fg]) => (
              <button key={k} className="lift" disabled={typing} onClick={() => send(label, k)} style={{ flex: 'none', minHeight: 38, padding: '0 14px', borderRadius: 999, border: 0, background: bg, color: fg, fontWeight: 600, fontSize: 14 }}>{label}</button>
            ))}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(draft); }} style={{ display: 'flex', gap: 8 }}>
            <label htmlFor="ask" className="sr-only">Type your doubt</label>
            <input id="ask" className="input" placeholder="Type your doubt…" value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={2000} style={{ background: 'var(--bg)' }} />
            <button type="button" aria-label="Ask by voice" aria-pressed={listening} onClick={toggleMic} className={listening ? 'ring' : 'lift'} style={{ flex: 'none', width: 52, height: 52, borderRadius: '50%', border: 0, background: listening ? '#DC2626' : 'var(--surface-2)', color: listening ? '#fff' : 'var(--ink-2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Mic size={20} /></button>
            <button type="submit" aria-label="Send" disabled={typing || !draft.trim()} className="lift" style={{ flex: 'none', width: 52, height: 52, borderRadius: '50%', border: 0, background: 'var(--ink)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: !draft.trim() ? 0.6 : 1 }}><Send size={19} /></button>
          </form>
        </div>
      </div>
    </div>
  );
}

function Avatar({ teacher }: { teacher: ReturnType<typeof teacherById> }) {
  return <div style={{ flex: 'none', width: 32, height: 32, borderRadius: '50%', background: teacher.bg, color: teacher.fg, fontWeight: 600, fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{teacher.initial}</div>;
}

function Bubble({ role, content, tip, teacher, action }: { role: 'user' | 'assistant'; content: string; tip?: string; teacher: ReturnType<typeof teacherById>; action?: React.ReactNode }) {
  const mine = role === 'user';
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
      style={{ display: 'flex', gap: 10, alignItems: 'flex-end', justifyContent: mine ? 'flex-end' : 'flex-start' }}
    >
      {!mine && <Avatar teacher={teacher} />}
      <div style={{ maxWidth: '82%', display: 'flex', flexDirection: 'column', gap: 10, padding: '12px 16px', fontSize: 15, lineHeight: 1.65, whiteSpace: 'pre-line', borderRadius: mine ? '18px 18px 4px 18px' : '18px 18px 18px 4px', background: mine ? 'var(--brand)' : '#fff', color: mine ? '#fff' : 'var(--ink)', border: mine ? 0 : '1px solid var(--line)' }}>
        <span>{content}</span>
        {tip && <span style={{ background: 'var(--brand-tint)', color: 'var(--brand-deep)', borderRadius: 10, padding: '10px 12px', fontSize: 14, lineHeight: 1.55, whiteSpace: 'normal' }}><b>Exam point:</b> {tip}</span>}
        {action}
      </div>
    </motion.div>
  );
}

export default function ChatPage() {
  return (
    <RequireAuth>
      <Chat />
    </RequireAuth>
  );
}
