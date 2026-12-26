'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { addJob, closeJob, moveJob, readEmail } from '@/app/actions';
import { LIMITS, STOPS } from '@/lib/config';
import { useAction, Message } from './useAction';

const STAGES = [...STOPS, { id: 'closed', label: 'Closed (rejected)' }];

// Two steps: the AI suggests, then the person checks it. Nothing is saved before they press Save.
export default function EmailAdd() {
  const [email, setEmail] = useState('');
  const read = useAction(readEmail);
  const found = read.result?.found;
  if (found) return <Review key={JSON.stringify(found)} found={found} matches={read.result.matches} onBack={read.reset} />;
  return (
    <div className="stack">
      <label className="field">
        <span>Email text</span>
        <textarea rows={10} value={email} onChange={(e) => setEmail(e.target.value)} maxLength={LIMITS.description} placeholder="Copy the email about your application and paste it here, with the subject if you can" />
        <small>The text goes to Google Gemini to find the company, role and stage. Email addresses and phone numbers are taken out first, and the email itself is not saved.</small>
      </label>
      <Message result={read.result} />
      <div className="row">
        <button type="button" disabled={read.pending || email.trim().length < 40} onClick={() => read.run(email)}>{read.pending ? 'Reading the email' : 'Read this email'}</button>
      </div>
    </div>
  );
}

function Review({ found, matches, onBack }) {
  const router = useRouter();
  const [target, setTarget] = useState(matches[0]?.id ?? 'new');
  const save = useAction(async (form) => {
    if (target === 'new') return addJob(form);
    const stage = form.get('status');
    const answer = stage === 'closed' ? await closeJob(target, true) : await moveJob(target, stage);
    if (answer?.ok) router.push(`/jobs/${target}`);
    return answer?.error ? answer : null;
  });
  return (
    <form onSubmit={save.onSubmit} className="stack">
      <p><b>Check this before saving.</b> The AI can get it wrong.</p>
      {matches.length > 0 && (
        <label className="field">
          <span>What should change?</span>
          <select value={target} onChange={(e) => setTarget(e.target.value)}>
            {matches.map((m) => (
              <option key={m.id} value={m.id}>Update {m.company}, {m.title} (now {m.closed ? 'Closed' : STOPS.find((s) => s.id === m.status).label})</option>
            ))}
            <option value="new">Add it as a new job</option>
          </select>
        </label>
      )}
      {target === 'new' && (
        <div className="pair">
          <label className="field"><span>Company</span><input name="company" defaultValue={found.company} required maxLength={120} autoComplete="off" /></label>
          <label className="field"><span>Job title</span><input name="title" defaultValue={found.title} required maxLength={120} autoComplete="off" /></label>
        </div>
      )}
      <label className="field narrow">
        <span>Stage</span>
        <select name="status" defaultValue={found.stage}>
          {STAGES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
      </label>
      <Message result={save.result} />
      <div className="row">
        <button disabled={save.pending}>{save.pending ? 'Saving' : target === 'new' ? 'Save job' : 'Save change'}</button>
        <button type="button" className="second" onClick={onBack}>Use another email</button>
      </div>
    </form>
  );
}
