import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { Bricolage_Grotesque } from 'next/font/google';
import SmoothScroll from '@/components/SmoothScroll';
import Cursor from '@/components/Cursor';
import ScrollBar from '@/components/ScrollBar';
import ScrollTop from '@/components/ScrollTop';
import BookModal from '@/components/BookModal';
import { brand } from '@/content';
import './globals.css';
import './extra.css';
import './v3.css';
import './v4.css';

// one font for the whole site: ZT Nature Medium
const sans = localFont({ src: './fonts/zt-nature-medium.ttf', weight: '500', style: 'normal', variable: '--font-sans', display: 'swap' });

const display = Bricolage_Grotesque({ subsets: ['latin'], weight: '800', variable: '--font-display', display: 'swap' });

export const metadata: Metadata = {
  title: `${brand.name} - Video Editing Studio`,
  description: 'Short-form, long-form, ads, AI avatars and automation.',
  ...(brand.favicon ? { icons: { icon: brand.favicon } } : {}),
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "try{var t=localStorage.getItem('theme');if(t==='dark')document.documentElement.dataset.theme='dark'}catch(e){}" }} />
      </head>
      <body>
        <SmoothScroll />
        <ScrollBar />
        <Cursor />
        <ScrollTop />
        <BookModal />
        {children}
      </body>
    </html>
  );
}

