/* Book a demo: sends the form to KhumoStax (app.khumostax.co.za). If that can't be reached, offers an email with the details filled in. */
(function () {
  var API = 'https://app.khumostax.co.za/api/public/demo-request';
  var EMAIL = 'reamogetswe@matsheledata.co.za';
  var form = document.getElementById('demo-form');
  if (!form) return;
  var started = Date.now();
  var err = form.querySelector('.err');
  function val(n) { var el = form.elements[n]; return el ? (el.type === 'checkbox' ? el.checked : el.value.trim()) : ''; }
  function mailto(d) {
    var body = 'Name: ' + d.name + '\nCompany: ' + d.company + '\nEmail: ' + d.email + '\nPhone: ' + (d.phone || '') +
      '\nPeople in the business: ' + (d.company_size || '') + '\nInterested in: ' + d.interest + '\nBest time: ' + (d.preferred_time || 'Any time') + '\n\n' + (d.message || '');
    return 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Demo request: ' + d.company) + '&body=' + encodeURIComponent(body);
  }
  function show(msg, field, link) {
    form.querySelectorAll('[aria-invalid]').forEach(function (e) { e.removeAttribute('aria-invalid'); });
    if (field && form.elements[field]) { form.elements[field].setAttribute('aria-invalid', 'true'); form.elements[field].focus(); }
    err.textContent = msg;
    if (link) { var a = document.createElement('a'); a.href = link; a.textContent = 'Email us your request instead'; err.appendChild(document.createTextNode(' ')); err.appendChild(a); }
    err.hidden = false;
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    err.hidden = true;
    var d = { name: val('name'), company: val('company'), email: val('email'), phone: val('phone'), company_size: val('company_size'),
      interest: val('interest') || 'KhumoStax', preferred_time: val('preferred_time'), message: val('message'), consent: val('consent'),
      website: val('website'), source: form.dataset.source || 'website', started_at: started };
    if (d.name.length < 2) return show('Please enter your name', 'name');
    if (d.company.length < 2) return show('Please enter your company name', 'company');
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(d.email)) return show('Please enter a valid email address', 'email');
    if (!d.consent) return show('Please agree that we may contact you about your demo', 'consent');
    var btn = form.querySelector('button'); btn.disabled = true; btn.textContent = 'Sending…';
    fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (!res.ok) throw { msg: res.j.error, field: res.j.field };
        var box = document.createElement('div'); box.className = 'dform dsent'; box.setAttribute('role', 'status');
        box.innerHTML = '<div class="tick" aria-hidden="true">✓</div><h3></h3><p></p>';
        box.querySelector('h3').textContent = 'Thank you, ' + d.name.split(' ')[0];
        box.querySelector('p').textContent = "We'll contact you within one working day to set a time. A confirmation is on its way to " + d.email + '.';
        form.replaceWith(box);
      })
      .catch(function (x) {
        btn.disabled = false; btn.textContent = 'Book my demo';
        if (x && x.msg) return show(x.msg, x.field, x.field ? null : mailto(d));
        show("We couldn't send your request just now.", null, mailto(d));
      });
  });
})();
