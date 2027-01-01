/* app.js — hash router and auth pages (login / register). */
var APP = (function () {
  var E = UI.esc, I = UI.icon;
  function render() {
    var hash = location.hash || '#/';
    var parts = hash.replace(/^#\//, '').split('?');
    var seg = parts[0].split('/').filter(Boolean).map(decodeURIComponent);
    var query = {};
    (parts[1] || '').split('&').forEach(function (kv) {
      var p = kv.split('=');
      if (p[0]) query[p[0]] = decodeURIComponent(p[1] || '');
    });
    var host = document.getElementById('app');
    var u = AUTH.current();
    if (u) DB.currentUser = { name: u.name, role: u.role };

    if (!seg.length) { host.innerHTML = SITE.home(); SITE.after(); return; }
    switch (seg[0]) {
      case 'about': host.innerHTML = SITE.about(); SITE.after(); return;
      case 'services':
        if (seg[1]) { host.innerHTML = SITE.serviceDetail(seg[1]); } else { host.innerHTML = SITE.services(); }
        SITE.after(); return;
      case 'projects':
        if (seg[1] && isNaN(Number(seg[1]))) { host.innerHTML = SITE.projects(seg[1]); }
        else if (seg[1]) { host.innerHTML = SITE.projectDetail(seg[1]); }
        else { host.innerHTML = SITE.projects('All'); }
        SITE.after(); return;
      case 'contact': host.innerHTML = SITE.contact(); SITE.after(); return;
      case 'login': host.innerHTML = loginPage(); bindLogin(); return;
      case 'register': host.innerHTML = registerPage(); bindRegister(); return;
      case 'dashboard': routeDashboard(u, seg, query); return;
      case 'admin': routeAdmin(u, seg); return;
      default: host.innerHTML = SITE.home(); SITE.after(); return;
    }
  }
  function routeDashboard(u, seg, query) {
    u = AUTH.require('customer') || (AUTH.current() && AUTH.current().role === 'customer' ? AUTH.current() : null);
    if (!u) return;
    var sub = seg[1] || '';
    if (sub === 'requests' && seg[2]) { host().innerHTML = ACCOUNT.requestDetail(u, seg[2]); ACCOUNT.after(u, 'detail'); return; }
    var map = {
      '': ['Overview', function () { return ACCOUNT.overview(u); }],
      'requests': ['My requests', function () { return ACCOUNT.requests(u); }],
      'new-request': ['New request', function () { return ACCOUNT.newRequest(u, query.s); }],
      'profile': ['Profile', function () { return ACCOUNT.profile(u); }],
      'support': ['Support', function () { return ACCOUNT.support(u); }]
    };
    var r = map[sub] || map[''];
    host().innerHTML = r[1]();
    ACCOUNT.after(u, sub);
  }
  function routeAdmin(u, seg) {
    if (!AUTH.require('admin')) return;
    var sub = seg[1] || '';
    if (sub === 'services') { host().innerHTML = ADMINCRUD.screen('services'); ADMINCRUD.after('services'); return; }
    if (sub === 'projects') { host().innerHTML = ADMINCRUD.screen('projects'); ADMINCRUD.after('projects'); return; }
    var map = {
      '': ['Overview', ADMIN.overview],
      'analytics': ['Analytics', ADMIN.analytics],
      'customers': ['Customers', function () { return ADMIN.customers(); }],
      'inquiries': ['Inquiries', function () { return ADMIN.inquiries(); }],
      'messages': ['Messages', ADMIN.messages],
      'settings': ['Settings', ADMIN.settings]
    };
    var r = map[sub] || map[''];
    host().innerHTML = r[1]();
    ADMIN.after(r[0]);
  }
  function host() { return document.getElementById('app'); }
  /* ---------- auth pages ---------- */
  function authShell(inner) {
    return '<div class="pub"><nav class="pub-nav"><a class="brand" href="#/">' + I('briefcase') +
      '<span>NOVA BUSINESS<small>Corporate Services Platform</small></span></a>' +
      '<div class="nav-cta"><a class="btn btn-light" href="#/">Back to site</a></div></nav>' +
      '<main class="pub-main"><div class="auth-wrap view">' + inner + '</div></main></div>';
  }
  function loginPage() {
    return '<div class="auth-card"><h1>Login</h1>' +
      '<p class="demo-note">Demo only — this login is stored in your browser and never asks for a real password.</p>' +
      '<form id="login-form" novalidate>' +
      '<div class="field"><label for="l-email">Email</label><input id="l-email" name="email" type="email" autocomplete="username"></div>' +
      '<div class="field"><label for="l-pass">Password</label><input id="l-pass" name="password" type="password" autocomplete="current-password"></div>' +
      '<button class="btn btn-primary" type="submit" style="width:100%">Login</button></form>' +
      '<p class="auth-alt">No account yet? <a href="#/register">Create one</a>.</p>' +
      '<div class="demo-accounts"><h3>Demo accounts</h3>' +
      '<div class="row"><span>Admin — admin@nova.test</span><button class="btn btn-ghost" data-fill="admin">Use</button></div>' +
      '<div class="row"><span>Customer — sara@meridian.test</span><button class="btn btn-ghost" data-fill="cust">Use</button></div>' +
      '<p class="hint">Password for both: demo1234</p></div></div>';
  }
  function bindLogin() {
    var f = document.getElementById('login-form');
    f.querySelectorAll('[data-fill]').forEach(function (b) {
      b.onclick = function () {
        f.querySelector('[name=email]').value = b.dataset.fill === 'admin' ? 'admin@nova.test' : 'sara@meridian.test';
        f.querySelector('[name=password]').value = 'demo1234';
      };
    });
    f.onsubmit = function (e) {
      e.preventDefault();
      if (!UI.validate(f, {
        email: { required: true, label: 'Email', email: true },
        password: { required: true, label: 'Password' }
      })) return;
      var v = UI.formValues(f);
      var res = AUTH.login(v.email, v.password);
      if (!res.ok) { UI.toast(res.error, 'error'); return; }
      UI.toast('Welcome back, ' + res.user.name + '.', 'success');
      location.hash = res.user.role === 'admin' ? '#/admin' : '#/dashboard';
    };
  }
  function registerPage() {
    return '<div class="auth-card"><h1>Create account</h1>' +
      '<p class="demo-note">Demo only — accounts live in this browser only. Do not use a real password.</p>' +
      '<form id="reg-form" novalidate>' +
      '<div class="field"><label for="r-name">Full name</label><input id="r-name" name="name" autocomplete="name"></div>' +
      '<div class="field"><label for="r-company">Company</label><input id="r-company" name="company" autocomplete="organization"></div>' +
      '<div class="field"><label for="r-email">Email</label><input id="r-email" name="email" type="email" autocomplete="email"></div>' +
      '<div class="field"><label for="r-pass">Password</label><input id="r-pass" name="password" type="password" autocomplete="new-password"></div>' +
      '<div class="field"><label for="r-pass2">Confirm password</label><input id="r-pass2" name="password2" type="password" autocomplete="new-password"></div>' +
      '<button class="btn btn-primary" type="submit" style="width:100%">Create account</button></form>' +
      '<p class="auth-alt">Already registered? <a href="#/login">Login</a>.</p></div>';
  }
  function bindRegister() {
    var f = document.getElementById('reg-form');
    f.onsubmit = function (e) {
      e.preventDefault();
      if (!UI.validate(f, {
        name: { required: true, label: 'Name' },
        email: { required: true, label: 'Email', email: true },
        password: { required: true, label: 'Password', min: 6 },
        password2: { required: true, label: 'Passwords', same: 'password' }
      })) return;
      var v = UI.formValues(f);
      var res = AUTH.register(v);
      if (!res.ok) { UI.toast(res.error, 'error'); return; }
      UI.toast('Account created. Welcome, ' + res.user.name + '.', 'success');
      location.hash = '#/dashboard';
    };
  }
  /* ---------- boot ---------- */
  function boot() {
    SEED.seed();
    window.addEventListener('hashchange', render);
    render();
  }
  return { render: render, boot: boot };
})();
APP.boot();