import Link from 'next/link';
import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import MockInterview from '@/components/MockInterview';
import { aiReady, aiUsesLeft } from '@/lib/ai';
import { requireUser } from '@/lib/auth';
import { listInterviews } from '@/lib/interviews';
import { getJob, getResume } from '@/lib/jobs';
import { timeZone } from '@/lib/time';

export const metadata = { title: 'Mock interview' };
export const maxDuration = 60;

export default async function InterviewPage({ params }) {
  const user = await requireUser();
  const { id } = await params;
  const job = await getJob(user.id, id);
  if (!job) notFound();
  const [interviews, resume, left] = await Promise.all([listInterviews(user.id, job.id), getResume(user.id), aiUsesLeft(user)]);
  const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: await timeZone() });
  const problem = !aiReady() ? 'ai' : !resume ? 'resume' : job.description.length < 40 ? 'post' : null;

  return (
    <>
      <Header user={user} />
      <main className="page form-page">
        <p className="back"><Link href={`/jobs/${job.id}`}>Back to {job.company}</Link></p>
        <div className="stack tight">
          <h1>Mock interview</h1>
          <p>{job.title}, {job.company}</p>
        </div>
        <MockInterview
          key={interviews[0]?.id ?? 'none'}
          jobId={job.id}
          problem={problem}
          left={left}
          interviews={interviews.map((i) => ({ ...i, created_at: date.format(new Date(i.created_at)) }))}
        />
      </main>
    </>
  );
}
