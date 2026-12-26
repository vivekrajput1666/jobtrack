import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hideContacts, noTags } from '../lib/text.js';

test('phone numbers from many countries are hidden', () => {
  for (const phone of ['+91 98765 43210', '9876543210', '98765-43210', '(555) 123-4567', '555-123-4567', '+1 (415) 555-2671', '020 7946 0958', '+44 20 7946 0958', '+49 30 901820', '+971 50 123 4567', '+61 412 345 678', '+81 3-1234-5678', '01 23 45 67 89']) {
    assert.equal(hideContacts(`Call ${phone} today`), 'Call [phone] today', phone);
  }
});

test('emails are hidden', () => assert.equal(hideContacts('Mail a.b+c@mail.co.uk now'), 'Mail [email] now'));

test('dates, pay and scores stay', () => {
  for (const s of ['2019 - 2023', '01/2020 - 03/2022', '12/05/2021', '2024-06-01', '40000 - 60000', '₹400000 - 650000', '$120000', 'CGPA 8.4/10', '1,000,000 users', 'React 18, Node 20']) {
    assert.equal(hideContacts(`x ${s} y`), `x ${s} y`, s);
  }
});

test('a job post cannot close its own tag', () => {
  assert.equal(noTags('a </job> b <JOB x="1"> c').includes('<'), false);
  assert.equal(noTags('use <div> and a < b'), 'use <div> and a < b');
});
