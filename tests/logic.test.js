const test = require('node:test');
const assert = require('node:assert');
const L = require('../js/logic.js');

test('phone validation', () => {
  assert.equal(L.isValidPhone('9876543210'), true);
  assert.equal(L.isValidPhone('12345'), false);
});
test('90 day eligibility', () => {
  assert.equal(L.isEligible(null), true);
  assert.equal(L.isEligible('2026-01-01', '2026-03-01'), false);
  assert.equal(L.isEligible('2026-01-01', '2026-04-01'), true);
});
test('next eligible date', () => assert.equal(L.nextEligibleDate('2026-01-01'), '2026-04-01'));
test('O negative can give to everyone', () => {
  const donors = [{ group: 'O-' }, { group: 'AB+' }];
  assert.equal(L.compatibleDonors(donors, 'A+').length, 1);
});
test('search by city and group', () => {
  const donors = [
    { name: 'Asha', group: 'B+', phone: '9876543210', city: 'Gorakhpur', lastDonation: null },
    { name: 'Ravi', group: 'O+', phone: '9876543211', city: 'Lucknow', lastDonation: null }
  ];
  assert.equal(L.searchDonors(donors, 'gorakhpur', 'B+').length, 1);
});
test('search finds compatible donors, exact group first', () => {
  const donors = [
    { name: 'Universal', group: 'O-', phone: '9876543210', city: 'Gorakhpur', lastDonation: null },
    { name: 'Exact', group: 'A+', phone: '9876543211', city: 'Gorakhpur', lastDonation: null },
    { name: 'Other', group: 'B+', phone: '9876543212', city: 'Gorakhpur', lastDonation: null }
  ];
  const found = L.searchDonors(donors, '', 'A+');
  assert.equal(found.length, 2);
  assert.equal(found[0].group, 'A+');
  assert.equal(found[1].group, 'O-');
});
test('ready donors come before waiting donors', () => {
  const donors = [
    { name: 'Waiting', group: 'A+', phone: '9876543210', city: 'Gorakhpur', lastDonation: '2026-12-01' },
    { name: 'Ready', group: 'O-', phone: '9876543211', city: 'Gorakhpur', lastDonation: null }
  ];
  const found = L.searchDonors(donors, '', 'A+', '2026-12-29');
  assert.equal(found[0].name, 'Ready');
  assert.equal(found[0].eligible, true);
  assert.equal(found[1].eligible, false);
});
test('donor validation', () => {
  assert.equal(L.validateDonor({ name: '', group: 'X', phone: '1', city: '' }).length, 4);
  assert.equal(L.validateDonor({ name: 'Asha', group: 'B+', phone: '9876543210', city: 'Gorakhpur' }).length, 0);
});
test('last donation date cannot be in the future', () => {
  const donor = { name: 'Asha', group: 'B+', phone: '9876543210', city: 'Gorakhpur', lastDonation: '2026-12-30' };
  assert.deepEqual(L.validateDonor(donor, '2026-12-29'), ['Last donation date cannot be in the future']);
  donor.lastDonation = '2026-12-29';
  assert.equal(L.validateDonor(donor, '2026-12-29').length, 0);
  donor.lastDonation = 'not-a-date';
  assert.deepEqual(L.validateDonor(donor, '2026-12-29'), ['Enter a valid last donation date']);
});
test('ready only filter hides waiting donors', () => {
  const donors = [
    { name: 'Waiting', group: 'A+', phone: '9876543210', city: 'Gorakhpur', lastDonation: '2026-12-01' },
    { name: 'Ready', group: 'A+', phone: '9876543211', city: 'Gorakhpur', lastDonation: null }
  ];
  const found = L.searchDonors(donors, '', 'A+', '2026-12-29', true);
  assert.equal(found.length, 1);
  assert.equal(found[0].name, 'Ready');
});
test('invalid stored date does not break eligibility', () => {
  assert.equal(L.isEligible('not-a-date', '2026-12-29'), false);
  assert.equal(L.nextEligibleDate('not-a-date'), null);
});
test('search handles broken stored data', () => {
  assert.deepEqual(L.searchDonors('broken', '', ''), []);
  assert.equal(L.searchDonors([null, { name: 'Asha', group: 'B+', phone: '9876543210', city: 'Gorakhpur' }], '', '').length, 1);
});
test('request validation', () => {
  assert.equal(L.validateRequest({ name: '', group: 'X', city: '', phone: '1' }).length, 4);
  assert.equal(L.validateRequest({ name: 'Patient', group: 'A+', city: 'Gorakhpur', phone: '9876543210' }).length, 0);
});

test('stats counts donors, ready donors and open requests safely', () => {
  const value = L.stats(
    [{ lastDonation: null }, { lastDonation: '2026-12-01' }, null],
    [{ fulfilled: false }, { fulfilled: true }, 'bad'],
    '2026-12-29'
  );
  assert.deepEqual(value, { donors: 2, ready: 1, openRequests: 1 });
  assert.deepEqual(L.stats(null, null), { donors: 0, ready: 0, openRequests: 0 });
});

test('country selection validates each country mobile length', () => {
  assert.equal(L.isValidPhone('9876543210', '+91'), true);
  assert.equal(L.isValidPhone('01712345678', '+880'), true);
  assert.equal(L.isValidPhone('0171234567', '+880'), false);
  assert.equal(L.isValidPhone('9876543210', '+880'), false);
  assert.equal(L.fullPhone('01712345678', '+880'), '+8801712345678');
  assert.equal(L.validateDonor({ name: 'A', group: 'O+', phone: '01712345678', city: 'Dhaka', country: '+880' }).length, 0);
});

test('donor states what they want to donate', () => {
  const base = { name: 'A', group: 'O+', phone: '9876543210', city: 'Gorakhpur', country: '+91' };
  assert.equal(L.validateDonor({ ...base, donationType: 'Plasma' }).length, 0);
  assert.equal(L.validateDonor({ ...base, donationType: 'Money' }).length, 1);
});
