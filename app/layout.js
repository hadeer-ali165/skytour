import { Cairo, Caveat } from 'next/font/google';
import LanguageProvider from '../components/LanguageProvider';
import './globals.css';

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  weight: ['400', '600', '700', '800', '900'],
  variable: '--font-cairo',
  display: 'swap',
});

const caveat = Caveat({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-script',
  display: 'swap',
});

export const metadata = {
  title: 'SkyTour — اكتشف العالم مع سكاي تور',
  description: 'رحلات مميزة .. تجارب لا تُنسى. أشهر الوجهات السياحية وأفضل العروض مع سكاي تور.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} ${caveat.variable}`}>
      <body><LanguageProvider>{children}</LanguageProvider></body>
    </html>
  );
}
