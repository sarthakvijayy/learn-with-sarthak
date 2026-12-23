import type { Metadata, Viewport } from 'next';
import './globals.css';
import { AppProvider } from '@/context/AppProvider';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

// Public site URL for link previews. On Vercel it is picked up automatically from the
// production domain; set NEXT_PUBLIC_SITE_URL to override it (e.g. a custom domain).
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000');

const TITLE = 'Learn With Sarthak — AI teachers in English, Hinglish & Hindi';
const DESCRIPTION =
  'AI teachers that explain every concept with everyday examples — in English, Hinglish or Hindi. Short quizzes, smart reminders and progress you can see.';
const OG_IMAGE = { url: 'C:\Users\shakt\Downloads\learn-with-sarthak\learn-with-sarthak\client\public\images\og-image.png', width: 1200, height: 630, alt: 'Learn With Sarthak — EdTech Platform' };

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: '%s · Learn With Sarthak' },
  description: DESCRIPTION,
  icons: { icon: '/images/logo-mark.png', apple: '/images/logo-mark.png' },
  openGraph: {
    type: 'website',
    siteName: 'Learn With Sarthak',
    url: '/',
    title: TITLE,
    description: DESCRIPTION,
    locale: 'en_IN',
    images: [OG_IMAGE],
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: [OG_IMAGE.url] },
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