/* POIENCE enquiry form: dynamic fields, validation, safe submission to the Google Apps Script endpoint. */
(function () {
  'use strict';
  var cfg = window.POIENCE_CONFIG || {};
  var tel = cfg.PHONE_TEL || '+919940423352', wa = cfg.WHATSAPP || '919940423352';

  var form = document.querySelector('[data-enquiry]');
  if (!form) return;
  var typeSel = form.elements.type, rel = form.elements.relationship;
  var status = form.querySelector('.form__status');
  var btn = form.querySelector('button[type="submit"]');
  var started = Date.now(), sending = false;
  var key = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2);
  var OWNER = ['owner-registration', 'property-assessment', 'property-management', 'support-owner'];
  var TENANT = ['tenant-home', 'notice-period', 'earn-while-you-exit', 'support-tenant'];

  function relValue() { return (Array.prototype.find.call(rel, function (r) { return r.checked; }) || {}).value === 'Existing customer' ? 'existing' : 'new'; }
  function filterTypes() {
    var r = relValue();
    Array.prototype.forEach.call(typeSel.options, function (o) {
      if (!o.value) return;
      var on = o.getAttribute('data-rel') === r; o.hidden = !on; o.disabled = !on;
    });
    Array.prototype.forEach.call(typeSel.querySelectorAll('optgroup'), function (g) { var on = g.getAttribute('data-rel') === r; g.hidden = !on; g.disabled = !on; });
    var cur = typeSel.options[typeSel.selectedIndex];
    if (cur && cur.value && cur.getAttribute('data-rel') !== r) typeSel.value = '';
  }
  function apply() {
    var t = typeSel.value;
    form.querySelectorAll('[data-for]').forEach(function (el) {
      var on = !!t && el.getAttribute('data-for').split(' ').indexOf(t) > -1;
      el.hidden = !on;
      el.querySelectorAll('input, select, textarea').forEach(function (c) { c.disabled = !on; });
    });
    var label = { 'support-owner': 'Send to Support', 'support-tenant': 'Send to Support' }[t] || 'Send Enquiry';
    btn.querySelector('.btn__label').textContent = label;
  }
  Array.prototype.forEach.call(rel, function (r) { r.addEventListener('change', function () { filterTypes(); apply(); }); });
  typeSel.addEventListener('change', apply);

  /* ----- prefill from the page that sent the visitor here ----- */
  var q = new URLSearchParams(location.search);
  var pt = q.get('type');
  if (pt) {
    var opt = Array.prototype.find.call(typeSel.options, function (o) { return o.value === pt; });
    if (opt) { if (opt.getAttribute('data-rel') === 'existing') form.querySelector('#rel-ex').checked = true; filterTypes(); typeSel.value = pt; }
  }
  filterTypes(); apply();
  var cat = q.get('category'), role = q.get('role');
  function pre(name, val) { var f = form.elements[name]; if (!f || !val) return; Array.prototype.forEach.call(f.options || [], function (o) { if (o.value === val || o.text === val) f.value = o.value; }); }
  if (cat) { pre('maint_category', cat); pre('product_category', cat); }
  if (role) pre('role', role === 'tenant' ? 'Tenant' : 'Property owner');
  var today = new Date().toISOString().slice(0, 10);
  form.querySelectorAll('input[type="date"]').forEach(function (d) { d.min = today; });

  /* ----- helpers ----- */
  function show(msg, kind) {
    status.hidden = false; status.className = 'form__status full ' + (kind || '');
    status.innerHTML = msg; status.focus();
  }
  function contactLine() { return 'You can also <a href="tel:' + tel + '">call us</a> or <a href="https://wa.me/' + wa + '" target="_blank" rel="noopener">message us on WhatsApp</a>.'; }
  function bad(el, msg) { el.setCustomValidity(msg); el.reportValidity(); el.addEventListener('input', function f() { el.setCustomValidity(''); el.removeEventListener('input', f); }); }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sending) return;
    status.hidden = true;
    var m = form.elements.mobile, em = form.elements.email;
    m.setCustomValidity(''); em.setCustomValidity('');
    var digits = m.value.replace(/\D/g, '');
    if (!form.checkValidity()) { form.reportValidity(); return; }
    if (!/^[+0-9()\s-]+$/.test(m.value) || digits.length < 10 || digits.length > 13) { bad(m, 'Enter a valid mobile number (10 to 13 digits).'); return; }
    if (em.value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em.value)) { bad(em, 'Enter a valid email address.'); return; }
    if (form.elements.website.value) { show('Thank you.', 'ok'); return; }                       /* honeypot: bots only */
    if (Date.now() - started < 2500) { show('Please take a moment to review your details, then send again.', 'err'); return; }
    var url = cfg.ENQUIRY_ENDPOINT;
    if (!url) { show('Online enquiries are not switched on yet, so your message has <strong>not</strong> been sent. ' + contactLine(), 'err'); return; }

    var data = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name || el.disabled || el.type === 'submit' || el.name === 'website') return;
      if (el.type === 'radio' && !el.checked) return;
      data[el.name] = el.type === 'checkbox' ? el.checked : String(el.value).trim();
    });
    var t = data.type;
    if (!data.role) data.role = OWNER.indexOf(t) > -1 ? 'Property owner' : TENANT.indexOf(t) > -1 ? 'Tenant' : 'Other';
    data.key = key; data.page = location.pathname.split('/').pop() || 'enquiry.html'; data.elapsed = Date.now() - started;

    sending = true; btn.disabled = true; btn.setAttribute('aria-busy', 'true');
    var label = btn.querySelector('.btn__label'), old = label.textContent; label.textContent = 'Sending…';
    var ctl = window.AbortController ? new AbortController() : null, to = setTimeout(function () { ctl && ctl.abort(); }, 20000);
    fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data), signal: ctl ? ctl.signal : undefined, redirect: 'follow' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        clearTimeout(to);
        if (j && j.ok) {
          if (window.POIENCE_track) window.POIENCE_track('enquiry_submitted', { enquiry_type: t });
          location.href = 'thank-you.html';
        } else { throw new Error((j && j.error) || 'rejected'); }
      })
      .catch(function (err) {
        clearTimeout(to); sending = false; btn.disabled = false; btn.removeAttribute('aria-busy'); label.textContent = old;
        show('We could not send your enquiry just now, so please try again. ' + contactLine(), 'err');
      });
  });
})();
