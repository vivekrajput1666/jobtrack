'use client';
import Link from 'next/link';
import { useState } from 'react';
import { followedUp } from '@/app/actions';
import { STOPS, showDate } from '@/lib/config';
import Avatar from './Avatar';
import RouteLine from './RouteLine';
import { useAction, Message } from './useAction';

const FILTERS = [{ id: 'all', label: 'All jobs' }, ...STOPS, { id: 'closed', label: 'Closed' }];
const inFilter = (job, id) =>
  id === 'all' ? true : id === 'closed' ? job.closed : !job.closed && job.status === id;

function Due({ job, today }) {
  const { run, pending, result } = useAction(followedUp);
  return (
    <li>
      <Avatar name={job.company} />
      <div>
        <Link href={`/jobs/${job.id}`}>{job.company}</Link>
        <span>{job.follow_up_on === today ? 'Due today' : `Due since ${showDate(job.follow_up_on)}`}</span>
      </div>
      <button className="small" disabled={pending} onClick={() => run(job.id)} aria-label={`Mark ${job.company} as followed up`}>
        {pending ? 'Saving' : 'Followed up'}
      </button>
      <Message result={result} />
    </li>
  );
}

export default function JobList({ jobs, today }) {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const due = jobs.filter((j) => !j.closed && j.status !== 'offer' && j.follow_up_on && j.follow_up_on <= today);
  const words = search.toLowerCase().trim();
  const shown = jobs.filter(
    (j) => inFilter(j, filter) && `${j.company} ${j.title} ${j.location}`.toLowerCase().includes(words),
  );

  return (
    <>
      {due.length > 0 && (
        <section className="due" aria-labelledby="due-title">
          <h2 id="due-title">Follow up now</h2>
          <ul>{due.map((job) => <Due key={job.id} job={job} today={today} />)}</ul>
        </section>
      )}

      <div className="tools">
        <div className="filters" role="group" aria-label="Filter jobs">
          {FILTERS.map((f) => (
            <button key={f.id} type="button" data-stage={f.id} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
              {f.id !== 'all' && <i aria-hidden="true" />}
              {f.label} <b>{jobs.filter((j) => inFilter(j, f.id)).length}</b>
            </button>
          ))}
        </div>
        <input type="search" aria-label="Search jobs" placeholder="Search company or role" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {shown.length === 0 ? (
        <p className="nothing">No jobs match. Change the filter or the search.</p>
      ) : (
        <>
          <p className="hint">Click a step on the line to move a job. Click the company name to open it.</p>
          <ul className="jobs">
            {shown.map((job) => (
              <li key={job.id} className={job.closed ? 'is-closed' : ''}>
                <Avatar name={job.company} />
                <div className="who">
                  <Link href={`/jobs/${job.id}`}>{job.company}</Link>
                  <span>{job.title}</span>
                  <small>{[job.location, job.salary].filter(Boolean).join(', ')}</small>
                </div>
                <RouteLine job={job} />
                <div className="facts">
                  {job.closed && <span>Closed</span>}
                  {job.score !== null && <span className="pill"><b>{job.score}%</b> match</span>}
                  {job.applied_on && job.status !== 'saved' && <span>Applied {showDate(job.applied_on)}</span>}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
