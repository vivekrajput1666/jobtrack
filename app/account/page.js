import Link from 'next/link';
import { DeleteAccount, PasswordForm } from '@/components/AccountForms';
import Header from '@/components/Header';
import { requireUser } from '@/lib/auth';

export const metadata = { title: 'Account' };

export default async function Account() {
  const user = await requireUser();
  return (
    <>
      <Header user={user} />
      <main className="page form-page">
        <h1>Account</h1>
        <p>{user.is_guest ? 'You are using the demo.' : `${user.name}, ${user.email}`}</p>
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
