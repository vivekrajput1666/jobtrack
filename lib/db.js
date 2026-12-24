import 'server-only';
import { SCHEMA } from './schema';

// One connection setup per server process. It is kept on globalThis so that
// "npm run dev" does not open a new one on every code change.
async function connect() {
  if (process.env.DATABASE_URL) {
    const { default: pg } = await import('pg');
    const pool = new pg.Pool({
      connectionString: process.env.DATABASE_URL,
      max: 5,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 15_000,
    });
    pool.on('error', (err) => console.error('Idle database connection failed:', err.message));

    const tx = async (fn) => {
      const client = await pool.connect();
      try {
        await client.query('begin');
        const result = await fn(client);
        await client.query('commit');
        return result;
      } catch (err) {
        await client.query('rollback').catch(() => {});
        throw err;
      } finally {
        client.release();
      }
    };
    // The lock stops two servers that start together from creating tables at once.
    await tx(async (client) => {
      await client.query('select pg_advisory_xact_lock(727201)');
      await client.query(SCHEMA);
    });
    return { query: (sql, params) => pool.query(sql, params), tx };
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error('DATABASE_URL is not set. Add your Neon connection string to the environment variables.');
  }

  // On your laptop: a small Postgres that lives in the .data folder.
  const { PGlite } = await import('@electric-sql/pglite');
  const lite = await PGlite.create('./.data');
  await lite.exec(SCHEMA);
  return { query: (sql, params) => lite.query(sql, params), tx: (fn) => lite.transaction(fn) };
}

function db() {
  if (!globalThis.__db) {
    globalThis.__db = connect().catch((err) => {
      globalThis.__db = undefined; // try again on the next request
      throw err;
    });
  }
  return globalThis.__db;
}

export async function query(sql, params = []) {
  return (await (await db()).query(sql, params)).rows;
}

export async function one(sql, params = []) {
  return (await query(sql, params))[0] ?? null;
}

export async function transaction(fn) {
  return (await db()).tx(fn);
}
