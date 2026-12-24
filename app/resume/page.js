import Header from '@/components/Header';
import ResumeForm from '@/components/ResumeForm';
import { requireUser } from '@/lib/auth';
import { getResume } from '@/lib/jobs';

export const metadata = { title: 'Resume' };

export default async function Resume() {
  const user = await requireUser();
  const resume = await getResume(user.id);
  return (
    <>
      <Header user={user} />
      <main className="page form-page"><h1>Your resume</h1><div className="panel"><ResumeForm saved={resume?.body ?? ''} /></div></main>
    </>
  );
}
