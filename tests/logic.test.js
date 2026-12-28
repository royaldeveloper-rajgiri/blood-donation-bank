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
test('donor validation', () => {
  assert.equal(L.validateDonor({ name: '', group: 'X', phone: '1', city: '' }).length, 4);
  assert.equal(L.validateDonor({ name: 'Asha', group: 'B+', phone: '9876543210', city: 'Gorakhpur' }).length, 0);
});
