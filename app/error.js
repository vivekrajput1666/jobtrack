'use client';
import Link from 'next/link';

export default function ErrorPage({ retry }) {
  return (
    <main className="door">
      <h1>This page did not load</h1>
      <p>The server had a problem. Your saved jobs are safe.</p>
      <div className="row">
        <button onClick={() => retry()}>Try again</button>
        <Link className="button second" href="/jobs">Go to your jobs</Link>
      </div>
    </main>
  );
}
