import Link from 'next/link';
import { APP_NAME } from '@/lib/config';
import { logOut } from '@/app/actions';
import { isAdmin } from '@/lib/admin';
import NavLinks from './NavLinks';
import { ThemeToggle } from './Theme';

export function Logo({ href = '/' }) {
  return (
    <Link href={href} className="logo">
      <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#4a35d9" />
        <path d="M8 21 14 15l4 4 7-9" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="25" cy="10" r="3.4" fill="#ffb27a" />
      </svg>
      {APP_NAME}
    </Link>
  );
}

export default function Header({ user }) {
  return (
    <>
      <header className="header">
        <Logo href="/jobs" />
        <NavLinks admin={isAdmin(user)} />
        <ThemeToggle />
        <form action={logOut}>
          <button className="link">{user.is_guest ? 'Leave demo' : 'Log out'}</button>
        </form>
      </header>
      {user.is_guest && (
        <p className="demo-note">
          This is a demo with made-up jobs. <Link href="/signup">Create a free account</Link> to track your own.
        </p>
      )}
    </>
  );
}
