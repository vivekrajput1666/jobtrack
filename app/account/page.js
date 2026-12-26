import Link from 'next/link';
import { DeleteAccount, DisconnectGmail, PasswordForm, ProfileForm, ResendVerify } from '@/components/AccountForms';
import Header from '@/components/Header';
import { requireUser } from '@/lib/auth';
import { getGmail, gmailReady } from '@/lib/gmail';
import { mailReady } from '@/lib/mail';

export const metadata = { title: 'Account' };

const PROBLEMS = {
  denied: 'Gmail was not connected, because access was not allowed on the Google page.',
  failed: 'Gmail was not connected. Try again, and tick the Gmail permission on the Google page.',
};

export default async function Account({ searchParams }) {
  const user = await requireUser();
  const gmail = await getGmail(user.id);
  const problem = PROBLEMS[(await searchParams).gmail];
  return (
    <>
      <Header user={user} />
      <main className="page form-page">
        <h1>Account</h1>
        {user.is_guest ? <p>You are using the demo.</p> : (
          <>
            {mailReady() && !user.verified && (
              <section className="panel">
                <h2>Confirm your email</h2>
                <p>We sent a link to {user.email}. Confirm it so you can reset your password if you forget it.</p>
                <ResendVerify />
              </section>
            )}
            <section className="panel"><h2>Your details</h2><ProfileForm name={user.name} email={user.email} /></section>
          </>
        )}
        {!gmailReady(user) && gmail && (
          <section className="panel" id="gmail">
            <h2>Gmail</h2>
            <p>Gmail is switched off for now, so your inbox is not being read. You can remove the saved connection to {gmail.address}.</p>
            <DisconnectGmail />
          </section>
        )}
        {gmailReady(user) && !user.is_guest && (
          <section className="panel" id="gmail">
            <h2>Gmail</h2>
            {gmail ? (
              <>
                <p>Connected to {gmail.address}. New job emails update your list when you open the Jobs page.</p>
                <DisconnectGmail />
              </>
            ) : (
              <>
                <p>Connect Gmail and the AI will find emails about your applications, then add or move each job to Applied, Interview, Offer or Closed.</p>
                <p className="hint">
                  Access is read-only: this site cannot send or delete email. It opens emails that contain job words, such as
                  &quot;application&quot; or &quot;interview&quot;, and sends their text to Google Gemini to sort them. On Gemini&apos;s free plan,
                  Google may use that text to improve its products. Emails are not saved here, only the subject line of each update.
                </p>
                {problem && <p className="message bad" role="alert">{problem}</p>}
                {/* A plain link, because this leaves the site for Google. */}
                <a className="button" href="/api/google/start">Connect Gmail</a>
              </>
            )}
          </section>
        )}
        <section className="panel">
          <h2>Your data</h2>
          <p>Download your jobs for Excel or Google Sheets, or everything we store about you in one file.</p>
          <div className="row">
            <a className="button second" href="/api/export" download>Jobs (CSV)</a>
            <a className="button second" href="/api/export?all=1" download>Everything (JSON)</a>
          </div>
        </section>
        {user.is_guest ? (
          <p><Link href="/signup">Create a free account</Link> to keep your work.</p>
        ) : (
          <section className="panel"><h2>Change password</h2><PasswordForm /></section>
        )}
        <section className="panel"><h2>{user.is_guest ? 'Delete demo' : 'Delete account'}</h2><DeleteAccount isGuest={user.is_guest} /></section>
      </main>
    </>
  );
}
