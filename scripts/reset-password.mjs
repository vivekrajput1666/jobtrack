// Gives someone a new temporary password:  npm run reset-password -- their@email.com
// Reads DATABASE_URL from .env.local.
import { randomBytes, scryptSync } from 'node:crypto';
import pg from 'pg';

const email = process.argv[2]?.toLowerCase();
if (!email || !process.env.DATABASE_URL) {
  console.error('Usage: npm run reset-password -- their@email.com  (DATABASE_URL must be in .env.local)');
  process.exit(1);
}
const password = randomBytes(9).toString('base64url');
const salt = randomBytes(16);
const hash = `${salt.toString('hex')}:${scryptSync(password, salt, 64).toString('hex')}`;

const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();
const { rows } = await db.query('update users set password_hash = $2 where email = $1 and not is_guest returning id', [email, hash]);
if (rows[0]) await db.query('delete from sessions where user_id = $1', [rows[0].id]);
await db.end();
console.log(rows[0] ? `New password for ${email}: ${password}` : `No account uses ${email}.`);
