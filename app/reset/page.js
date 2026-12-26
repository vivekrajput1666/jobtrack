import { ResetForm } from '@/components/AccountForms';
import Door from '@/components/Door';

export const metadata = { title: 'Choose a new password', robots: { index: false }, referrer: 'no-referrer' };

export default async function Reset({ searchParams }) {
  const { token } = await searchParams;
  return (
    <Door title="Choose a new password">
      <div className="panel"><ResetForm token={String(token ?? '')} /></div>
    </Door>
  );
}
