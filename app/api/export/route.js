import { getUser } from '@/lib/auth';
import { query } from '@/lib/db';

const COLUMNS = ['company', 'title', 'location', 'salary', 'status', 'closed', 'applied_on', 'follow_up_on', 'match_score', 'url', 'notes'];

function cell(value) {
  let s = String(value ?? '');
  // Stops a spreadsheet from running a cell as a formula.
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

// Everything stored about the person, so they can take it with them.
async function everything(user) {
  const id = [user.id];
  const [jobs, resume, events, activity, feedback, interviews] = await Promise.all([
    query(
      `select company, title, location, salary, url, description, notes, status, closed, applied_on::text, follow_up_on::text,
         match, cover_letter, questions, created_at, updated_at from jobs where user_id = $1 order by created_at`, id),
    query('select body, updated_at from resumes where user_id = $1', id),
    query('select j.company, e.kind, e.detail, e.created_at from events e join jobs j on j.id = e.job_id where j.user_id = $1 order by e.id', id),
    query('select day::text, name, uses from activity where user_id = $1 order by day, name', id),
    query('select message, reply_to, created_at from feedback where user_id = $1 order by id', id),
    query('select j.company, i.questions, i.answers, i.result, i.created_at from interviews i join jobs j on j.id = i.job_id where i.user_id = $1 order by i.created_at', id),
  ]);
  return { account: { name: user.name, email: user.email }, resume: resume[0] ?? null, jobs, history: events, activity, feedback, interviews };
}

export async function GET(request) {
  const user = await getUser();
  if (!user) return new Response('Log in first.', { status: 401 });
  if (new URL(request.url).searchParams.has('all')) {
    return new Response(JSON.stringify(await everything(user), null, 2), {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': 'attachment; filename="my-jobtrack-data.json"',
        'Cache-Control': 'no-store',
      },
    });
  }
  const rows = await query(
    `select company, title, location, salary, status, closed, applied_on::text, follow_up_on::text,
       match->>'score' as match_score, url, notes from jobs where user_id = $1 order by created_at`,
    [user.id],
  );
  const csv = [COLUMNS.join(','), ...rows.map((r) => COLUMNS.map((c) => cell(r[c])).join(','))].join('\r\n');
  return new Response(`\uFEFF${csv}`, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="my-jobs.csv"',
      'Cache-Control': 'no-store',
    },
  });
}
