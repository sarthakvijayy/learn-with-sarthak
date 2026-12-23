import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container-sm" style={{ padding: '80px 20px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
      <span className="eyebrow">404</span>
      <h1 style={{ fontSize: 44 }}>This page took a <em>study break</em>.</h1>
      <p className="muted">The page you’re looking for doesn’t exist or has moved.</p>
      <Link href="/" className="btn btn-primary">Back to home</Link>
    </div>
  );
}
