'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  ['/jobs', 'Jobs'],
  ['/resume', 'Resume'],
  ['/account', 'Account'],
];

export default function NavLinks({ admin }) {
  const path = usePathname();
  return (
    <nav aria-label="Main">
      {(admin ? [...LINKS, ['/admin', 'Admin']] : LINKS).map(([href, label]) => (
        <Link key={href} href={href} aria-current={path.startsWith(href) ? 'page' : undefined}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
