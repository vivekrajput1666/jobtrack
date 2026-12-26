// Small text checks with no imports, so "npm test" can run them on their own.

// The database refuses text with a null character or half an emoji in it.
export const clean = (value, max) =>
  String(value ?? '').replace(/\u0000/g, '').trim().slice(0, max).toWellFormed();

// A real calendar day as YYYY-MM-DD. "2026-02-30" and the year 0001 are not.
export function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < '1970-01-01' || value > '2100-12-31') return false;
  const time = Date.parse(value);
  return !Number.isNaN(time) && new Date(time).toISOString().slice(0, 10) === value;
}

const YEAR = /(?:19|20)\d{2}/g;

function looksLikePhone(s, before) {
  const digits = s.replace(/\D/g, '').length;
  if (digits < 8 || digits > 15) return false;
  if (/[$€£¥₹]\s*$/.test(before)) return false; // money
  if ((s.match(YEAR) ?? []).length >= 2) return false; // 2019 - 2023, 01/2020 - 03/2022
  if (/^\d{1,2}[/.-]\d{1,2}[/.-]\d{4}$/.test(s) || /^\d{4}[/.-]\d{1,2}[/.-]\d{1,2}$/.test(s)) return false; // one date
  if (/^\d{3,}00\s*[-–]\s*\d{3,}00$/.test(s)) return false; // a pay range such as 40000 - 60000
  return true;
}

// The AI never needs contact details, so they are removed before sending.
// Works on any country's numbers: a run of 8 to 15 digits, however it is spaced.
export function hideContacts(text) {
  return text
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '[email]')
    .replace(/(?<![\w.,])(?:\+|\()?\d[\d \t().\-–/]{5,}\d(?![\w%])/g, (s, at, all) =>
      looksLikePhone(s, all.slice(Math.max(0, at - 5), at)) ? '[phone]' : s,
    );
}

// Text from people goes inside tags in the prompt. Without this, a job post could close its own tag
// and pretend that the rest is an instruction.
export const noTags = (text) => text.replace(/<\s*\/?\s*(resume|job|email|answer|question)\b[^>]*>/gi, ' ');

// Only the owner opens /admin. The email must be confirmed, because anyone can type any
// address when they sign up. With no ADMIN_EMAIL set, nobody gets in.
export function isOwner(user, setting) {
  const owner = String(setting ?? '').trim().toLowerCase();
  return Boolean(owner && user && !user.is_guest && user.verified === true && user.email === owner);
}
