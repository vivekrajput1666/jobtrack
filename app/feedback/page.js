import Link from 'next/link';
import Door from '@/components/Door';
import FeedbackForm from '@/components/FeedbackForm';
import { getUser } from '@/lib/auth';

export const metadata = { title: 'Feedback', robots: { index: false } };

export default async function Feedback({ searchParams }) {
  const user = await getUser();
  const { from } = await searchParams;
  return (
    <Door title="Send feedback">
      <p>A real person reads every message.</p>
      <div className="panel"><FeedbackForm email={user?.email} from={typeof from === 'string' ? from : ''} /></div>
      <p><Link href={user ? '/jobs' : '/'}>{user ? 'Back to your jobs' : 'Back to the home page'}</Link></p>
    </Door>
  );
}
