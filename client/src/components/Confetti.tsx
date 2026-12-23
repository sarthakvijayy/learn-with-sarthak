'use client';

import { motion } from 'framer-motion';

const COLORS = ['#1D4ED8', '#E8772E', '#15803D', '#0EA5E9', '#FACC15', '#A855F7'];

/** Lightweight confetti burst, no external library. */
export default function Confetti({ pieces = 28 }: { pieces?: number }) {
  return (
    <div aria-hidden="true" style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      {Array.from({ length: pieces }).map((_, i) => {
        const left = (i * 37) % 100;
        const delay = (i % 7) * 0.08;
        const rotate = (i % 2 ? 1 : -1) * (360 + (i * 47) % 360);
        return (
          <motion.span
            key={i}
            initial={{ y: -40, opacity: 1, rotate: 0 }}
            animate={{ y: 420, opacity: 0, rotate }}
            transition={{ duration: 2.2 + (i % 5) * 0.2, delay, ease: 'easeIn' }}
            style={{ position: 'absolute', top: 0, left: `${left}%`, width: 7, height: 12, borderRadius: 2, background: COLORS[i % COLORS.length] }}
          />
        );
      })}
    </div>
  );
}
