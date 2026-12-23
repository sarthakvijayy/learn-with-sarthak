import type { Metadata, Viewport } from 'next';
import './globals.css';
import { AppProvider } from '@/context/AppProvider';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: { default: 'Learn With Sarthak — AI teachers in English, Hinglish & Hindi', template: '%s · Learn With Sarthak' },
  description:
    'AI teachers that explain every concept with everyday examples — in English, Hinglish or Hindi. Short quizzes, smart reminders and progress you can see. From Nursery to UPSC, Coding to Sales.',
  icons: { icon: '/images/logo-mark.png' },
  openGraph: { title: 'Learn With Sarthak', description: 'Learn in the language you think in.', images: ['/images/logo-full.png'] },
};

export const viewport: Viewport = { themeColor: '#FBF8F3', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,500;1,9..144,600&family=Inter:wght@400;500;600;700&family=Noto+Sans+Devanagari:wght@400;500;600&display=swap"
        />
      </head>
      <body>
        <AppProvider>
          <Navbar />
          <main style={{ minHeight: '70vh' }}>{children}</main>
          <Footer />
        </AppProvider>
      </body>
    </html>
  );
}
