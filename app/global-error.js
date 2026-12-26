'use client';
import './globals.css';

// Replaces the whole page when even the layout fails, so it needs its own html and body.
export default function GlobalError({ retry }) {
  return (
    <html lang="en">
      <body>
        <title>Something went wrong</title>
        <main className="door"><h1>Something went wrong</h1><p>Your saved jobs are safe. Try again in a moment.</p><button onClick={() => retry()}>Try again</button></main>
      </body>
    </html>
  );
}
