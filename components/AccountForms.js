'use client';
import { changePassword, deleteAccount, logIn, removeGmail, signUp, startDemo } from '@/app/actions';
import Confirm from './Confirm';
import { useAction, Message } from './useAction';

const Input = ({ label, ...rest }) => (
  <label className="field"><span>{label}</span><input {...rest} /></label>
);

export function SignUpForm() {
  const { onSubmit, pending, result } = useAction(signUp);
  return (
    <form onSubmit={onSubmit} className="stack">
      <Input label="Name" name="name" autoComplete="name" required maxLength={80} />
      <Input label="Email" name="email" type="email" autoComplete="email" required />
      <Input label="Password (8 characters or more)" name="password" type="password" autoComplete="new-password" minLength={8} required />
      <Message result={result} />
      <button disabled={pending}>{pending ? 'Creating' : 'Create account'}</button>
    </form>
  );
}

export function LogInForm() {
  const { onSubmit, pending, result } = useAction(logIn);
  return (
    <form onSubmit={onSubmit} className="stack">
      <Input label="Email" name="email" type="email" autoComplete="email" required />
      <Input label="Password" name="password" type="password" autoComplete="current-password" required />
      <Message result={result} />
      <button disabled={pending}>{pending ? 'Logging in' : 'Log in'}</button>
    </form>
  );
}

export function DemoButton() {
  const { run, pending, result } = useAction(startDemo);
  return (
    <>
      <button type="button" className="second" disabled={pending} onClick={() => run()}>{pending ? 'Opening the demo' : 'Try the demo'}</button>
      <Message result={result} />
    </>
  );
}

export function PasswordForm() {
  const { onSubmit, pending, result } = useAction(changePassword);
  return (
    <form onSubmit={onSubmit} className="stack">
      <Input label="Current password" name="current" type="password" autoComplete="current-password" required />
      <Input label="New password" name="next" type="password" autoComplete="new-password" minLength={8} required />
      <Message result={result} />
      <div className="row"><button disabled={pending}>{pending ? 'Changing' : 'Change password'}</button></div>
    </form>
  );
}

export function DisconnectGmail() {
  const { run, pending, result } = useAction(removeGmail);
  return (
    <>
      <button type="button" className="second" disabled={pending} onClick={() => run()}>{pending ? 'Disconnecting' : 'Disconnect Gmail'}</button>
      <Message result={result} />
    </>
  );
}

export function DeleteAccount() {
  const { run, pending, result } = useAction(deleteAccount);
  return (
    <>
      <Confirm label="Delete account" question="Delete your account, jobs and resume? This cannot be undone." yes="Delete everything" pending={pending} onYes={() => run()} />
      <Message result={result} />
    </>
  );
}
