import 'server-only';
import { after } from 'next/server';
import { query } from './db';

// Our own small counter, in our own database. No other company sees it, and it never
// stores what people type. Counts tied to a person are deleted with their account.
// It runs after the page is sent, and a failure here must never break the app.
const later = (work) => after(() => work().catch((err) => console.error('Counting failed:', err.message)));

// A person used a feature today.
export const track = (userId, name) =>
  later(() =>
    query(
      `insert into activity as a (user_id, day, name, uses) values ($1, (now() at time zone 'utc')::date, $2, 1)
       on conflict (user_id, day, name) do update set uses = a.uses + 1`,
      [userId, name],
    ),
  );

// Something happened on the site, with no link to a person.
export const count = (name) =>
  later(() =>
    query(
      `insert into daily_counts as d (day, name, total) values ((now() at time zone 'utc')::date, $1, 1)
       on conflict (day, name) do update set total = d.total + 1`,
      [name],
    ),
  );
