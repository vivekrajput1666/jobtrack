'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Footer() {
  const path = usePathname();
  return (
    <footer className="footer">
      {/* Says which part of the site it is about, without the id of a job. */}
      <Link className="button second" href={`/feedback?from=/${path.split('/')[1]}`}>Send feedback</Link>
      <Link href="/privacy">Privacy</Link>
      <Link href="/terms">Terms</Link>
    </footer>
  );
}
