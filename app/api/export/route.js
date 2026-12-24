import { getUser } from '@/lib/auth';
import { query } from '@/lib/db';

const COLUMNS = ['company', 'title', 'location', 'salary', 'status', 'closed', 'applied_on', 'follow_up_on', 'match_score', 'url', 'notes'];

function cell(value) {
  let s = String(value ?? '');
  // Stops a spreadsheet from running a cell as a formula.
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET() {
  const user = await getUser();
  if (!user) return new Response('Log in first.', { status: 401 });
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
