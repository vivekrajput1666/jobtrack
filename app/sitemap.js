import { SITE_URL } from '@/lib/config';

export default function sitemap() {
  return ['/', '/signup', '/privacy', '/terms'].map((path) => ({ url: new URL(path, SITE_URL).href }));
}
