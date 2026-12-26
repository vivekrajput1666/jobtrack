import AddJob from '@/components/AddJob';
import Header from '@/components/Header';
import { aiReady, aiUsesLeft } from '@/lib/ai';
import { requireUser } from '@/lib/auth';

export const metadata = { title: 'Add job' };
export const maxDuration = 60;

export default async function AddJobPage() {
  const user = await requireUser();
  return (
    <>
      <Header user={user} />
      <main className="page form-page"><h1>Add a job</h1><AddJob aiReady={aiReady()} left={await aiUsesLeft(user)} /></main>
    </>
  );
}
