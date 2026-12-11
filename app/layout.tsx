import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Cinzel, Cormorant_Garamond, Great_Vibes } from 'next/font/google';
import './globals.css';

const serif = Cormorant_Garamond({ subsets: ['latin'], weight: ['400', '500', '600'], style: ['normal', 'italic'], variable: '--font-serif', display: 'swap' });
const script = Great_Vibes({ subsets: ['latin'], weight: '400', variable: '--font-script', display: 'swap' });
const caps = Cinzel({ subsets: ['latin'], weight: ['500'], variable: '--font-caps', display: 'swap' });

export const metadata: Metadata = {
  title: 'Prabhsimran & Aarzoo · Wedding invitation',
  description: 'Prabhsimran and Aarzoo are getting married. Celebrate with us in Chandigarh, 29 January to 1 February 2027.',
  openGraph: { title: 'Prabhsimran & Aarzoo', description: 'You are invited · 31 January 2027', images: ['/assets/poster.jpg'] },
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#FBF7F1' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${script.variable} ${caps.variable} locked`}>
      <body>{children}</body>
    </html>
  );
}
