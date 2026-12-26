import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addDays, dayIn, showDate } from '../lib/config.js';

test('today depends on where the person is', () => {
  const moment = new Date('2026-12-31T20:00:00Z');
  assert.equal(dayIn('America/Los_Angeles', moment), '2026-12-31');
  assert.equal(dayIn('Europe/London', moment), '2026-12-31');
  assert.equal(dayIn('Asia/Kolkata', moment), '2027-01-01');
  assert.equal(dayIn('Pacific/Auckland', moment), '2027-01-01');
});

test('adding days crosses months, years and clock changes', () => {
  assert.equal(addDays('2026-12-28', 7), '2027-01-04');
  assert.equal(addDays('2028-02-28', 1), '2028-02-29');
  assert.equal(addDays('2026-03-28', 2), '2026-03-30');
});

test('dates are shown with a year', () => assert.equal(showDate('2026-12-26'), '26 Dec 2026'));
