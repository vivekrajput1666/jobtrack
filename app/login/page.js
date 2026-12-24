import Link from 'next/link';
import { redirect } from 'next/navigation';
import { LogInForm } from '@/components/AccountForms';
import { Logo } from '@/components/Header';
import { getUser } from '@/lib/auth';

export const metadata = { title: 'Log in', robots: { index: false } };

export default async function LogIn() {
  const user = await getUser();
  if (user && !user.is_guest) redirect('/jobs');
  return (
    <main className="door">
      <Logo />
      <h1>Log in</h1>
      <div className="panel"><LogInForm /></div>
      <p>New here? <Link href="/signup">Create a free account</Link></p>
    </main>
  );
}
