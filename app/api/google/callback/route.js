import { NextResponse } from 'next/server';
import { getUser } from '@/lib/auth';
import { connectGmail, gmailReady } from '@/lib/gmail';
import { STATE_COOKIE, originOf } from '@/lib/origin';

export async function GET(request) {
  const origin = originOf(request);
  const params = new URL(request.url).searchParams;
  const go = (path) => {
    const response = NextResponse.redirect(`${origin}${path}`);
    response.cookies.set(STATE_COOKIE, '', { path: '/api/google', maxAge: 0 });
    return response;
  };

  const user = await getUser();
  if (!user || user.is_guest) return go('/login');
  if (!gmailReady(user)) return go('/account');
  const expected = request.cookies.get(STATE_COOKIE)?.value;
  if (!expected || params.get('state') !== expected) return go('/account?gmail=failed#gmail');
  if (params.get('error') || !params.get('code')) return go('/account?gmail=denied#gmail');
  try {
    await connectGmail(user.id, params.get('code'), `${origin}/api/google/callback`);
  } catch (err) {
    console.error('Gmail connect failed:', err.message);
    return go('/account?gmail=failed#gmail');
  }
  return go('/jobs');
}
