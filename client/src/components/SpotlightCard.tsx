'use client';

import type { CSSProperties, MouseEvent, ReactNode } from 'react';

/** A card with a soft light that follows the cursor (pure CSS variables, no re-renders). */
export default function SpotlightCard({ children, className = '', style, onClick, as = 'div' }: { children: ReactNode; className?: string; style?: CSSProperties; onClick?: () => void; as?: 'div' | 'button' }) {
  const onMove = (e: MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };
  const Tag = as;
  return (
    <Tag className={`spotlight lift ${className}`} style={{ textAlign: 'left', ...style }} onMouseMove={onMove} onClick={onClick}>
      {children}
    </Tag>
  );
}
