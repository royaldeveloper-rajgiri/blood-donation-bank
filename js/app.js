(function () {
  'use strict';
  var L = window.BloodLogic;
  var $ = function (id) { return document.getElementById(id); };
  function load(key) { try { return JSON.parse(localStorage.getItem(key)) || []; } catch (e) { return []; } }
  function save(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  ['group', 'need', 'pgroup'].forEach(function (id) {
    L.GROUPS.forEach(function (g) { var o = document.createElement('option'); o.value = g; o.textContent = g; $(id).appendChild(o); });
  });
  function renderDonors() {
    var donors = L.searchDonors(load('bloodDonors'), $('q').value, $('need').value);
    $('donors').innerHTML = donors.length ? donors.map(function (d) {
      var status = d.eligible ? '<span class="ok">Ready to donate</span>' :
        '<span class="wait">Can donate after ' + esc(L.nextEligibleDate(d.lastDonation)) + '</span>';
      return '<div class="row"><span class="badge">' + esc(d.group) + '</span> <strong>' + esc(d.name) +
        '</strong><br>' + esc(d.city) + ' · <a href="tel:' + esc(d.phone) + '">' + esc(d.phone) + '</a><br>' + status + '</div>';
    }).join('') : '<p>No donor found yet.</p>';
  }
  function renderRequests() {
    var list = load('bloodRequests');
    $('requests').innerHTML = list.length ? list.map(function (r) {
      return '<div class="row"><span class="badge">' + esc(r.group) + '</span> <strong>' + esc(r.name) +
        '</strong><br>' + esc(r.city) + ' · <a href="tel:' + esc(r.phone) + '">' + esc(r.phone) + '</a></div>';
    }).join('') : '<p>No open request.</p>';
  }
  $('add').onclick = function () {
    var donor = { name: $('name').value.trim(), group: $('group').value, phone: $('phone').value.trim(),
      city: $('city').value.trim(), lastDonation: $('last').value || null };
    var errors = L.validateDonor(donor);
    if (errors.length) { $('msg').textContent = errors[0]; return; }
    var donors = load('bloodDonors');
    if (donors.some(function (d) { return d.phone === donor.phone; })) { $('msg').textContent = 'This mobile is already registered.'; return; }
    donors.push(donor); save('bloodDonors', donors);
    $('msg').textContent = 'Thank you. You are registered as a donor.';
    ['name','phone','city','last'].forEach(function (id) { $(id).value = ''; });
    renderDonors();
  };
  $('addReq').onclick = function () {
    var req = { name: $('pname').value.trim(), group: $('pgroup').value, city: $('pcity').value.trim(), phone: $('pphone').value.trim() };
    if (!req.name || !req.group || !req.city || !L.isValidPhone(req.phone)) { alert('Please fill the request properly.'); return; }
    var list = load('bloodRequests'); list.unshift(req); save('bloodRequests', list); renderRequests();
  };
  $('q').oninput = renderDonors; $('need').onchange = renderDonors;
  renderDonors(); renderRequests();
})();
