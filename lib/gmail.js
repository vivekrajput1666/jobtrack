import 'server-only';
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { isAdmin } from './admin';
import { one, query } from './db';

// Read-only access: the app can never send, change or delete an email.
export const SCOPE = 'https://www.googleapis.com/auth/gmail.readonly';
const TOKEN_URL = process.env.GOOGLE_TOKEN_URL || 'https://oauth2.googleapis.com/token';
const REVOKE_URL = process.env.GOOGLE_REVOKE_URL || 'https://oauth2.googleapis.com/revoke';
const API = process.env.GMAIL_BASE_URL || 'https://gmail.googleapis.com/gmail/v1/users/me';

export const MAX_EMAILS = 20;
const FIRST_LOOK_DAYS = 30;

export class GmailError extends Error {}

// Only the owner sees Gmail unless GMAIL_ENABLED is "true". Until Google has reviewed the app,
// it turns away everyone who is not on its list of test users.
export const gmailReady = (user) =>
  Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && (process.env.GMAIL_ENABLED === 'true' || isAdmin(user)));

// The Google token is encrypted, so a leaked database cannot open anyone's inbox.
const key = () => createHash('sha256').update(`jobtrack-gmail:${process.env.GOOGLE_CLIENT_SECRET}`).digest();

function encrypt(text) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key(), iv);
  const body = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
  return [iv, cipher.getAuthTag(), body].map((b) => b.toString('base64url')).join('.');
}

function decrypt(stored) {
  const [iv, tag, body] = stored.split('.').map((s) => Buffer.from(s, 'base64url'));
  const decipher = createDecipheriv('aes-256-gcm', key(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(body), decipher.final()]).toString('utf8');
}

async function tokenRequest(fields) {
  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      ...fields,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    console.error('Google sign-in failed:', response.status, data.error);
    const err = new GmailError('Google did not accept the connection. Try connecting Gmail again.');
    err.code = data.error;
    throw err;
  }
  return data;
}

