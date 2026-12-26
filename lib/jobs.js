import 'server-only';
import { one, query } from './db';

// Dates are cast to text so the driver does not turn them into Date objects.
const LIST = `id, company, title, location, salary, status, closed,
  applied_on::text, follow_up_on::text, (match->>'score')::int as score`;

export const listJobs = (userId) =>
  query(`select ${LIST} from jobs where user_id = $1 order by closed, updated_at desc`, [userId]);

export const isId = (id) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(String(id));

// Always filters by owner: an id from someone else's account finds nothing.
export function getJob(userId, id) {
  if (!isId(id)) return null;
  return one(
    `select ${LIST}, url, description, notes, match, cover_letter, questions, is_sample,
       post_changed_at, match_at, letter_at, questions_at
     from jobs where user_id = $1 and id = $2`,
    [userId, id],
  );
}

export const getEvents = (jobId) =>
  query('select id::text, kind, detail, created_at from events where job_id = $1 order by id desc', [jobId]);

export const getResume = (userId) =>
  one('select body, updated_at from resumes where user_id = $1', [userId]);
