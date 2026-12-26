import Link from 'next/link';
import { notFound } from 'next/navigation';
import AiPanel from '@/components/AiPanel';
import Avatar from '@/components/Avatar';
import Header from '@/components/Header';
import { JobEditor, JobEnd } from '@/components/JobEditor';
import RouteLine from '@/components/RouteLine';
import { aiReady, aiUsesLeft } from '@/lib/ai';
import { requireUser } from '@/lib/auth';
import { STOPS } from '@/lib/config';
import { getEvents, getJob, getResume } from '@/lib/jobs';
import { timeZone } from '@/lib/time';

export const metadata = { title: 'Job' };
export const maxDuration = 60; // AI answers can take a while

const eventName = (kind) => STOPS.find((s) => s.id === kind)?.label ?? kind[0].toUpperCase() + kind.slice(1);

export default async function JobPage({ params }) {
  const user = await requireUser();
  const { id } = await params;
  const job = await getJob(user.id, id);
  if (!job) notFound();
  const [events, resume, left] = await Promise.all([getEvents(job.id), getResume(user.id), aiUsesLeft(user)]);

  const eventDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: await timeZone() });
  // Results made before the resume or job post last changed may no longer be right.
  const changed = Math.max(...[job.post_changed_at, resume?.updated_at].map((d) => (d ? new Date(d).getTime() : 0)));
  const old = (result, at) => Boolean(result && at && new Date(at).getTime() < changed);
  const stale = {
    match: old(job.match, job.match_at),
    letter: old(job.cover_letter, job.letter_at),
    questions: old(job.questions, job.questions_at),
  };

  return (
    <>
      <Header user={user} />
      <main className="page">
        <p className="back"><Link href="/jobs">All jobs</Link></p>
        <div className="panel job-top">
          <div className="job-head">
            <Avatar name={job.company} large />
            <div>
              <h1>{job.company}</h1>
              <p>{[job.title, job.location].filter(Boolean).join(', ')}</p>
              {job.url && <p><a href={job.url} target="_blank" rel="noopener noreferrer">Open the job post</a></p>}
            </div>
          </div>
          <RouteLine job={job} />
          <JobEnd job={job} />
        </div>
        <AiPanel job={job} aiReady={aiReady()} hasResume={Boolean(resume)} left={left} stale={stale} />
        <div className="columns">
          <section className="panel"><h2>Details</h2><JobEditor job={job} /></section>
          <section className="panel">
            <h2>History</h2>
            <ol className="history">
              {events.map((e) => (
                <li key={e.id}><b>{eventName(e.kind)}</b>{e.detail && <span>From email: {e.detail}</span>}<time>{eventDate.format(new Date(e.created_at))}</time></li>
              ))}
            </ol>
          </section>
        </div>
      </main>
    </>
  );
}
