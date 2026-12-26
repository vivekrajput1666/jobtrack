import Link from 'next/link';
import Header from '@/components/Header';
import InboxCheck from '@/components/InboxCheck';
import JobList from '@/components/JobList';
import { requireUser } from '@/lib/auth';
import { getGmail, gmailReady } from '@/lib/gmail';
import { getResume, listJobs } from '@/lib/jobs';
import { today } from '@/lib/time';
import { track } from '@/lib/track';

export const metadata = { title: 'Jobs' };
export const maxDuration = 60; // checking the inbox waits for Gmail and the AI

export default async function Jobs() {
  const user = await requireUser();
  const [jobs, resume, gmail] = await Promise.all([listJobs(user.id), getResume(user.id), getGmail(user.id)]);
  track(user.id, 'visit');
  return (
    <>
      <Header user={user} />
      <main className="page">
        <div className="title"><h1>Your jobs</h1><Link className="button" href="/jobs/new">Add job</Link></div>
        {gmailReady(user) && !user.is_guest && (
          <InboxCheck address={gmail?.address} checkedAt={gmail?.checked_at ? new Date(gmail.checked_at).getTime() : null} />
        )}
        {!jobs.some((j) => j.score !== null) && (
          <ol className="steps" aria-label="Getting started">
            <li className={resume ? 'done' : ''}>
              <h2>Add your resume</h2>
              <p>{resume ? 'Done. You can change it any time.' : 'Upload a PDF or paste the text.'}</p>
              {!resume && <Link href="/resume">Add resume</Link>}
            </li>
            <li className={jobs.length ? 'done' : ''}>
              <h2>Add a job</h2>
              <p>{jobs.length ? 'Done. Add every job you apply to.' : 'Paste a job post you like.'}</p>
              {!jobs.length && <Link href="/jobs/new">Add job</Link>}
            </li>
            <li>
              <h2>Check your match</h2>
              <p>Open the job and press Check my match to see what your resume is missing.</p>
            </li>
          </ol>
        )}
        {jobs.length ? (
          <JobList jobs={jobs} today={await today()} />
        ) : (
          <p className="nothing">Your jobs will appear here.</p>
        )}
      </main>
    </>
  );
}
