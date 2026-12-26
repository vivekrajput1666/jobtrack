import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clean, validDate } from '../lib/text.js';

test('validDate accepts only real calendar days', () => {
  assert.ok(validDate('2026-12-26'));
  assert.ok(validDate('2028-02-29'));
  for (const bad of ['2026-02-30', '0000-01-01', '0001-01-01', '9999-01-01', '2026-1-1', '', 'today']) {
    assert.equal(validDate(bad), false, bad);
  }
});

test('clean removes what the database would refuse', () => {
  assert.equal(clean('  a\u0000b  ', 10), 'ab');
  assert.ok(clean('ab😀', 3).isWellFormed());
  assert.equal(clean(null, 5), '');
});
