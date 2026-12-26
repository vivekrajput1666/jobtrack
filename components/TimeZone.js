'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

// Tells the server which time zone to use, so "today" is right in every country.
export default function TimeZone() {
  const router = useRouter();
  useEffect(() => {
    const zone = encodeURIComponent(Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC');
    if (document.cookie.split('; ').includes(`tz=${zone}`)) return;
    document.cookie = `tz=${zone}; path=/; max-age=31536000; samesite=lax${location.protocol === 'https:' ? '; secure' : ''}`;
    router.refresh();
  }, [router]);
  return null;
}
