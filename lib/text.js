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
