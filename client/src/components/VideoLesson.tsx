'use client';

import { useState } from 'react';
import { languageLabel, type Language } from '@/lib/constants';
import { Play } from './Icons';

/**
 * Video lesson card. Put your recorded lessons in /public/videos using the pattern
 * `<slug>-<language>.mp4`, e.g. inflation-en.mp4, inflation-hinglish.mp4, inflation-hindi.mp4.
 * The card plays the file for the learner's current teaching language.
 */
export default function VideoLesson({ slug, title, duration, language }: { slug: string; title: string; duration: string; language: Language }) {
  const [playing, setPlaying] = useState(false);
  const [missing, setMissing] = useState(false);
  const src = `/videos/${slug}-${language}.mp4`;

  return (
    <div className="card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 12 }}>
      {playing && !missing ? (
        <video key={src} src={src} controls autoPlay playsInline onError={() => setMissing(true)} style={{ width: '100%', borderRadius: 12, background: '#000', aspectRatio: '16 / 9' }} />
      ) : (
        <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={() => { setMissing(false); setPlaying(true); }}
            aria-label={`Play video lesson: ${title}`}
            style={{ position: 'relative', flex: 'none', width: 136, height: 78, borderRadius: 12, border: 0, background: 'var(--brand-deep)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}
          >
            <span className="shine" style={{ position: 'absolute', inset: 0 }} />
            <span style={{ width: 38, height: 38, borderRadius: '50%', background: 'rgba(255,255,255,.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Play size={16} /></span>
            <span style={{ position: 'absolute', right: 6, bottom: 6, fontSize: 11, fontWeight: 600, background: 'rgba(0,0,0,.55)', padding: '2px 6px', borderRadius: 4 }}>{duration}</span>
          </button>
          <div style={{ flex: '1 1 200px', display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span className="eyebrow" style={{ fontSize: 11 }}>Video lesson</span>
            <span style={{ fontWeight: 600 }}>{title}</span>
            <span className="subtle" style={{ fontSize: 13 }}>
              {missing ? `The ${languageLabel(language)} video hasn’t been uploaded yet.` : `Available in English, Hinglish and Hindi · Playing in ${languageLabel(language)}`}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
