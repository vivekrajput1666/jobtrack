'use client';
import { useOptimistic, useState, useTransition } from 'react';
import { moveJob } from '@/app/actions';
import { STOPS } from '@/lib/config';

// The line each application travels: Saved, Applied, Interview, Offer.
export function Route({ status, closed, onMove, label }) {
  const at = STOPS.findIndex((s) => s.id === status);
  return (
    <ol className={`route${closed ? ' closed' : ''}`} data-stage={closed ? 'closed' : status} aria-label={label}>
      {STOPS.map((stop, i) => {
        const state = i < at ? 'passed' : i === at ? 'here' : 'ahead';
        const inside = (
          <>
            <span className="dot" />
            <span className="stop">{stop.label}</span>
          </>
        );
        return (
          <li key={stop.id} className={state} aria-current={i === at ? 'step' : undefined}>
            {onMove ? (
              <button type="button" onClick={() => onMove(stop.id)} title={`Move to ${stop.label}`}>
                {inside}
              </button>
            ) : (
              <span className="still">{inside}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export default function RouteLine({ job }) {
  const [shown, setShown] = useOptimistic(job);
  const [, startTransition] = useTransition();
  const [error, setError] = useState('');

  function move(status) {
    setError('');
    startTransition(async () => {
      setShown({ ...job, status, closed: false });
      try {
        const answer = await moveJob(job.id, status);
        if (answer?.error) setError(answer.error);
      } catch {
        setError('Not saved. Check your connection and try again.');
      }
    });
  }

  return (
    <div className="route-wrap">
      <Route status={shown.status} closed={shown.closed} onMove={move} label={`Progress at ${job.company}`} />
      {error && <p className="message bad" role="alert">{error}</p>}
    </div>
  );
}
