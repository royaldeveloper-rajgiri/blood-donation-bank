// Small helpers kept separate so they can be tested without the page.
(function (global) {
  'use strict';
  var DONATION_TYPES = ['Whole blood', 'Plasma', 'Platelets', 'Red blood cells'];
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
  // Country selection: each country has its own mobile length and pattern.
  var COUNTRIES = [
    { code: '+91', name: 'India', digits: 10, pattern: /^[6-9]\d{9}$/ },
    { code: '+880', name: 'Bangladesh', digits: 11, pattern: /^01[3-9]\d{8}$/ },
    { code: '+92', name: 'Pakistan', digits: 10, pattern: /^3\d{9}$/ },
    { code: '+977', name: 'Nepal', digits: 10, pattern: /^9[678]\d{8}$/ },
    { code: '+94', name: 'Sri Lanka', digits: 9, pattern: /^7\d{8}$/ },
    { code: '+971', name: 'UAE', digits: 9, pattern: /^5\d{8}$/ },
    { code: '+966', name: 'Saudi Arabia', digits: 9, pattern: /^5\d{8}$/ },
    { code: '+1', name: 'USA / Canada', digits: 10, pattern: /^[2-9]\d{9}$/ },
    { code: '+44', name: 'UK', digits: 10, pattern: /^7\d{9}$/ }
  ];
  function countryByCode(code) {
    for (var i = 0; i < COUNTRIES.length; i++) if (COUNTRIES[i].code === code) return COUNTRIES[i];
    return COUNTRIES[0];
  }
  function isValidPhone(phone, countryCode) {
    return countryByCode(countryCode).pattern.test(String(phone || '').trim());
  }
  function fullPhone(phone, countryCode) {
    var local = String(phone || '').trim(); if (local.charAt(0) === '0') local = local.slice(1);
    return countryByCode(countryCode).code + local;
  }
  function daysBetween(a, b) { return Math.floor((new Date(b) - new Date(a)) / 86400000); }
  // A donor can give again after 90 days. No date means first time.
  function isEligible(lastDonation, today) {
    if (!lastDonation) return true;
    if (isNaN(new Date(lastDonation).getTime())) return false;
    return daysBetween(lastDonation, today || new Date()) >= 90;
  }
  function nextEligibleDate(lastDonation) {
    if (!lastDonation || isNaN(new Date(lastDonation).getTime())) return null;
    var d = new Date(lastDonation); d.setDate(d.getDate() + 90);
    return d.toISOString().slice(0, 10);
  }
  function compatibleDonors(donors, neededGroup) {
    return donors.filter(function (d) {
      return (CAN_GIVE_TO[d.group] || []).indexOf(neededGroup) !== -1;
    });
  }
  function searchDonors(donors, query, group, today, readyOnly) {
    if (!Array.isArray(donors)) return [];
    var q = String(query || '').toLowerCase();
    var found = donors.filter(function (d) {
      if (!d || typeof d !== 'object') return false;
      var matchText = !q || String(d.name || '').toLowerCase().indexOf(q) !== -1 ||
        String(d.city || '').toLowerCase().indexOf(q) !== -1 || String(d.phone || '').indexOf(q) !== -1;
      // A needed group matches every donor who can give to it, not only the exact group.
      var matchGroup = !group || (CAN_GIVE_TO[d.group] || []).indexOf(group) !== -1;
      return matchText && matchGroup;
    }).map(function (d) {
      var copy = Object.assign({}, d);
      copy.eligible = isEligible(d.lastDonation, today);
      return copy;
    });
    if (readyOnly) found = found.filter(function (d) { return d.eligible; });
    // Ready donors first, then the exact group before other compatible groups.
    found.sort(function (a, b) {
      if (a.eligible !== b.eligible) return a.eligible ? -1 : 1;
      if (group && (a.group === group) !== (b.group === group)) return a.group === group ? -1 : 1;
      return 0;
    });
    return found;
  }
  // Local YYYY-MM-DD text, so today never looks like a future date.
  function dateText(value) {
    if (typeof value === 'string') return value.slice(0, 10);
    var d = value || new Date();
    var month = String(d.getMonth() + 1); if (month.length === 1) month = '0' + month;
    var day = String(d.getDate()); if (day.length === 1) day = '0' + day;
    return d.getFullYear() + '-' + month + '-' + day;
  }
  function validateDonor(d, today) {
    var errors = [];
    if (!d.name || !d.name.trim()) errors.push('Name is required');
    if (GROUPS.indexOf(d.group) === -1) errors.push('Select a blood group');
    if (d.donationType && DONATION_TYPES.indexOf(d.donationType) === -1) errors.push('Select what you want to donate');
    if (!isValidPhone(d.phone, d.country)) errors.push('Enter a valid ' + countryByCode(d.country).digits + ' digit mobile number for ' + countryByCode(d.country).name);
    if (!d.city || !d.city.trim()) errors.push('City is required');
    if (d.lastDonation) {
      if (isNaN(new Date(d.lastDonation).getTime())) errors.push('Enter a valid last donation date');
      else if (String(d.lastDonation).slice(0, 10) > dateText(today)) errors.push('Last donation date cannot be in the future');
    }
    return errors;
  }
  function validateRequest(r) {
    var errors = [];
    if (!r.name || !r.name.trim()) errors.push('Patient name is required');
    if (GROUPS.indexOf(r.group) === -1) errors.push('Select the blood group needed');
    if (!r.city || !r.city.trim()) errors.push('Hospital or city is required');
    if (!isValidPhone(r.phone, r.country)) errors.push('Enter a valid ' + countryByCode(r.country).digits + ' digit contact mobile number for ' + countryByCode(r.country).name);
    return errors;
  }
  function stats(donors, requests, today) {
    var safeDonors = Array.isArray(donors) ? donors.filter(function (d) { return d && typeof d === 'object'; }) : [];
    var safeRequests = Array.isArray(requests) ? requests.filter(function (r) { return r && typeof r === 'object'; }) : [];
    return {
      donors: safeDonors.length,
      ready: safeDonors.filter(function (d) { return isEligible(d.lastDonation, today); }).length,
      openRequests: safeRequests.filter(function (r) { return !r.fulfilled; }).length
    };
  }
  var api = { GROUPS: GROUPS, DONATION_TYPES: DONATION_TYPES, COUNTRIES: COUNTRIES, countryByCode: countryByCode, fullPhone: fullPhone, isValidPhone: isValidPhone, isEligible: isEligible, nextEligibleDate: nextEligibleDate, compatibleDonors: compatibleDonors, searchDonors: searchDonors, validateDonor: validateDonor, validateRequest: validateRequest, stats: stats };
  if (typeof module !== 'undefined') module.exports = api;
  global.BloodLogic = api;
})(typeof window !== 'undefined' ? window : globalThis);
