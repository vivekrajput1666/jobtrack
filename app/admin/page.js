import Link from 'next/link';
import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import { PAGE_SIZE, isAdmin, listFeedback, listPeople, siteNumbers } from '@/lib/admin';
import { getUser } from '@/lib/auth';
import { LIMITS, dayIn, showDate } from '@/lib/config';
import { timeZone } from '@/lib/time';

// Everyone else gets the normal "not found" page, so the title must not give it away either.
export async function generateMetadata() {
  return isAdmin(await getUser()) ? { title: 'Admin', robots: { index: false } } : {};
}

// A bar with its number beside it, so nothing depends on seeing the bar.
function Bars({ rows }) {
  const top = Math.max(1, ...rows.map((r) => r.value));
  return (
    <dl className="bars">
      {rows.map((r) => (
        <div key={r.label}>
          <dt>{r.label}</dt>
          <dd><i style={{ width: `${(r.value / top) * 100}%` }} aria-hidden="true" /></dd>
          <dd>{r.value}{r.note && <small> {r.note}</small>}</dd>
        </div>
      ))}
    </dl>
  );
}

export default async function Admin({ searchParams }) {
  const user = await getUser();
  if (!isAdmin(user)) notFound();

  const asked = Number((await searchParams).page);
  const page = Number.isInteger(asked) && asked > 0 && asked < 100_000 ? asked : 1;
  const [site, people, feedback, zone] = await Promise.all([siteNumbers(), listPeople(page), listFeedback(), timeZone()]);
  const day = (date) => showDate(dayIn(zone, date));
  const pages = Math.max(1, Math.ceil(site.people.accounts / PAGE_SIZE));
  const tiles = [
    ['Accounts', site.people.accounts, `${site.people.confirmed} confirmed their email`],
    ['New this week', site.people.new_this_week, 'Last 7 days'],
    ['Came back', site.back.came_back, `Of ${site.back.visited} who opened their jobs`],
    ['AI uses today', site.ai.used, `Site limit ${Number(process.env.AI_SITE_DAILY_LIMIT) || LIMITS.aiSite} a day`],
    ['Demos opened', site.totals.demo ?? 0, 'Last 30 days'],
    ['Accounts deleted', site.totals['account deleted'] ?? 0, 'Last 30 days'],
  ];

  return (
    <>
      <Header user={user} />
      <main className="page">
        <h1>Admin</h1>
        <p className="hint">Only you can open this page. It does not show anyone&apos;s resume, jobs or letters.</p>
        <dl className="tiles">
          {tiles.map(([label, value, note]) => (
            <div key={label}><dt>{label}</dt><dd>{value}</dd><dd className="hint">{note}</dd></div>
          ))}
        </dl>

        <section className="panel stack">
          <h2>Feedback</h2>
          {feedback.length === 0 && <p>No feedback yet. Messages from the Send feedback button appear here.</p>}
          {feedback.length > 0 && (
            <ul className="notes">
              {feedback.map((f) => (
                <li key={f.id}>
                  <p>{f.message}</p>
                  <p className="hint">
                    {day(f.created_at)}{f.page && `, from ${f.page}`}.{' '}
                    {f.reply_to ? <a href={`mailto:${encodeURIComponent(f.reply_to)}`}>Reply to {f.reply_to}</a> : 'No reply address.'}
                  </p>
                </li>
              ))}
            </ul>
          )}
          {feedback.length === 50 && <p className="hint">Showing the newest 50.</p>}
        </section>

        <div className="halves">
          <section className="panel stack">
            <h2>People active each day</h2>
            <Bars rows={site.days.map((d) => ({ label: showDate(d.day), value: d.people }))} />
            <p className="hint">Last 14 days, in UTC. Demos are not counted.</p>
          </section>
          <section className="panel stack">
            <h2>Features used</h2>
            {site.features.length === 0 ? <p>Nothing used yet.</p> : (
              <Bars rows={site.features.map((f) => ({ label: f.name, value: f.uses, note: f.people === 1 ? 'by 1 person' : `by ${f.people} people` }))} />
            )}
            <p className="hint">Last 30 days. Demos are not counted.</p>
          </section>
        </div>

        <section className="panel stack">
          <h2>People</h2>
          {people.length === 0 ? <p>Nobody on this page.</p> : (
            <div className="wide" role="region" aria-label="People" tabIndex={0}>
              <table>
                <thead><tr><th>Name</th><th>Email</th><th>Joined</th><th>Last active</th><th>Jobs</th><th>AI uses</th></tr></thead>
                <tbody>
                  {people.map((p) => (
                    <tr key={p.id}>
                      <td>{p.name}</td>
                      <td>{p.email}{!p.verified && <small className="hint"> not confirmed</small>}</td>
                      <td>{day(p.created_at)}</td>
                      <td>{showDate(p.last_day) || 'Not yet'}</td>
                      <td>{p.jobs}</td>
                      <td>{p.ai}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {(pages > 1 || page > 1) && (
            <nav className="row" aria-label="Pages of people">
              {page > 1 && <Link className="button second" href={`/admin?page=${Math.min(page - 1, pages)}`}>Newer</Link>}
              <span>Page {page} of {pages}</span>
              {page < pages && <Link className="button second" href={`/admin?page=${page + 1}`}>Older</Link>}
            </nav>
          )}
        </section>
      </main>
    </>
  );
}
