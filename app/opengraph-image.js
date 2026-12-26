import { ImageResponse } from 'next/og';
import { APP_NAME, STOPS } from '@/lib/config';

// The picture shown when someone shares the link on WhatsApp or LinkedIn.
export const alt = `${APP_NAME}, a free job application tracker for students and fresh graduates`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 80, background: '#4a35d9', color: '#fff' }}>
        <div style={{ display: 'flex', fontSize: 40 }}>{APP_NAME}</div>
        <div style={{ display: 'flex', fontSize: 84, lineHeight: 1.1, letterSpacing: -2, maxWidth: 960 }}>Know where every application stands</div>
        <div style={{ display: 'flex', gap: 20 }}>
          {STOPS.map((stop) => (
            <div key={stop.id} style={{ display: 'flex', padding: '14px 32px', borderRadius: 99, background: '#fff', color: '#3a27b8', fontSize: 32 }}>{stop.label}</div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
