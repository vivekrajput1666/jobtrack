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
    `select u.id, u.email, u.name, u.is_guest, u.email_verified_at is not null as verified from sessions s join users u on u.id = s.user_id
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

// A one-time link for an email. Asking again cancels the older link.
export async function newEmailToken(userId, kind, hours) {
  const token = randomBytes(32).toString('base64url');
  await query('delete from email_tokens where user_id = $1 and kind = $2', [userId, kind]);
  await query(
    'insert into email_tokens (token_hash, user_id, kind, expires_at) values ($1, $2, $3, now() + make_interval(hours => $4::int))',
    [hashToken(token), userId, kind, hours],
  );
  return token;
}

// Deleting and reading in one statement means a link can only ever work once.
export async function useEmailToken(token, kind) {
  const row = await one('delete from email_tokens where token_hash = $1 and kind = $2 returning user_id, expires_at > now() as valid', [
    hashToken(String(token)),
    kind,
  ]);
  return row?.valid ? row.user_id : null;
}

// Counters hold a scrambled key, so the table is not a list of emails and IP addresses.
const limitKey = (key) => `${key.split(':')[0]}:${hashToken(key).slice(0, 32)}`;
export const forgive = (key) => query('delete from rate_limits where key = $1', [limitKey(key)]);

// Clears old demos, logins and counters. At most once an hour per server.
export async function cleanUp() {
  if (Date.now() - (globalThis.__cleanedAt ?? 0) < 3_600_000) return;
  globalThis.__cleanedAt = Date.now();
  await query("delete from users where is_guest and created_at < now() - interval '7 days'");
  await query('delete from sessions where expires_at < now()');
  await query('delete from email_tokens where expires_at < now()');
  await query('delete from rate_limits where resets_at < now()');
}

// Returns false once a key has been used more than `max` times in the window.
export async function allow(key, max, minutes) {
  const row = await one(
    `insert into rate_limits as r (key, hits, resets_at) values ($1, 1, now() + make_interval(mins => $2::int))
     on conflict (key) do update set
       hits = case when r.resets_at < now() then 1 else r.hits + 1 end,
       resets_at = case when r.resets_at < now() then excluded.resets_at else r.resets_at end
     returning hits`,
    [limitKey(key), minutes],
  );
  return row.hits <= max;
}
