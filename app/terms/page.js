import Link from 'next/link';
import Door from '@/components/Door';
import { APP_NAME } from '@/lib/config';

export const metadata = {
  title: 'Terms',
  description: `The rules for using ${APP_NAME}, in plain English.`,
  alternates: { canonical: '/terms' },
};

export default function Terms() {
  return (
    <Door title="Terms" wide>
      <p>Last updated: 26 December 2026. By using {APP_NAME} you agree to these terms.</p>
      <h2>Who can use it</h2>
      <p>You must be 18 or older. Keep your password to yourself and use your own email address.</p>
      <h2>What the AI gives you</h2>
      <p>Scores, letters, questions and interview feedback are written by AI. They can be wrong. A high score does not mean you will get the job, and a low one does not mean you will not. Read everything before you send it, and remove anything that is not true about you. You are responsible for what you send to employers.</p>
      <h2>Your content</h2>
      <p>Your resume, jobs and notes stay yours. You let {APP_NAME} store them and send them to its AI provider only to run the features you use. The <Link href="/privacy">privacy page</Link> explains what goes where.</p>
      <h2>Please do not</h2>
      <p>Try to open other people&apos;s data, get around the limits, send automated requests, upload harmful files, or paste text you have no right to share. Accounts that do this can be closed.</p>
      <h2>No guarantee</h2>
      <p>{APP_NAME} is free and offered as it is. It can be slow, change, or stop. Keep your own copy of anything important: you can download your data on the Account page. As far as the law allows, {APP_NAME} is not responsible for losses from using it, such as a missed deadline or a rejected application. Rights that your country&apos;s law gives you, and that cannot be removed, still apply.</p>
      <h2>Leaving</h2>
      <p>You can delete your account on the Account page at any time. If these terms change in an important way, the date above changes and the site says so.</p>
    </Door>
  );
}