async function gmail(path, accessToken) {
  const response = await fetch(`${API}${path}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    console.error('Gmail request failed:', response.status);
    throw new GmailError(
      response.status === 403
        ? 'Gmail refused access. Check that the Gmail API is switched on in Google Cloud.'
        : 'Gmail did not answer. Try again in a minute.',
    );
  }
  return response.json();
}

export async function connectGmail(userId, code, redirectUri) {
  const token = await tokenRequest({ grant_type: 'authorization_code', code, redirect_uri: redirectUri });
  // Google lets people untick a permission, so check what was really given.
  if (!String(token.scope).split(' ').includes(SCOPE)) {
    throw new GmailError('Gmail access was not ticked on the Google page. Connect again and tick it.');
  }
  if (!token.refresh_token) throw new GmailError('Google did not accept the connection. Try connecting Gmail again.');
  const { emailAddress } = await gmail('/profile', token.access_token);
  await query(
    `insert into gmail (user_id, address, token) values ($1, $2, $3)
     on conflict (user_id) do update set address = excluded.address, token = excluded.token,
       checked_at = case when gmail.address = excluded.address then gmail.checked_at end`,
    [userId, emailAddress, encrypt(token.refresh_token)],
  );
}

export const getGmail = (userId) => one('select address, checked_at from gmail where user_id = $1', [userId]);

export async function disconnectGmail(userId) {
  const row = await one('delete from gmail where user_id = $1 returning token', [userId]);
  await query('delete from seen_emails where user_id = $1', [userId]);
  if (!row) return;
  try {
    await fetch(REVOKE_URL, {
      method: 'POST',
      body: new URLSearchParams({ token: decrypt(row.token) }),
      signal: AbortSignal.timeout(10_000),
    });
  } catch (err) {
    console.error('Google revoke failed:', err.message); // our copy is already gone
  }
}

// ---------- Reading ----------

const decode = (data) => Buffer.from(data ?? '', 'base64url').toString('utf8');

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ' };
function htmlToText(html) {
  return html
    .replace(/<(style|script|head)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(amp|lt|gt|quot|nbsp);/g, (_, name) => ENTITIES[name])
    .replace(/&#(\d{1,6});/g, (_, n) => (n < 0x110000 ? String.fromCodePoint(n) : ' '));
}

function bodyText(part) {
  const found = { plain: '', html: '' };
  (function walk(p) {
    if (!p) return;
    if (p.mimeType === 'text/plain') found.plain += decode(p.body?.data);
    if (p.mimeType === 'text/html') found.html += decode(p.body?.data);
    p.parts?.forEach(walk);
  })(part);
  return (found.plain.trim() || htmlToText(found.html)).replace(/\u0000/g, '').replace(/\s+/g, ' ').trim();
}

// Only emails that mention job words are opened. Shopping and social mail is never read.
const WORDS = [
  'application', 'applied', 'applying', 'interview', 'recruiter', 'recruitment', 'hiring', 'shortlisted',
  'candidate', 'candidature', 'assessment', '"offer letter"', '"job offer"',
];

async function accessToken(userId, stored) {
  let refresh;
  try {
    refresh = decrypt(stored);
  } catch {
    refresh = null; // GOOGLE_CLIENT_SECRET was changed since the token was saved
  }
  try {
    if (refresh) return (await tokenRequest({ grant_type: 'refresh_token', refresh_token: refresh })).access_token;
  } catch (err) {
    if (err.code !== 'invalid_grant') throw err;
  }
  await query('delete from gmail where user_id = $1', [userId]);
  throw new GmailError('Your Gmail connection has expired. Connect it again.');
}

// Two open tabs must not read the same emails twice.
export const lockInbox = (userId) =>
  one("update gmail set busy_until = now() + interval '70 seconds' where user_id = $1 and (busy_until is null or busy_until < now()) returning user_id", [userId]);
export const unlockInbox = (userId) => query('update gmail set busy_until = null where user_id = $1', [userId]);

// Returns new job-like emails, oldest first, and leaves out those already handled.
export async function newEmails(userId) {
  const row = await one('select token, checked_at from gmail where user_id = $1', [userId]);
  if (!row) throw new GmailError('Connect Gmail first.');

  const access = await accessToken(userId, row.token);

  // Look back two extra days, because emails can arrive late. Repeats are skipped below.
  const since = row.checked_at
    ? Math.floor(new Date(row.checked_at).getTime() / 1000) - 2 * 86_400
    : Math.floor(Date.now() / 1000) - FIRST_LOOK_DAYS * 86_400;
  const q = `after:${since} {${WORDS.join(' ')}} -category:promotions -category:social -in:chats -from:me`;
  const { messages = [] } = await gmail(`/messages?${new URLSearchParams({ q, maxResults: '100' })}`, access);
  if (!messages.length) return { emails: [], more: false };

  const seen = new Set(
    (await query('select message_id from seen_emails where user_id = $1 and message_id = any($2::text[])', [userId, messages.map((m) => m.id)]))
      .map((r) => r.message_id),
  );
  const fresh = messages.filter((m) => !seen.has(m.id)).reverse(); // Gmail lists newest first
  const emails = await Promise.all(
    fresh.slice(0, MAX_EMAILS).map(async ({ id }) => {
      const m = await gmail(`/messages/${id}?format=full`, access);
      const header = (name) => m.payload?.headers?.find((h) => h.name.toLowerCase() === name)?.value ?? '';
      return {
        id,
        from: header('from').slice(0, 200),
        subject: header('subject').replace(/\u0000/g, '').slice(0, 200),
        date: new Date(Number(m.internalDate)),
        body: bodyText(m.payload).slice(0, 1500),
      };
    }),
  );
  return { emails, more: fresh.length > MAX_EMAILS };
}

export async function markSeen(userId, ids) {
  if (ids.length) {
    await query('insert into seen_emails (user_id, message_id) select $1, unnest($2::text[]) on conflict do nothing', [userId, ids]);
  }
}

export async function markChecked(userId) {
  await query('update gmail set checked_at = now() where user_id = $1', [userId]);
  await query("delete from seen_emails where user_id = $1 and created_at < now() - interval '60 days'", [userId]);
}
