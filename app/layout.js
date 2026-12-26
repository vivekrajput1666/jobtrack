import localFont from 'next/font/local';
import './globals.css';
import Footer from '@/components/Footer';
import { ThemeSync } from '@/components/Theme';
import TimeZone from '@/components/TimeZone';
import { APP_NAME, SITE_URL } from '@/lib/config';

// Onest is open source (SIL Open Font License) and served from this site.
const body = localFont({ src: './fonts/onest.woff2', variable: '--body', weight: '100 900' });

const TITLE = `${APP_NAME}: free AI job application tracker for students and graduates`;
const DESCRIPTION =
  'Track every job application from saved to offer. Check your resume match score, find missing skills, write cover letters and practise interviews. Free for students, freshers and new graduates.';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: `%s | ${APP_NAME}` },
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, siteName: APP_NAME, type: 'website', locale: 'en' },
  twitter: { card: 'summary_large_image' },
};
export const viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#121019' },
  ],
};

// Runs before the first paint, so a dark page never flashes white. Same rule as components/Theme.js.
const THEME_SCRIPT = `(function(){var t;try{t=localStorage.getItem('theme')}catch(e){}document.documentElement.dataset.theme=t||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')})()`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={body.variable} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} /></head>
      <body><ThemeSync /><TimeZone />{children}<Footer /></body>
    </html>
  );
}
