import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'Prabhsimran & Aarzoo · Wedding invitation',
  description: 'Prabhsimran and Aarzoo are getting married. Celebrate with us in Chandigarh, 29 January to 1 February 2027.',
  openGraph: { title: 'Prabhsimran & Aarzoo', description: 'You are invited · 31 January 2027', images: ['/assets/poster.jpg'] },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#FBF7F1' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="locked">
      <head><link rel="preload" href="/fonts/great-vibes.woff" as="font" type="font/woff" crossOrigin="anonymous" /></head>
      <body>{children}</body>
    </html>
  );
}
