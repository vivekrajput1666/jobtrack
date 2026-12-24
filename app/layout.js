import localFont from 'next/font/local';
import './globals.css';
import { APP_NAME, SITE_URL } from '@/lib/config';

// Onest is open source (SIL Open Font License) and served from this site.
const body = localFont({ src: './fonts/onest.woff2', variable: '--body', weight: '100 900' });

const TITLE = `${APP_NAME}: free AI job application tracker for freshers`;
const DESCRIPTION =
  'Track every job application from saved to offer. Check your resume match score, find missing skills, write cover letters and remember follow-ups. Free for freshers.';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: `%s | ${APP_NAME}` },
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION, siteName: APP_NAME, type: 'website', locale: 'en_IN' },
  twitter: { card: 'summary_large_image' },
};
export const viewport = { themeColor: '#ffffff' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={body.variable}>
      <body>{children}</body>
    </html>
  );
}
