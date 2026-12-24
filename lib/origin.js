import 'server-only';

// The address people see, which behind Vercel is not always the one in request.url.
export function originOf(request) {
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  const proto = request.headers.get('x-forwarded-proto')?.split(',')[0] ?? new URL(request.url).protocol.replace(':', '');
  return `${proto}://${host}`;
}
export const STATE_COOKIE = 'jobtrack_google_state';
