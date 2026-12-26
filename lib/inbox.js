import 'server-only';
import { sortEmails } from './ai';
import { FOLLOW_UP_DAYS, LIMITS, STOPS, STOP_IDS, addDays, dayIn } from './config';
import { query, transaction } from './db';
import { lockInbox, markChecked, markSeen, newEmails, unlockInbox } from './gmail';
import { timeZone, today } from './time';

// A company name without spaces, capitals and endings such as "Ltd", for comparing.
export const plain = (s) =>
  s.toLowerCase().replace(/\b(pvt|private|ltd|limited|inc|llp|llc|technologies|technology|solutions)\b/g, '').replace(/[^\p{L}\p{N}]/gu, '');
const dayOf = async (date) => dayIn(await timeZone(), date);
const labelOf = (id) => STOPS.find((s) => s.id === id).label;

const NO_TITLE = 'Role not named in the email';

// Finds the job an email is about, starting from the same company.
function findJob(jobs, { kind, company, title }) {
  const same = jobs.filter((j) => plain(j.company) && plain(j.company) === plain(company));
  const a = plain(title);
  const byTitle = a && same.find((j) => plain(j.title).includes(a) || a.includes(plain(j.title) || '-'));
  if (byTitle) return byTitle;
  const untitled = same.find((j) => j.title === NO_TITLE);
  if (untitled) return untitled;
  // A second "application received" with another title is a second application.
  if (kind === 'applied' && title) return undefined;
  // Later emails often word the title differently, so one open job is a safe match.
  const open = same.filter((j) => !j.closed);
  if (open.length === 1 || !title) return open[0] ?? same[0];
  return undefined;
}

// Moves one job. Returns a sentence for the person, or null when nothing changed.
async function apply(userId, jobs, found, email) {
  const { kind } = found;
  const stage = kind === 'rejected' ? null : kind;
  let job = findJob(jobs, found);
  const detail = email.subject;

  if (!job) {
    if (jobs.length >= LIMITS.jobsPerUser) return null;
    job = {
      company: found.company, title: found.title || NO_TITLE,
      status: stage ?? 'applied', closed: kind === 'rejected',
    };
    await transaction(async (db) => {
      const row = (
        await db.query(
          `insert into jobs (user_id, company, title, status, closed, applied_on, follow_up_on)
           values ($1,$2,$3,$4,$5,$6,$7) returning id`,
          [userId, job.company, job.title, job.status, job.closed, await dayOf(email.date), job.closed ? null : addDays(await today(), FOLLOW_UP_DAYS)],
        )
      ).rows[0];
      job.id = row.id;
      await db.query('insert into events (job_id, kind, detail) values ($1, $2, $3)', [row.id, job.closed ? 'closed' : job.status, detail]);
    });
    jobs.push(job);
    return `${job.company}: added to ${job.closed ? 'Closed' : labelOf(job.status)}`;
  }

  if (found.title && job.title === NO_TITLE) {
    job.title = found.title;
    await query('update jobs set title = $3 where id = $1 and user_id = $2', [job.id, userId, job.title]);
  }

  if (kind === 'rejected') {
    if (job.closed) return null;
    await transaction(async (db) => {
      await db.query('update jobs set closed = true, updated_at = now() where id = $1 and user_id = $2', [job.id, userId]);
      await db.query("insert into events (job_id, kind, detail) values ($1, 'closed', $2)", [job.id, detail]);
    });
    job.closed = true;
    return `${job.company}: moved to Closed`;
  }

  // Emails only ever move a job forward. A late "thanks for applying" must not undo an interview.
  if (job.closed || STOP_IDS.indexOf(stage) <= STOP_IDS.indexOf(job.status)) return null;
  await transaction(async (db) => {
    await db.query(
      `update jobs set status = $3, applied_on = coalesce(applied_on, $4::date),
         follow_up_on = coalesce(follow_up_on, $5::date), updated_at = now() where id = $1 and user_id = $2`,
      [job.id, userId, stage, await dayOf(email.date), addDays(await today(), FOLLOW_UP_DAYS)],
    );
    await db.query('insert into events (job_id, kind, detail) values ($1, $2, $3)', [job.id, stage, detail]);
  });
  job.status = stage;
  return `${job.company}: moved to ${labelOf(stage)}`;
}

export async function checkInbox(user) {
  if (!(await lockInbox(user.id))) return { error: 'Your inbox is already being checked. Try again in a minute.' };
  try {
    return await readInbox(user);
  } finally {
    await unlockInbox(user.id);
  }
}

async function readInbox(user) {
  const { emails, more } = await newEmails(user.id);
  const changes = [];
  if (emails.length) {
    const jobs = await query('select id, company, title, status, closed from jobs where user_id = $1 order by updated_at desc', [user.id]);
    const sorted = await sortEmails(user, emails);
    for (const [i, email] of emails.entries()) {
      if (sorted[i]) {
        const change = await apply(user.id, jobs, sorted[i], email);
        if (change) changes.push(change);
      }
      await markSeen(user.id, [email.id]);
    }
  }
  if (!more) await markChecked(user.id);
  return { changes, more };
}
