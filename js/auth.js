/* auth.js — demo authentication on top of localStorage.
   This is a browser demo only: it never asks for or stores real credentials,
   and passwords are kept as a simple obfuscated hash, not plaintext. */
var AUTH = (function () {
  var KEY = 'sms_session';
  function current() {
    try { return JSON.parse(sessionStorage.getItem(KEY)) || null; } catch (e) { return null; }
  }
  function login(email, password) {
    var rows = DB.all('customers');
    var user = rows.filter(function (r) { return r.email.toLowerCase() === email.toLowerCase(); })[0];
    if (!user || user.pass !== SEED.hash(password)) return { ok: false, error: 'Email or password is incorrect.' };
    if (user.status !== 'Active') return { ok: false, error: 'This account is inactive. Contact support.' };
    var session = { id: user.id, name: user.name, email: user.email, role: user.role, company: user.company };
    sessionStorage.setItem(KEY, JSON.stringify(session));
    DB.currentUser = { name: user.name, role: user.role };
    DB.audit('login', 'customers', user.name);
    return { ok: true, user: session };
  }
  function register(data) {
    var exists = DB.all('customers').some(function (r) { return r.email.toLowerCase() === data.email.toLowerCase(); });
    if (exists) return { ok: false, error: 'An account with this email already exists.' };
    var rec = DB.create('customers', {
      name: data.name, email: data.email, company: data.company || '',
      phone: data.phone || '', pass: SEED.hash(data.password),
      role: 'customer', status: 'Active'
    });
    var session = { id: rec.id, name: rec.name, email: rec.email, role: 'customer', company: rec.company };
    sessionStorage.setItem(KEY, JSON.stringify(session));
    DB.currentUser = { name: rec.name, role: 'customer' };
    return { ok: true, user: session };
  }
  function logout() {
    var u = current();
    if (u) DB.audit('logout', 'customers', u.name);
    sessionStorage.removeItem(KEY);
    DB.currentUser = { name: 'system', role: 'system' };
  }
  function require(role) {
    var u = current();
    if (!u) { location.hash = '#/login'; return null; }
    if (role && u.role !== role) { location.hash = '#/dashboard'; return null; }
    DB.currentUser = { name: u.name, role: u.role };
    return u;
  }
  return { current: current, login: login, register: register, logout: logout, require: require };
})();