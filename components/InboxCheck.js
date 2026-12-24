'use client';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { checkEmail } from '@/app/actions';
import { useAction, Message } from './useAction';

const EVERY_MS = 15 * 60 * 1000;

export default function InboxCheck({ address, checkedAt }) {
  const { run, pending, result } = useAction(checkEmail);
  const started = useRef(false);

  // Checks by itself when the page opens, at most once every 15 minutes.
  useEffect(() => {
    if (!address || started.current) return;
    started.current = true;
    if (!checkedAt || Date.now() - checkedAt > EVERY_MS) run();
  }, [address, checkedAt, run]);

  if (!address) {
    return (
      <section className="inbox">
        {result?.error ? (
          <Message result={result} />
        ) : (
          <p><b>Let the AI update this list.</b> Connect Gmail and it finds emails about your applications.</p>
        )}
        <Link className="button second" href="/account#gmail">Connect Gmail</Link>
      </section>
    );
  }
  const changes = result?.changes;
  return (
    <section className="inbox" aria-live="polite">
      <div>
        <p>{pending ? 'Looking for job emails. This can take a minute.' : changes?.length ? <b>Updated from your email</b> : changes ? 'No new updates in your email.' : `Gmail connected: ${address}`}</p>
        {changes?.length > 0 && <ul>{changes.map((c, i) => <li key={i}>{c}</li>)}</ul>}
        {changes?.length > 0 && <p className="hint">Wrong stage? Click the right step on the line. Open a job to see which email moved it.</p>}
        {result?.more && <p className="hint">There are more emails to read. Press the button again.</p>}
        <Message result={result?.error ? result : null} />
      </div>
      <button type="button" className="second" disabled={pending} onClick={() => run()}>{pending ? 'Checking' : result?.more ? 'Check more' : 'Check now'}</button>
    </section>
  );
}
