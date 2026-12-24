import { Logo } from '@/components/Header';
import { ThemeToggle } from '@/components/Theme';
import { APP_NAME } from '@/lib/config';

export const metadata = { title: 'Privacy', alternates: { canonical: '/privacy' } };

export default function Privacy() {
  return (
    <main className="door wide">
      <div className="title"><Logo /><ThemeToggle /></div>
      <h1>Privacy</h1>
      <p>{APP_NAME} stores your name, email, a scrambled version of your password, your resume text and the jobs you add. It uses one cookie, to keep you logged in. Your light or dark mode choice is saved only in your browser. There are no ads and no tracking.</p>
      <h2>What the AI sees</h2>
      <p>When you press an AI button, the job post is sent to Google Gemini. For match, letter and interview questions, your resume text goes too, and a letter also uses your name. Emails and Indian phone numbers are taken out of the resume first. Nothing is sent until you press a button.</p>
      <p>This site may run on Google&apos;s free Gemini plan. On that plan, Google can use the text to improve its products, so keep private details out of your resume here.</p>
      <h2>If you connect Gmail</h2>
      <p>Connecting Gmail is optional and read-only. When you open the Jobs page or press Check now, {APP_NAME} searches your inbox for emails with job words, such as &quot;application&quot; or &quot;interview&quot;. The sender&apos;s name and domain, the subject and the first part of those emails go to Google Gemini, which decides if a job should be added or moved. Email addresses, Indian phone numbers and codes are taken out of the email text first.</p>
      <p>{APP_NAME} saves your Gmail address, an encrypted access key, the ids of emails it has checked, and the subject line of each email that changed a job. It does not save the emails, show them to anyone or use them for ads. Disconnect Gmail on the Account page to cancel the access at once.</p>
      <h2>Deleting your data</h2>
      <p>Account, then Delete account, removes everything at once. Demo accounts are cleared after about 7 days.</p>
    </main>
  );
}
