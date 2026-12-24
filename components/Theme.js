'use client';
import { useLayoutEffect } from 'react';

const DARK = '(prefers-color-scheme: dark)';

// The saved choice wins. Without one, the site follows the device.
function applyTheme() {
  let saved = null;
  try { saved = localStorage.getItem('theme'); } catch {}
  document.documentElement.dataset.theme = saved || (matchMedia(DARK).matches ? 'dark' : 'light');
}

// Lives in the root layout. The inline script there sets the theme before the first paint;
// this keeps it right when the device setting or another tab changes it.
export function ThemeSync() {
  useLayoutEffect(() => {
    applyTheme();
    const device = matchMedia(DARK);
    device.addEventListener('change', applyTheme);
    window.addEventListener('storage', applyTheme);
    return () => {
      device.removeEventListener('change', applyTheme);
      window.removeEventListener('storage', applyTheme);
    };
  }, []);
  return null;
}

// CSS picks which icon shows, so the server does not need to know the theme.
export function ThemeToggle() {
  function toggle() {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch {}
  }
  return (
    <button type="button" className="theme" onClick={toggle} aria-label="Switch between light and dark mode" title="Switch between light and dark mode">
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path className="moon" d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
        <g className="sun">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </g>
      </svg>
    </button>
  );
}
