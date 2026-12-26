import Link from 'next/link';
import { redirect } from 'next/navigation';
import { LogInForm } from '@/components/AccountForms';
import { Logo } from '@/components/Header';
import { ThemeToggle } from '@/components/Theme';
import { getUser } from '@/lib/auth';
import { mailReady } from '@/lib/mail';

export const metadata = { title: 'Log in', robots: { index: false } };

export default async function LogIn() {
  const user = await getUser();
  if (user && !user.is_guest) redirect('/jobs');
  return (
    <main className="door">
      <div className="title"><Logo /><ThemeToggle /></div>
      <h1>Log in</h1>
      {user && <p>Jobs you added in the demo come with you. The made-up ones are removed.</p>}
      <div className="panel"><LogInForm /></div>
      {mailReady() && <p><Link href="/forgot">Forgot your password?</Link></p>}
      <p>New here? <Link href="/signup">Create a free account</Link></p>
    </main>
  );
}
