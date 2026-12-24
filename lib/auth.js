import 'server-only';
import { cache } from 'react';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { one, query } from './db';

const scryptAsync = promisify(scrypt);
const COOKIE = 'jobtrack_session';
const SESSION_DAYS = 30;

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await scryptAsync(password, salt, 64);
  return `${salt.toString('hex')}:${key.toString('hex')}`;
}

// Used when the email does not exist, so both cases take the same time.
const NO_USER_HASH = `${'0'.repeat(32)}:${'0'.repeat(128)}`;

export async function checkPassword(password, stored) {
  const [salt, key] = (stored || NO_USER_HASH).split(':');
  const actual = await scryptAsync(password, Buffer.from(salt, 'hex'), 64);
  return timingSafeEqual(actual, Buffer.from(key, 'hex')) && Boolean(stored);
}

// Only a hash of the token is stored, so a leaked database cannot log anyone in.
const hashToken = (token) => createHash('sha256').update(token).digest('hex');

export async function startSession(userId) {
  const token = randomBytes(32).toString('base64url');
  const expires = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  await query('insert into sessions (token_hash, user_id, expires_at) values ($1, $2, $3)', [
    hashToken(token),
    userId,
    expires.toISOString(),
  ]);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires,
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await query('delete from sessions where token_hash = $1', [hashToken(token)]);
  jar.delete(COOKIE);
}

export const getUser = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  return one(
    `select u.id, u.email, u.name, u.is_guest from sessions s join users u on u.id = s.user_id
     where s.token_hash = $1 and s.expires_at > now()`,
    [hashToken(token)],
  );
});

export async function requireUser() {
  const user = await getUser();
  if (!user) redirect('/login');
  return user;
}

export async function clientIp() {
  const h = await headers();
  return h.get('x-forwarded-for')?.split(',')[0].trim() || h.get('x-real-ip') || 'local';
}

// Returns false once a key has been used more than `max` times in the window.
export async function allow(key, max, minutes) {
  const row = await one(
    `insert into rate_limits as r (key, hits, resets_at) values ($1, 1, now() + make_interval(mins => $2::int))
     on conflict (key) do update set
       hits = case when r.resets_at < now() then 1 else r.hits + 1 end,
       resets_at = case when r.resets_at < now() then excluded.resets_at else r.resets_at end
     returning hits`,
    [key, minutes],
  );
  return row.hits <= max;
}
