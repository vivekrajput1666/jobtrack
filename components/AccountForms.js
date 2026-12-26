'use client';
import Link from 'next/link';
import {
  changePassword, deleteAccount, forgotPassword, logIn, removeGmail, resendVerify, resetPassword, saveProfile, signUp, startDemo, verifyEmail,
} from '@/app/actions';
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
      <p className="hint">By creating an account you agree to the <Link href="/terms">terms</Link> and confirm that you are 18 or older. The <Link href="/privacy">privacy page</Link> says what we store.</p>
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

export function ProfileForm({ name, email }) {
  const { onSubmit, pending, result } = useAction(saveProfile);
  return (
    <form onSubmit={onSubmit} className="stack">
      <Input label="Name" name="name" defaultValue={name} autoComplete="name" required maxLength={80} />
      <Input label="Email" name="email" type="email" defaultValue={email} autoComplete="email" required />
      <Input label="Current password (only to change your email)" name="current" type="password" autoComplete="current-password" />
      <Message result={result} />
      <div className="row"><button disabled={pending}>{pending ? 'Saving' : 'Save details'}</button></div>
    </form>
  );
}

export function ResendVerify() {
  const { run, pending, result } = useAction(resendVerify);
  return (
    <div className="row">
      <button type="button" className="second" disabled={pending} onClick={() => run()}>{pending ? 'Sending' : 'Send the link again'}</button>
      <Message result={result} />
    </div>
  );
}

export function VerifyButton({ token }) {
  const { run, pending, result } = useAction(verifyEmail);
  return (
    <>
      {!result?.ok && <button type="button" disabled={pending} onClick={() => run(token)}>{pending ? 'Confirming' : 'Confirm my email'}</button>}
      <Message result={result} />
      {result && <p><Link href="/account">Go to your account</Link></p>}
    </>
  );
}

export function ForgotForm() {
  const { onSubmit, pending, result } = useAction(forgotPassword);
  return (
    <form onSubmit={onSubmit} className="stack">
      <Input label="Email" name="email" type="email" autoComplete="email" required />
      <Message result={result} />
      <button disabled={pending}>{pending ? 'Sending' : 'Send me a link'}</button>
    </form>
  );
}

export function ResetForm({ token }) {
  const { onSubmit, pending, result } = useAction(resetPassword.bind(null, token));
  return (
    <form onSubmit={onSubmit} className="stack">
      <Input label="New password (8 characters or more)" name="password" type="password" autoComplete="new-password" minLength={8} required />
      <Message result={result} />
      {result?.error && <p><Link href="/forgot">Get a new link</Link></p>}
      <button disabled={pending}>{pending ? 'Saving' : 'Save and log in'}</button>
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

export function DeleteAccount({ isGuest }) {
  const { run, onSubmit, pending, result } = useAction(deleteAccount);
  if (!isGuest) {
    return (
      <form onSubmit={onSubmit} className="stack">
        <p>This removes your account, jobs, resume and history. It cannot be undone.</p>
        <Input label="Enter your password to confirm" name="current" type="password" autoComplete="current-password" required />
        <Message result={result} />
        <div className="row"><button className="danger solid" disabled={pending}>{pending ? 'Deleting' : 'Delete everything'}</button></div>
      </form>
    );
  }
  return (
    <>
      <Confirm label="Delete demo" question="Delete this demo and everything in it? This cannot be undone." yes="Delete everything" pending={pending} onYes={() => run()} />
      <Message result={result} />
    </>
  );
}
