import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="footer">
      <Link href="/privacy">Privacy</Link>
      <Link href="/terms">Terms</Link>
    </footer>
  );
}
