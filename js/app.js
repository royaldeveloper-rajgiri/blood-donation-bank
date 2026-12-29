(function () {
  'use strict';
  var L = window.BloodLogic;
  var $ = function (id) { return document.getElementById(id); };
  function load(key) {
    try {
      var value = JSON.parse(localStorage.getItem(key));
      return Array.isArray(value) ? value : [];
    } catch (e) { return []; }
  }
  function save(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  ['country', 'pcountry'].forEach(function (id) {
    L.COUNTRIES.forEach(function (c) {
      var o = document.createElement('option');
      o.value = c.code; o.textContent = c.name + ' (' + c.code + ', ' + c.digits + ' digits)';
      $(id).appendChild(o);
    });
  });
  L.DONATION_TYPES.forEach(function (t) { var o = document.createElement('option'); o.value = t; o.textContent = t; $('donationType').appendChild(o); });
  ['group', 'need', 'pgroup'].forEach(function (id) {
    L.GROUPS.forEach(function (g) { var o = document.createElement('option'); o.value = g; o.textContent = g; $(id).appendChild(o); });
  });
  function renderStats() {
    var value = L.stats(load('bloodDonors'), load('bloodRequests'));
    $('stats').textContent = value.donors + ' donors registered · ' + value.ready + ' ready to donate · ' + value.openRequests + ' requests still needed';
  }
  function renderDonors() {
    var donors = L.searchDonors(load('bloodDonors'), $('q').value, $('need').value, null, $('readyOnly').checked);
    $('donors').innerHTML = donors.length ? donors.map(function (d) {
      var nextDate = L.nextEligibleDate(d.lastDonation);
      var status = d.eligible ? '<span class="ok">Ready to donate</span>' :
        '<span class="wait">Can donate after ' + esc(nextDate || '90 days') + '</span>';
      return '<div class="row"><span class="badge">' + esc(d.group) + '</span> <strong>' + esc(d.name) +
        '</strong><br>Wants to donate: ' + esc(d.donationType || 'Whole blood') + '<br>' + esc(d.city) + ' · <a href="tel:' + esc(d.phone) + '">' + esc(d.phone) + '</a><br>' + status +
        '<br><button class="small" data-remove-donor="' + esc(d.phone) + '">Cancel my donation &amp; remove my information</button></div>';
    }).join('') : '<p>No donor found yet.</p>';
    renderStats();
  }
  function renderRequests() {
    var list = load('bloodRequests');
    $('requests').innerHTML = list.length ? list.map(function (r, index) {
      var status = r.fulfilled ? '<span class="ok">Fulfilled</span>' : '<span class="wait">Still needed</span>';
      var toggleText = r.fulfilled ? 'Reopen request' : 'Mark fulfilled';
      return '<div class="row"><span class="badge">' + esc(r.group) + '</span> <strong>' + esc(r.name) +
        '</strong>' + (r.created ? ' <span class="note">(' + esc(r.created) + ')</span>' : '') + '<br>' + esc(r.city) + ' · <a href="tel:' + esc(r.phone) + '">' + esc(r.phone) + '</a><br>' + status +
        '<br><button class="small" data-toggle-request="' + index + '">' + toggleText + '</button> ' +
        '<button class="small" data-remove-request="' + index + '">Delete</button></div>';
    }).join('') : '<p>No open request.</p>';
    renderStats();
  }
  $('add').onclick = function () {
    var donor = { name: $('name').value.trim(), group: $('group').value, phone: $('phone').value.trim(),
      city: $('city').value.trim(), lastDonation: $('last').value || null, country: $('country').value, donationType: $('donationType').value };
    var errors = L.validateDonor(donor);
    if (errors.length) { $('msg').textContent = errors[0]; return; }
    var donors = load('bloodDonors');
    var full = L.fullPhone(donor.phone, donor.country);
    // One phone can be shared by family: only the same person twice is a duplicate.
    if (donors.some(function (d) { return d.phone === full && String(d.name || '').toLowerCase() === donor.name.toLowerCase(); })) { $('msg').textContent = 'This donor is already registered with this mobile.'; return; }
    donor.phone = full; donors.push(donor); save('bloodDonors', donors);
    $('msg').textContent = 'Thank you. You are registered as a donor.';
    ['name','group','phone','city','last'].forEach(function (id) { $(id).value = ''; });
    $('country').selectedIndex = 0; $('donationType').selectedIndex = 0;
    renderDonors();
  };
  $('addReq').onclick = function () {
    var req = { name: $('pname').value.trim(), group: $('pgroup').value, city: $('pcity').value.trim(),
      phone: $('pphone').value.trim(), country: $('pcountry').value, fulfilled: false, created: new Date().toISOString().slice(0, 10) };
    var errors = L.validateRequest(req);
    if (errors.length) { $('reqMsg').textContent = errors[0]; return; }
    req.phone = L.fullPhone(req.phone, req.country); var list = load('bloodRequests'); list.unshift(req); save('bloodRequests', list);
    $('reqMsg').textContent = 'Request added.';
    ['pname','pgroup','pcity','pphone'].forEach(function (id) { $(id).value = ''; }); $('pcountry').selectedIndex = 0;
    renderRequests();
  };
  // Sample donors are fake, only to show how search and ready status look.
  $('sample').onclick = function () {
    var samples = [
      { name: 'Sample Donor One', group: 'O-', donationType: 'Whole blood', phone: '+919000000001', city: 'Gorakhpur', lastDonation: null },
      { name: 'Sample Donor Two', group: 'A+', donationType: 'Plasma', phone: '+919000000002', city: 'Gorakhpur', lastDonation: null }
    ];
    var donors = load('bloodDonors');
    samples.forEach(function (sample) {
      var exists = donors.some(function (d) { return d.phone === sample.phone; });
      if (!exists) donors.push(sample);
    });
    save('bloodDonors', donors);
    $('msg').textContent = 'Sample donors added. You can remove them any time.';
    renderDonors();
  };
  document.onclick = function (event) {
    var removePhone = event.target.getAttribute('data-remove-donor');
    var toggleIndex = event.target.getAttribute('data-toggle-request');
    var removeIndex = event.target.getAttribute('data-remove-request');
    if (removePhone) {
      // A donor who changed their mind can cancel and clear their own information.
      if (!window.confirm('Cancel your donation and remove your information from this list?')) return;
      var donors = load('bloodDonors').filter(function (d) { return d.phone !== removePhone; });
      save('bloodDonors', donors); renderDonors();
      $('msg').textContent = 'Your donation is cancelled and your information is removed.';
    }
    if (toggleIndex !== null) {
      var list = load('bloodRequests');
      if (list[toggleIndex]) list[toggleIndex].fulfilled = !list[toggleIndex].fulfilled;
      save('bloodRequests', list); renderRequests();
    }
    if (removeIndex !== null) {
      var requests = load('bloodRequests');
      requests.splice(Number(removeIndex), 1);
      save('bloodRequests', requests); renderRequests();
    }
  };
  $('exportData').onclick = function () {
    var data = { donors: load('bloodDonors'), requests: load('bloodRequests') };
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'blood-donation-bank-data.json'; a.click();
    URL.revokeObjectURL(a.href);
  };
  $('importData').onchange = function () {
    var file = $('importData').files[0]; if (!file) return;
    file.text().then(function (text) {
      try {
        var data = JSON.parse(text);
        if (Array.isArray(data.donors)) save('bloodDonors', data.donors);
        if (Array.isArray(data.requests)) save('bloodRequests', data.requests);
        renderDonors(); renderRequests();
        $('msg').textContent = 'Data file imported.';
      } catch (e) { $('msg').textContent = 'That file could not be read.'; }
    });
  };
  $('clearForm').onclick = function () {
    ['name','group','phone','city','last'].forEach(function (id) { $(id).value = ''; });
    $('country').selectedIndex = 0; $('donationType').selectedIndex = 0;
    $('msg').textContent = 'Form cleared.';
  };
  $('q').oninput = renderDonors; $('need').onchange = renderDonors; $('readyOnly').onchange = renderDonors;
  renderDonors(); renderRequests();
})();
