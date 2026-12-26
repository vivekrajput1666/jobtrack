'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { finishInterview, saveAnswers, startInterview } from '@/app/actions';
import { LIMITS } from '@/lib/config';
import { useAction, Message } from './useAction';

const PROBLEMS = {
  ai: 'AI is not switched on yet, so mock interviews are not available.',
  resume: <><Link href="/resume">Add your resume</Link> first. The questions are based on it.</>,
  post: 'Go back to the job and add its description first. The questions are based on it.',
};

function Start({ jobId, problem, left, label }) {
  const { run, pending, result } = useAction(startInterview);
  return (
    <div className="stack tight">
      {problem && <p className="message bad">{PROBLEMS[problem]}</p>}
      <div className="row">
        <button type="button" disabled={pending || problem || left === 0} onClick={() => run(jobId)}>{pending ? 'Preparing, about 20 seconds' : label}</button>
        <Message result={result} />
      </div>
      <p className="hint">{left === 0 ? 'No AI uses left today. Come back tomorrow.' : `A full interview takes 2 AI uses. You have ${left} left today.`}</p>
    </div>
  );
}

function Questions({ interview, left }) {
  const total = interview.questions.length;
  const [answers, setAnswers] = useState(() => interview.questions.map((_, i) => interview.answers[i] ?? ''));
  // Coming back later opens the first question without an answer.
  const [at, setAt] = useState(() => Math.max(0, interview.questions.findIndex((_, i) => !interview.answers[i])));
  const save = useAction(async (next) => {
    const answer = await saveAnswers(interview.id, answers);
    if (answer?.ok) setAt(next);
    return answer?.error ? answer : null;
  });
  const finish = useAction(() => finishInterview(interview.id, answers));
  const busy = save.pending || finish.pending;
  const box = useRef(null);
  const moved = useRef(false);
  useEffect(() => {
    if (moved.current) box.current?.focus();
    moved.current = true;
  }, [at]);
  const empty = answers.filter((a) => !a.trim()).length;

  return (
    <section className="panel stack">
      <p className="hint">Question {at + 1} of {total}</p>
      <label className="field">
        <span className="ask">{interview.questions[at].question}</span>
        <textarea ref={box} rows={9} value={answers[at]} maxLength={LIMITS.answer} disabled={finish.pending}
          onChange={(e) => setAnswers(answers.map((a, i) => (i === at ? e.target.value : a)))}
          placeholder="Answer as you would say it out loud" />
        <small>Answers are saved each time you press Next or Back.</small>
      </label>
      <Message result={finish.result ?? save.result} />
      <div className="row">
        {at < total - 1 && <button type="button" disabled={busy} onClick={() => save.run(at + 1)}>{save.pending ? 'Saving' : 'Next question'}</button>}
        {at === total - 1 && (
          <button type="button" disabled={busy || empty === total || left === 0} onClick={() => finish.run()}>{finish.pending ? 'Scoring, about 20 seconds' : 'Finish and get my score'}</button>
        )}
        {at > 0 && <button type="button" className="second" disabled={busy} onClick={() => save.run(at - 1)}>Back</button>}
      </div>
      {at === total - 1 && empty > 0 && <p className="hint">{empty} {empty === 1 ? 'question has' : 'questions have'} no answer yet and will score 0.</p>}
      {at === total - 1 && left === 0 && <p className="hint">No AI uses left today. Press Back to save your answers, and come back tomorrow for the score.</p>}
    </section>
  );
}

function Result({ interview }) {
  const { result, questions, answers } = interview;
  return (
    <div className="match">
      <div className="score">
        <div className="ring" style={{ '--score': result.score }}><b>{result.score}%</b></div>
        <p>{result.summary}</p>
      </div>
      {result.weak.length > 0 && (
        <>
          <h3>Weak areas to work on</h3>
          <dl>{result.weak.map((w, i) => <div key={i}><dt>{w.topic}</dt><dd>{w.practise}</dd></div>)}</dl>
        </>
      )}
      <h3>Question by question</h3>
      <div className="questions">
        {questions.map((q, i) => (
          <details key={i}>
            <summary>{q.question} <b>{result.answers[i].score}/10</b></summary>
            <p><b>You said:</b> {answers[i]?.trim() || 'No answer.'}</p>
            {result.answers[i].feedback && <p>{result.answers[i].feedback}</p>}
            {result.answers[i].better && <p><b>A stronger answer:</b> {result.answers[i].better}</p>}
          </details>
        ))}
      </div>
    </div>
  );
}

export default function MockInterview({ jobId, interviews, problem, left }) {
  const open = interviews.find((i) => !i.result);
  const done = interviews.filter((i) => i.result);
  const start = { jobId, problem, left };
  if (open) {
    return (
      <>
        <Questions interview={open} left={left} />
        <Past list={done} />
      </>
    );
  }
  if (!done.length) {
    return (
      <section className="panel stack">
        <p>Get 5 questions based on this job and your resume. Type your answers, then see a score, your weak areas and a stronger way to answer each question.</p>
        <Start {...start} label="Start the interview" />
      </section>
    );
  }
  return (
    <>
      <section className="panel stack">
        <Result interview={done[0]} />
        <p className="hint">The AI scores what you typed, not how you speak. Use it for practice, not as a prediction.</p>
        <Start {...start} label="Try again with new questions" />
      </section>
      <Past list={done.slice(1)} />
    </>
  );
}

function Past({ list }) {
  if (!list.length) return null;
  return (
    <section className="panel">
      <h2>Earlier interviews</h2>
      <div className="questions">
        {list.map((i) => (
          <details key={i.id}><summary>{i.created_at}, {i.result.score}%</summary><Result interview={i} /></details>
        ))}
      </div>
    </section>
  );
}
