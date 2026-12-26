import 'server-only';
import { one, query } from './db';
import { isOwner } from './text';

export const isAdmin = (user) => isOwner(user, process.env.ADMIN_EMAIL);

export const PAGE_SIZE = 50;

// These queries look at everyone, so call them only after isAdmin(). They return counts and
// account details, never resumes, job names, letters or answers. The privacy page says so.
export async function siteNumbers() {
  const [people, back, ai, days, features, totals] = await Promise.all([
    one(`select count(*)::int as accounts,
        count(*) filter (where created_at > now() - interval '7 days')::int as new_this_week,
        count(*) filter (where email_verified_at is not null)::int as confirmed
      from users where not is_guest`),
    one(`select count(*)::int as visited, count(*) filter (where days >= 2)::int as came_back from (
        select count(distinct a.day) as days from activity a join users u on u.id = a.user_id
        where a.name = 'visit' and not u.is_guest group by a.user_id) x`),
    one(`select coalesce(sum(used), 0)::int as used from ai_usage where day = (now() at time zone 'utc')::date`),
    query(`select d::date::text as day, count(distinct u.id)::int as people
      from generate_series((now() at time zone 'utc')::date - 13, (now() at time zone 'utc')::date, interval '1 day') d
      left join activity a on a.day = d::date
      left join users u on u.id = a.user_id and not u.is_guest
      group by d order by d desc`),
    query(`select a.name, count(distinct a.user_id)::int as people, sum(a.uses)::int as uses
      from activity a join users u on u.id = a.user_id
      where a.day > (now() at time zone 'utc')::date - 30 and a.name <> 'visit' and not u.is_guest
      group by a.name order by uses desc, a.name`),
    query(`select name, sum(total)::int as total from daily_counts
      where day > (now() at time zone 'utc')::date - 30 group by name`),
  ]);
  return { people, back, ai, days, features, totals: Object.fromEntries(totals.map((t) => [t.name, t.total])) };
}

export const listPeople = (page) =>
  query(
    `select u.id, u.name, u.email, u.created_at, u.email_verified_at is not null as verified,
       (select max(day)::text from activity where user_id = u.id) as last_day,
       (select count(*)::int from jobs where user_id = u.id) as jobs,
       (select coalesce(sum(used), 0)::int from ai_usage where user_id = u.id) as ai
     from users u where not u.is_guest order by u.created_at desc, u.id limit $1 offset $2`,
    [PAGE_SIZE, (page - 1) * PAGE_SIZE],
  );

export const listFeedback = () =>
  query('select id::text, message, reply_to, page, created_at from feedback order by id desc limit 50');
