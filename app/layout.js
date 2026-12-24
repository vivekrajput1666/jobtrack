import localFont from 'next/font/local';
import './globals.css';
import { APP_NAME } from '@/lib/config';

// Onest is open source (SIL Open Font License) and served from this site.
const body = localFont({ src: './fonts/onest.woff2', variable: '--body', weight: '100 900' });

export const metadata = {
  title: { default: `${APP_NAME}: know where every application stands`, template: `%s | ${APP_NAME}` },
  description: 'A free job tracker for freshers. See your resume match, missing skills, cover letters and follow-ups in one place.',
};
export const viewport = { themeColor: '#ffffff' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={body.variable}>
      <body>{children}</body>
    </html>
  );
}
