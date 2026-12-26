'use client';
import { useState, useTransition } from 'react';

// Runs a server action and keeps its { ok } or { error } answer for the page.
export function useAction(action) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState(null);

  function run(...args) {
    setResult(null);
    startTransition(async () => {
      let answer;
      try {
        answer = await action(...args);
      } catch (err) {
        if (err?.digest?.startsWith?.('NEXT_')) throw err; // a redirect, not a failure
        answer = {
          error: navigator.onLine
            ? 'Something went wrong on our side. Nothing was changed, so try again in a minute.'
            : 'You are offline. Check your connection and try again.',
        };
      }
      startTransition(() => setResult(answer ?? null));
    });
  }

  // Submitting this way keeps what was typed when the answer is an error.
  const onSubmit = (event) => {
    event.preventDefault();
    run(new FormData(event.currentTarget));
  };
  return { run, onSubmit, pending, result, reset: () => setResult(null) };
}

export function Message({ result }) {
  return (
    <p className={result?.error ? 'message bad' : 'message good'} role="status" hidden={!result?.error && !result?.ok}>
      {result?.error || (typeof result?.ok === 'string' ? result.ok : '')}
    </p>
  );
}
