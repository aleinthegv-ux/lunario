import assert from 'node:assert/strict';
import {
  buildMonth,
  daysInMonth,
  easter,
  holidays,
  isoWeek,
  makeNoonDate,
} from './calendar.ts';

// 1. Leap year checks
assert.equal(daysInMonth(2028, 1), 29, '2028 Feb has 29 days');
assert.equal(daysInMonth(2027, 1), 28, '2027 Feb has 28 days');

// 2. 2027-01-01 is a Friday (dow === 5)
assert.equal(makeNoonDate(2027, 0, 1).getDay(), 5, '2027-01-01 is Friday');

// 3. ISO week numbers around Jan 2027
assert.equal(isoWeek(makeNoonDate(2027, 0, 1)), 53, '2027-01-01 is ISO week 53');
assert.equal(isoWeek(makeNoonDate(2027, 0, 4)), 1, '2027-01-04 is ISO week 1');

// 4. Easter Sunday dates
const e26 = easter(2026);
assert.equal(`${e26.getFullYear()}-${e26.getMonth() + 1}-${e26.getDate()}`, '2026-4-5');
const e27 = easter(2027);
assert.equal(`${e27.getFullYear()}-${e27.getMonth() + 1}-${e27.getDate()}`, '2027-3-28');
const e28 = easter(2028);
assert.equal(`${e28.getFullYear()}-${e28.getMonth() + 1}-${e28.getDate()}`, '2028-4-16');

// 5. Row counts
const feb2027 = buildMonth(2027, 1, 1);
assert.equal(feb2027.weeks.length, 4, 'February 2027 Monday-start has 4 rows');

const aug2027 = buildMonth(2027, 7, 1);
assert.equal(aug2027.weeks.length, 6, 'August 2027 Monday-start has 6 rows');

// 6. Holidays
const gb2027 = holidays('GB', 2027);
assert.ok(gb2027.has('2027-12-27'), '2027 GB includes Dec 27 substitute');
assert.ok(gb2027.has('2027-12-28'), '2027 GB includes Dec 28 substitute');

const it2027 = holidays('IT', 2027);
assert.equal(it2027.get('2027-03-29'), 'Pasquetta', '2027 IT includes Pasquetta on Mar 29');

console.log('ok');
