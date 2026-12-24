import { SITE_URL } from '@/lib/config';

// Private pages need a login, so there is nothing for search engines there.
export default function robots() {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/jobs', '/resume', '/account'] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
