import Door from '@/components/Door';
import { APP_NAME } from '@/lib/config';
import { gmailReady } from '@/lib/gmail';

export const metadata = {
  title: 'Privacy',
  description: `What ${APP_NAME} stores, what the AI sees, and how to delete everything.`,
  alternates: { canonical: '/privacy' },
};
export const dynamic = 'force-dynamic'; // the Gmail part depends on a setting

export default function Privacy() {
  return (
    <Door title="Privacy" wide>
      <p>Last updated: 26 December 2026.</p>
      <h2>What is stored</h2>
      <p>Your name, email, a scrambled version of your password, your resume text, the jobs you add what the AI wrote for them and your mock interview answers. The data is kept in a database run by Neon in Singapore, and the site runs on Vercel. There are no ads, and your data is not sold.</p>
      <p>One cookie keeps you logged in, and one remembers your time zone so that dates are right. Your light or dark mode choice is saved only in your browser.</p>
      <p>To stop password guessing and misuse, the site counts tries using your email and internet address (IP). They are scrambled first and the counts are removed within about a day of expiring. Vercel also keeps short-term technical logs, which include IP addresses.</p>
      <h2>What is counted</h2>
      <p>To see what is useful, {APP_NAME} counts which features an account uses and on which days, for example &quot;cover letter, 2 times&quot;. This stays in our own database. No analytics company is involved, and what you type is not part of it. The site also keeps plain totals, such as signups per day, that are not linked to anyone.</p>
      <p>If you send feedback, your message, the reply address you give and the page you came from are stored.</p>
      <p>The person who runs {APP_NAME} has a private page with these counts, feedback, and each account&apos;s name, email, joining date, last active day and number of jobs and AI uses. That page does not show your resume, jobs, letters or interview answers.</p>
      <h2>What the AI sees</h2>
      <p>When you press an AI button, the text it needs is sent to Google Gemini: the job post, your resume for match, letter and interview tools, and your answers when you finish a mock interview. A letter also uses your name. If you paste an email, its text is sent, but it is not saved here. Email addresses and phone numbers are taken out first. This is automatic and can miss some, and other details such as a home address are not removed, so leave those out. Nothing is sent until you press a button.</p>
      <p>This site may run on Google&apos;s free Gemini plan. On that plan, Google can use the text to improve its products and people at Google may read it.</p>
      {gmailReady() && (
        <>
          <h2>If you connect Gmail</h2>
          <p>Connecting Gmail is optional and read-only. When you open the Jobs page or press Check now, {APP_NAME} searches your inbox for emails with job words, such as &quot;application&quot; or &quot;interview&quot;. The sender&apos;s name and domain, the subject and the first part of those emails go to Google Gemini, which decides if a job should be added or moved. Email addresses, phone numbers and codes are taken out of the email text first.</p>
          <p>{APP_NAME} saves your Gmail address, an encrypted access key, the ids of emails it has checked, and the subject line of each email that changed a job. It does not save the emails, show them to anyone or use them for ads. Disconnect Gmail on the Account page to cancel the access at once.</p>
        </>
      )}
      <h2>Emails from us</h2>
      <p>You only get emails you ask for, such as a password reset, and one to confirm your address. They are sent through Brevo, which sees your email address.</p>
      <h2>Your choices</h2>
      <p>On the Account page you can change your details, download everything as a file, or delete your account. Deleting removes your account, resume, jobs, history, counts and feedback from the live database at once. Backups that Neon keeps for repairs expire on their own soon after. Demo accounts are cleared after about 7 days.</p>
    </Door>
  );
}
