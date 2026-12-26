import { VerifyButton } from '@/components/AccountForms';
import Door from '@/components/Door';

export const metadata = { title: 'Confirm your email', robots: { index: false }, referrer: 'no-referrer' };

// A button, because some mail apps open every link by themselves to scan it.
export default async function Verify({ searchParams }) {
  const { token } = await searchParams;
  return (
    <Door title="Confirm your email">
      <p>One click and you are done.</p>
      <VerifyButton token={String(token ?? '')} />
    </Door>
  );
}
