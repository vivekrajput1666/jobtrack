import { Logo } from '@/components/Header';
import { APP_NAME } from '@/lib/config';

export const metadata = { title: 'Privacy' };

export default function Privacy() {
  return (
    <main className="door wide">
      <Logo />
      <h1>Privacy</h1>
      <p>{APP_NAME} stores your name, email, a scrambled version of your password, your resume text and the jobs you add. It uses one cookie, to keep you logged in. There are no ads and no tracking.</p>
      <h2>What the AI sees</h2>
      <p>When you press an AI button, the job post is sent to Google Gemini. For match, letter and interview questions, your resume text goes too, and a letter also uses your name. Emails and Indian phone numbers are taken out of the resume first. Nothing is sent until you press a button.</p>
      <p>This site may run on Google&apos;s free Gemini plan. On that plan, Google can use the text to improve its products, so keep private details out of your resume here.</p>
      <h2>Deleting your data</h2>
      <p>Account, then Delete account, removes everything at once. Demo accounts are cleared after about 7 days.</p>
    </main>
  );
}
