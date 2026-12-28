// Small helpers kept separate so they can be tested without the page.
(function (global) {
  'use strict';
  var GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
  // Who can receive from whom. Kept simple on purpose.
  var CAN_GIVE_TO = {
    'O-': GROUPS,
    'O+': ['O+', 'A+', 'B+', 'AB+'],
    'A-': ['A-', 'A+', 'AB-', 'AB+'],
    'A+': ['A+', 'AB+'],
    'B-': ['B-', 'B+', 'AB-', 'AB+'],
    'B+': ['B+', 'AB+'],
    'AB-': ['AB-', 'AB+'],
    'AB+': ['AB+']
  };
  function isValidPhone(phone) { return /^[6-9]\d{9}$/.test(String(phone || '').trim()); }
  function daysBetween(a, b) { return Math.floor((new Date(b) - new Date(a)) / 86400000); }
  // A donor can give again after 90 days. No date means first time.
  function isEligible(lastDonation, today) {
    if (!lastDonation) return true;
    return daysBetween(lastDonation, today || new Date()) >= 90;
  }
  function nextEligibleDate(lastDonation) {
    if (!lastDonation) return null;
    var d = new Date(lastDonation); d.setDate(d.getDate() + 90);
    return d.toISOString().slice(0, 10);
  }
  function compatibleDonors(donors, neededGroup) {
    return donors.filter(function (d) {
      return (CAN_GIVE_TO[d.group] || []).indexOf(neededGroup) !== -1;
    });
  }
  function searchDonors(donors, query, group, today) {
    var q = String(query || '').toLowerCase();
    return donors.filter(function (d) {
      var matchText = !q || d.name.toLowerCase().indexOf(q) !== -1 || d.city.toLowerCase().indexOf(q) !== -1 || d.phone.indexOf(q) !== -1;
      var matchGroup = !group || d.group === group;
      return matchText && matchGroup;
    }).map(function (d) {
      var copy = Object.assign({}, d);
      copy.eligible = isEligible(d.lastDonation, today);
      return copy;
    });
  }
  function validateDonor(d) {
    var errors = [];
    if (!d.name || !d.name.trim()) errors.push('Name is required');
    if (GROUPS.indexOf(d.group) === -1) errors.push('Select a blood group');
    if (!isValidPhone(d.phone)) errors.push('Enter a 10 digit mobile number');
    if (!d.city || !d.city.trim()) errors.push('City is required');
    return errors;
  }
  var api = { GROUPS: GROUPS, isValidPhone: isValidPhone, isEligible: isEligible, nextEligibleDate: nextEligibleDate, compatibleDonors: compatibleDonors, searchDonors: searchDonors, validateDonor: validateDonor };
  if (typeof module !== 'undefined') module.exports = api;
  global.BloodLogic = api;
})(typeof window !== 'undefined' ? window : globalThis);
