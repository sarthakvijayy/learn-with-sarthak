import Link from 'next/link';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer style={{ borderTop: '1px solid var(--line)', marginTop: 40 }}>
      <div className="container" style={{ display: 'flex', flexWrap: 'wrap', gap: 24, justifyContent: 'space-between', alignItems: 'center', padding: '32px 22px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Logo size={32} />
          <span className="subtle" style={{ fontSize: 13 }}>© {new Date().getFullYear()} Learn With Sarthak · Founded by Sarthak Vijayvargiya</span>
        </div>
        <div style={{ display: 'flex', gap: 22, fontSize: 14, color: 'var(--subtle)' }}>
          <Link href="/about">About</Link>
          <Link href="/#courses">Courses</Link>
          <Link href="/#pricing">Pricing</Link>
          <Link href="/login">Log in</Link>
        </div>
      </div>
    </footer>
  );
}
