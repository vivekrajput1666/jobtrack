import 'server-only';
import { cache } from 'react';
import { cookies, headers } from 'next/headers';
import { dayIn } from './config';

const valid = (zone) => {
  try {
    return Boolean(zone && new Intl.DateTimeFormat('en', { timeZone: zone }));
  } catch {
    return false;
  }
};

// The browser saves its time zone in a cookie (components/TimeZone.js). On the very first
// visit there is no cookie yet, so Vercel's guess from the network is used.
export const timeZone = cache(async () => {
  const saved = (await cookies()).get('tz')?.value;
  if (valid(saved)) return saved;
  const guess = (await headers()).get('x-vercel-ip-timezone');
  return valid(guess) ? guess : 'UTC';
});

// Today's date where the person is.
export const today = async () => dayIn(await timeZone());
