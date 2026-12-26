// Shows how the site is doing:  npm run stats
// Reads DATABASE_URL from .env.local. It only reads, never changes anything.
import pg from 'pg';

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL must be in .env.local');
  process.exit(1);
}
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
const rows = async (sql) => (await db.query(sql)).rows;

const [people] = await rows(`select count(*)::int as accounts,
  count(*) filter (where created_at > now() - interval '7 days')::int as new_this_week,
  count(*) filter (where email_verified_at is not null)::int as confirmed_email from users where not is_guest`);
const [back] = await rows(`select count(*)::int as visited, count(*) filter (where days >= 2)::int as came_back from (
  select a.user_id, count(distinct a.day) as days from activity a join users u on u.id = a.user_id
  where a.name = 'visit' and not u.is_guest group by 1) x`);
console.log('\nPeople');
console.table([{ ...people, ...back }]);
console.log('Features used in the last 30 days (accounts and demos)');
console.table(await rows(`select name, count(distinct user_id)::int as people, sum(uses)::int as uses from activity
  where day > current_date - 30 group by 1 order by 2 desc`));
console.log('Signups, demos and deletions, last 14 days');
console.table(await rows(`select day::text, name, total from daily_counts where day > current_date - 14 order by day desc, name`));
console.log('Newest feedback');
for (const f of await rows(`select f.created_at, f.message, f.page, f.reply_to from feedback f order by f.id desc limit 20`)) {
  console.log(`\n${f.created_at.toISOString().slice(0, 16)}  ${f.reply_to || 'no reply address'}  ${f.page}\n  ${f.message.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').replace(/\n/g, '\n  ')}`);
}
await db.end();
