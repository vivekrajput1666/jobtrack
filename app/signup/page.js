import Link from 'next/link';
import { redirect } from 'next/navigation';
import { SignUpForm } from '@/components/AccountForms';
import { Logo } from '@/components/Header';
import { ThemeToggle } from '@/components/Theme';
import { getUser } from '@/lib/auth';

export const metadata = { title: 'Create account', alternates: { canonical: '/signup' } };

export default async function SignUp() {
  const user = await getUser();
  if (user && !user.is_guest) redirect('/jobs');
  return (
    <main className="door">
      <div className="title"><Logo /><ThemeToggle /></div>
      <h1>Create your account</h1>
      {user && <p>Jobs you added in the demo come with you. The made-up ones are removed.</p>}
      <div className="panel"><SignUpForm /></div>
      <p>Have an account? <Link href="/login">Log in</Link></p>
      <p className="hint">See what we store on the <Link href="/privacy">privacy page</Link>.</p>
    </main>
  );
}
