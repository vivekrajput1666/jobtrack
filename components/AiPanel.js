'use client';
import Link from 'next/link';
import { useState } from 'react';
import { runAi, saveLetter } from '@/app/actions';
import { LIMITS } from '@/lib/config';
import { useAction, Message } from './useAction';

function RunButton({ jobId, task, label, again, done, blocked }) {
  const { run, pending, result } = useAction(runAi);
  return (
    <div className="row">
      <button type="button" className={done ? 'second' : ''} disabled={pending || blocked} onClick={() => run(jobId, task)}>
        {pending ? 'Working, about 20 seconds' : done ? again : label}
      </button>
      <Message result={result} />
    </div>
  );
}

function Match({ match }) {
  return (
    <div className="match">
      <div className="score">
        <div className="ring" style={{ '--score': match.score }}><b>{match.score}%</b></div>
        <p>{match.summary}</p>
      </div>
      {match.missing.length > 0 && (
        <>
          <h3>Missing from your resume</h3>
          <dl>
            {match.missing.map((m) => (
              <div key={m.skill}><dt>{m.skill}</dt><dd>{m.fix}</dd></div>
            ))}
          </dl>
        </>
      )}
      {match.matched.length > 0 && (
        <>
          <h3>Already there</h3>
          <ul className="chips">{match.matched.map((s) => <li key={s}>{s}</li>)}</ul>
        </>
      )}
      {match.edits.length > 0 && (
        <>
          <h3>Changes to make in your resume</h3>
          <ul className="edits">{match.edits.map((e) => <li key={e}>{e}</li>)}</ul>
        </>
      )}
    </div>
  );
}

const Stale = ({ show }) =>
  show ? <p className="message warn">Your resume or the job description changed after this was made. Run it again to update it.</p> : null;

function Letter({ job }) {
  const [text, setText] = useState(job.cover_letter);
  // A newly written letter replaces the text. Saving your own edits does not.
  const [seen, setSeen] = useState(job.cover_letter);
  const [sent, setSent] = useState(null);
  if (job.cover_letter !== seen) {
    setSeen(job.cover_letter);
    if (job.cover_letter !== sent) setText(job.cover_letter);
  }
  const [copied, setCopied] = useState('');
  const { run, pending, result } = useAction(saveLetter);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied('Copied');
      setTimeout(() => setCopied(''), 2000);
    } catch {
      setCopied('Select the text to copy it');
    }
  }
  return (
    <div className="stack tight">
      <textarea aria-label="Cover letter" rows={14} value={text} maxLength={LIMITS.coverLetter} onChange={(e) => setText(e.target.value)} />
      <div className="row">
        <button type="button" onClick={copy}>{copied || 'Copy letter'}</button>
        <button type="button" className="second" disabled={pending || text === job.cover_letter} onClick={() => { setSent(text); run(job.id, text); }}>
          {pending ? 'Saving' : 'Save my edits'}
        </button>
        <Message result={text === job.cover_letter ? result : result?.error ? result : null} />
      </div>
      <p className="hint">Read it before sending. Remove anything that is not true about you.</p>
    </div>
  );
}

const TABS = [
  ['match', 'Resume match'],
  ['letter', 'Cover letter'],
  ['questions', 'Interview questions'],
  ['mock', 'Mock interview'],
];

export default function AiPanel({ job, aiReady, hasResume, left, stale }) {
  const [tab, setTab] = useState('match');
  const noPost = job.description.length < 40;
  const blocked = !aiReady || !hasResume || noPost || left === 0;

  return (
    <section className="ai" aria-label="AI help">
      <div className="tabs" role="group" aria-label="AI tools">
        {TABS.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>
      <div className="ai-body">
        {!aiReady && <p className="message bad">AI is not switched on yet. The person running this site needs to add a Gemini API key.</p>}
        {aiReady && !hasResume && <p className="message bad"><Link href="/resume">Add your resume</Link> to use these tools.</p>}
        {aiReady && hasResume && noPost && <p className="message bad">Add the job description further down, then save.</p>}

        {/* Every tab stays on the page, so switching never loses an edit. */}
        <div className="stack" hidden={tab !== 'match'}>
          <Stale show={stale.match} />
            {job.match ? <Match match={job.match} /> : <p>See how well your resume fits this job and which skills are missing.</p>}
            <RunButton key="m" jobId={job.id} task="match" label="Check my match" again="Check again" done={Boolean(job.match)} blocked={blocked} />
        </div>
        <div className="stack" hidden={tab !== 'letter'}>
          <Stale show={stale.letter} />
            {job.cover_letter ? <Letter job={job} /> : <p>Get a letter written from your resume for this job. You can edit it here.</p>}
            <RunButton key="l" jobId={job.id} task="letter" label="Write a cover letter" again="Write a new one (replaces this)" done={Boolean(job.cover_letter)} blocked={blocked} />
        </div>
        <div className="stack" hidden={tab !== 'questions'}>
          <Stale show={stale.questions} />
            {job.questions ? (
              <div className="questions">
                {job.questions.map((q) => (
                  <details key={q.question}><summary>{q.question}</summary><p>{q.hint}</p></details>
                ))}
              </div>
            ) : (
              <p>Practise the questions this company is likely to ask you.</p>
            )}
            <RunButton key="q" jobId={job.id} task="questions" label="Get interview questions" again="Get new questions" done={Boolean(job.questions)} blocked={blocked} />
        </div>
        <div className="stack" hidden={tab !== 'mock'}>
          <p>Answer 5 questions for this job in writing. You get a score, your weak areas and a stronger way to say it.</p>
          <div className="row"><Link className="button" href={`/jobs/${job.id}/interview`}>Open the mock interview</Link></div>
        </div>
        {aiReady && <p className="hint">{left === 0 ? 'No AI uses left today.' : `${left} AI ${left === 1 ? 'use' : 'uses'} left today.`} AI can be wrong, so check what it says.</p>}
      </div>
    </section>
  );
}
