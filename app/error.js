'use client';

export default function ErrorPage({ reset }) {
  return (
    <main className="door"><h1>This page did not load</h1><p>The server had a problem. Your saved jobs are safe.</p><button onClick={() => reset()}>Try again</button></main>
  );
}
