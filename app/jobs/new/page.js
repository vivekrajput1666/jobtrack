import Header from '@/components/Header';
import NewJob from '@/components/NewJob';
import { aiReady } from '@/lib/ai';
import { requireUser } from '@/lib/auth';

export const metadata = { title: 'Add job' };
export const maxDuration = 60;

export default async function AddJob() {
  const user = await requireUser();
  return (
    <>
      <Header user={user} />
      <main className="page form-page"><h1>Add a job</h1><div className="panel"><NewJob aiReady={aiReady()} /></div></main>
    </>
  );
}
