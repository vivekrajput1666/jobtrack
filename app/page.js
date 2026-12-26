import Link from 'next/link';
import { redirect } from 'next/navigation';
import { DemoButton } from '@/components/AccountForms';
import Avatar from '@/components/Avatar';
import { Logo } from '@/components/Header';
import { Route } from '@/components/RouteLine';
import { ThemeToggle } from '@/components/Theme';
import { getUser } from '@/lib/auth';
import { APP_NAME, SITE_URL } from '@/lib/config';

export const metadata = { alternates: { canonical: '/' } };

const EXAMPLES = [
  { company: 'Neelgiri Software', title: 'Junior React Developer', status: 'interview' },
  { company: 'Kaveri Labs', title: 'Full Stack Intern', status: 'applied' },
  { company: 'Sona Studio', title: 'Frontend Developer', status: 'offer' },
];

const QUESTIONS = [
  [`Is ${APP_NAME} free?`, 'Yes. Tracking jobs is free, and each account gets a number of free AI uses every day.'],
  ['What is a resume match score?', 'You add your resume and a job post. The AI compares them and gives a score from 0 to 100, with the skills the job asks for that your resume does not show.'],
  ['Do I need work experience to use it?', 'No. It is made for students and fresh graduates, so cover letters and interview questions use your projects and skills.'],
  ['Can I try it without an account?', 'Yes. The demo opens with made-up jobs, and you do not have to sign up.'],
  ['Does it work in my country?', 'Yes. Dates follow your own time zone, and it works with job posts from anywhere. The site itself is in English.'],
  ['What happens to my resume?', 'It is stored in your account and sent to Google Gemini only when you press an AI button. You can download or delete everything at any time.'],
];

// Tells search engines what this site is.
const ABOUT = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: APP_NAME,
  url: SITE_URL,
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Any',
  description: 'Job application tracker for students and fresh graduates with AI resume match, cover letters and follow-up reminders.',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
};

export default async function Home() {
  if (await getUser()) redirect('/jobs');
  return (
    <>
      <header className="header">
        <Logo />
        <ThemeToggle />
        <nav aria-label="Main"><Link href="/login">Log in</Link></nav>
      </header>
      <main className="home">
        <section className="hero">
          <div className="pitch">
            <h1>Know where every application stands</h1>
            <p>A free job tracker for students and fresh graduates. Add each job once, then see what is moving, what needs a follow-up and what your resume is missing.</p>
            <div className="row">
              <Link className="button" href="/signup">Create free account</Link>
              <DemoButton />
            </div>
            <p className="hint">The demo needs no account and opens in a few seconds.</p>
          </div>
          <ul className="preview" aria-label="Example applications">
            {EXAMPLES.map((e) => (
              <li key={e.company}>
                <div className="job-head">
                  <Avatar name={e.company} />
                  <div className="who"><b>{e.company}</b><span>{e.title}</span></div>
                </div>
                <Route status={e.status} label={`Example: ${e.company}`} />
              </li>
            ))}
          </ul>
        </section>

        <section className="does">
          <div className="does-match">
            <div>
              <h2>Check your resume before you apply</h2>
              <p>Paste a job post and get a match score, the skills you are missing and one practical step for each.</p>
            </div>
            <div className="score">
              <div className="ring" style={{ '--score': 74 }}><b>74%</b></div>
              <ul className="chips"><li>React</li><li>JavaScript</li><li>Git</li><li className="gap">TypeScript</li><li className="gap">Testing</li></ul>
            </div>
          </div>
          <div className="does-letter">
            <h2>Get a cover letter to start from</h2>
            <p>It uses the projects already in your resume. Edit it, copy it and send it.</p>
          </div>
          <div className="does-email">
            <h2>Got an email? Paste it</h2>
            <p>The AI finds the company, the role and the stage. You check it, then save.</p>
          </div>
          <div className="does-mock">
            <h2>Practise the interview</h2>
            <p>Answer questions made from the job and your resume. See your score, your weak areas and a stronger answer for each one.</p>
          </div>
          <div className="does-follow">
            <h2>Never forget a follow-up</h2>
            <p>Every application gets a follow-up date. When it arrives, the job moves to the top of your list.</p>
          </div>
        </section>

        <section className="faq">
          <h2>Common questions</h2>
          <dl>
            {QUESTIONS.map(([question, answer]) => (
              <div key={question}><dt>{question}</dt><dd>{answer}</dd></div>
            ))}
          </dl>
        </section>
      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ABOUT) }} />
    </>
  );
}
