'use client';
import { useState } from 'react';
import { addJob, fillFromPost } from '@/app/actions';
import { LIMITS, STOPS } from '@/lib/config';
import JobFields from './JobFields';
import { useAction, Message } from './useAction';

export default function NewJob({ aiReady }) {
  const [post, setPost] = useState('');
  const fill = useAction(fillFromPost);
  const add = useAction(addJob);
  const found = fill.result?.job;

  return (
    <form onSubmit={add.onSubmit} className="stack">
      <label className="field">
        <span>Job post</span>
        <textarea name="description" rows={9} value={post} onChange={(e) => setPost(e.target.value)} maxLength={LIMITS.description} placeholder="Paste the full text from LinkedIn, Naukri or the company site" />
        <small>The AI needs this text to score your resume and write a cover letter.</small>
      </label>
      {aiReady && (
        <div className="row">
          <button type="button" className="second" disabled={fill.pending || post.trim().length < 40} onClick={() => fill.run(post)}>
            {fill.pending ? 'Reading the post' : 'Fill in the details for me'}
          </button>
          <Message result={found ? { ok: 'Filled in. Check the details below.' } : fill.result} />
        </div>
      )}
      {/* A new key resets the fields to what the AI found. */}
      <JobFields key={found ? JSON.stringify(found) : 'empty'} job={found ?? undefined} />
      <label className="field narrow">
        <span>Where is it now?</span>
        <select name="status" defaultValue="saved">
          {STOPS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
      </label>
      <Message result={add.result} />
      <div className="row"><button disabled={add.pending}>{add.pending ? 'Adding' : 'Add job'}</button></div>
    </form>
  );
}
