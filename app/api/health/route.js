import { aiReady } from '@/lib/ai';
import { query } from '@/lib/db';

export const dynamic = 'force-dynamic';

// Open /api/health after deploying: both values should be true.
export async function GET() {
  let database = true;
  try {
    await query('select 1');
  } catch (err) {
    database = false;
    console.error('Health check failed:', err.message);
  }
  return Response.json({ database, ai: aiReady() }, { status: database ? 200 : 503 });
}
