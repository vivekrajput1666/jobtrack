import { randomBytes } from 'node:crypto';
import { NextResponse } from 'next/server';
import { getUser } from '@/lib/auth';
import { SCOPE, gmailReady } from '@/lib/gmail';
import { STATE_COOKIE, originOf } from '@/lib/origin';

export async function GET(request) {
  const origin = originOf(request);
  const user = await getUser();
  if (!user || user.is_guest || !gmailReady(user)) return NextResponse.redirect(`${origin}/account`);

  const state = randomBytes(24).toString('base64url');
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.search = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID,
    redirect_uri: `${origin}/api/google/callback`,
    response_type: 'code',
    scope: SCOPE,
    access_type: 'offline',
    prompt: 'consent',
    state,
  }).toString();
  const response = NextResponse.redirect(url);
  // The callback checks this, so nobody can attach their inbox to your account.
  response.cookies.set(STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/api/google',
    maxAge: 600,
  });
  return response;
}
