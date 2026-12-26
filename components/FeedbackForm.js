'use client';
import { sendFeedback } from '@/app/actions';
import { useAction, Message } from './useAction';

export default function FeedbackForm({ email, from }) {
  const { onSubmit, pending, result } = useAction(sendFeedback);
  if (result?.ok) return <Message result={result} />;
  return (
    <form onSubmit={onSubmit} className="stack">
      <label className="field">
        <span>What went wrong, or what would make this better?</span>
        <textarea name="message" rows={6} required maxLength={2000} />
      </label>
      <label className="field">
        <span>Email for a reply (optional)</span>
        <input name="reply_to" type="email" defaultValue={email ?? ''} maxLength={200} autoComplete="email" />
      </label>
      <input type="hidden" name="page" value={from} />
      <Message result={result} />
      <button disabled={pending}>{pending ? 'Sending' : 'Send feedback'}</button>
    </form>
  );
}
