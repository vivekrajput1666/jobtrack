import Link from 'next/link';
import { DeleteAccount, DisconnectGmail, PasswordForm } from '@/components/AccountForms';
import Header from '@/components/Header';
import { requireUser } from '@/lib/auth';
import { getGmail, gmailReady } from '@/lib/gmail';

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
        <p>{user.is_guest ? 'You are using the demo.' : `${user.name}, ${user.email}`}</p>
        {gmailReady() && !user.is_guest && (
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
          <p>Download all your jobs as a file that opens in Excel or Google Sheets.</p>
          <a className="button second" href="/api/export" download>Download jobs (CSV)</a>
        </section>
        {user.is_guest ? (
          <p><Link href="/signup">Create a free account</Link> to keep your work.</p>
        ) : (
          <section className="panel"><h2>Change password</h2><PasswordForm /></section>
        )}
        <section className="panel"><h2>Delete account</h2><DeleteAccount /></section>
      </main>
    </>
  );
}
