import assert from 'node:assert/strict';
import test from 'node:test';
import { isOwner } from '../lib/text.js';

const me = { email: 'me@example.com', is_guest: false, verified: true };

test('only the confirmed owner opens the admin page', () => {
  assert.equal(isOwner(me, ' Me@Example.com '), true);
  assert.equal(isOwner({ ...me, verified: false }, 'me@example.com'), false);
  assert.equal(isOwner({ ...me, is_guest: true }, 'me@example.com'), false);
  assert.equal(isOwner({ ...me, email: 'other@example.com' }, 'me@example.com'), false);
  assert.equal(isOwner(null, 'me@example.com'), false);
});

test('with no owner set, nobody gets in', () => {
  for (const setting of [undefined, '', '  ']) {
    assert.equal(isOwner(me, setting), false);
    assert.equal(isOwner({ ...me, email: null }, setting), false);
    assert.equal(isOwner({ ...me, email: '' }, setting), false);
  }
});
