import Image from 'next/image';
import Link from 'next/link';

export default function Logo({ href = '/', size = 40 }: { href?: string; size?: number }) {
  return (
    <Link href={href} aria-label="Learn With Sarthak — home" style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      <Image src="/images/logo-mark.png" alt="" width={size} height={Math.round(size * 1.11)} priority />
      <span style={{ fontSize: 18, fontWeight: 600, letterSpacing: '-0.01em', whiteSpace: 'nowrap' }}>
        Learn With{' '}
        <span style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', color: 'var(--brand)', fontSize: 20 }}>Sarthak</span>
      </span>
    </Link>
  );
}
