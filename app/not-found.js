import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="door"><h1>Nothing at this stop</h1><p>The page was moved or deleted. <Link href="/jobs">Go to your jobs</Link></p></main>
  );
}
