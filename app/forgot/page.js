import Link from 'next/link';
import { ForgotForm } from '@/components/AccountForms';
import Door from '@/components/Door';
import { mailReady } from '@/lib/mail';

export const metadata = { title: 'Forgot password', robots: { index: false } };
export const dynamic = 'force-dynamic'; // reads the settings when the page opens, not when the site is built

export default function Forgot() {
  return (
    <Door title="Forgot your password?">
      {mailReady() ? (
        <>
          <p>Enter your email and we will send a link to choose a new one.</p>
          <div className="panel"><ForgotForm /></div>
        </>
      ) : (
        <p>Password reset by email is not switched on yet.</p>
      )}
      <p><Link href="/login">Back to log in</Link></p>
    </Door>
  );
}
