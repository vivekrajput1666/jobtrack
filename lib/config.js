// Everything you may want to rename or tune lives here.
export const APP_NAME = 'Jobtrack';
// The public address. Change it here if you buy your own domain.
export const SITE_URL = 'https://jobtrack-rb6z.vercel.app';
export const FOLLOW_UP_DAYS = 7;

// The stops every application passes, in order.
export const STOPS = [
  { id: 'saved', label: 'Saved' },
  { id: 'applied', label: 'Applied' },
  { id: 'interview', label: 'Interview' },
  { id: 'offer', label: 'Offer' },
];
export const STOP_IDS = STOPS.map((s) => s.id);

export const LIMITS = {
  description: 15000,
  resume: 15000,
  notes: 5000,
  coverLetter: 6000,
  answer: 2000,
  jobsPerUser: 500,
  // AI uses per day, counted in UTC. They protect the bill: the first is for the whole site.
  aiSite: 500,
  aiDemos: 150,
  aiPerAddress: 100,
  aiPerMinute: 6,
  pdfBytes: 3.5 * 1024 * 1024,
};

// Dates are plain 'YYYY-MM-DD' strings, so they never shift between time zones.
// The calendar day in one time zone. For the person's own day, use today() in lib/time.js.
export function dayIn(zone, date = new Date()) {
  const part = Object.fromEntries(
    new Intl.DateTimeFormat('en', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' })
      .formatToParts(date).map((p) => [p.type, p.value]),
  );
  return `${part.year}-${part.month}-${part.day}`;
}

export function addDays(date, days) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function showDate(date) {
  if (!date) return '';
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${date}T00:00:00Z`),
  );
}
