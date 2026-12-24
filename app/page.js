import Link from 'next/link';
import { redirect } from 'next/navigation';
import { DemoButton } from '@/components/AccountForms';
import Avatar from '@/components/Avatar';
import { Logo } from '@/components/Header';
import { Route } from '@/components/RouteLine';
import { getUser } from '@/lib/auth';

const EXAMPLES = [
  { company: 'Neelgiri Software', title: 'Junior React Developer', status: 'interview' },
  { company: 'Kaveri Labs', title: 'Full Stack Intern', status: 'applied' },
  { company: 'Sona Studio', title: 'Frontend Developer', status: 'offer' },
];

export default async function Home() {
  if (await getUser()) redirect('/jobs');
  return (
    <>
      <header className="header">
        <Logo />
        <nav aria-label="Main"><Link href="/login">Log in</Link></nav>
      </header>
      <main className="home">
        <section className="hero">
          <div className="pitch">
            <h1>Know where every application stands</h1>
            <p>A free job tracker for freshers. Add each job once, then see what is moving, what needs a follow-up and what your resume is missing.</p>
            <div className="row">
              <Link className="button" href="/signup">Create free account</Link>
              <DemoButton />
            </div>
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
          <div className="does-follow">
            <h2>Never forget a follow-up</h2>
            <p>Every application gets a follow-up date. When it arrives, the job moves to the top of your list.</p>
          </div>
        </section>
      </main>
      <footer className="footer"><Link href="/privacy">Privacy</Link></footer>
    </>
  );
}
