/* admin.js — admin dashboard: overview, analytics, customers, inquiries, messages, settings.
   Services and Projects CRUD lives in admin-crud.js. */
var ADMIN = (function () {
  var E = UI.esc, I = UI.icon;
  var MENU = [
    ['#/admin', 'Overview', 'home'],
    ['#/admin/analytics', 'Analytics', 'chart'],
    ['#/admin/customers', 'Customers', 'users'],
    ['#/admin/services', 'Services', 'layers'],
    ['#/admin/projects', 'Projects', 'briefcase'],
    ['#/admin/inquiries', 'Inquiries', 'mail'],
    ['#/admin/messages', 'Messages', 'chat'],
    ['#/admin/settings', 'Settings', 'settings']
  ];
  function render(active, inner) {
    return '<div class="dash"><aside class="side" id="side">' +
      '<a class="brand" href="#/">' + I('briefcase') + '<span>NOVA<small>Admin panel</small></span></a>' +
      '<nav class="side-groups" aria-label="Admin"><div class="side-group"><h3>Management</h3>' +
      MENU.slice(0, 4).map(function (m) { return link(m, active); }).join('') + '</div>' +
      '<div class="side-group"><h3>Content &amp; inbox</h3>' + MENU.slice(4).map(function (m) { return link(m, active); }).join('') + '</div></nav>' +
      '<div class="side-foot"><a href="#/">' + I('home') + 'View website</a>' +
      '<button id="logout-btn">' + I('logout') + 'Logout</button></div></aside>' +
      '<div><header class="top"><button class="btn btn-ghost menu-btn" id="menu-btn" aria-label="Open menu">' + I('menu') + '</button>' +
      '<strong>Admin</strong><div class="who"><b>Site Administrator</b><span>admin@nova.test</span></div></header>' +
      '<main class="view">' + inner + '</main></div></div>';
  }
  function link(m, active) {
    return '<a href="' + m[0] + '" class="' + (active === m[1] ? 'active' : '') + '">' + I(m[2]) + m[1] + '</a>';
  }
  function after() {
    var l = document.getElementById('logout-btn');
    if (l) l.onclick = function () { AUTH.logout(); location.hash = '#/'; };
    var m = document.getElementById('menu-btn'), s = document.getElementById('side');
    if (m && s) m.onclick = function () {
      s.classList.toggle('open');
      if (s.classList.contains('open')) {
        var scrim = document.createElement('div');
        scrim.className = 'side-scrim';
        scrim.onclick = function () { s.classList.remove('open'); scrim.remove(); };
        document.body.appendChild(scrim);
      } else if (document.querySelector('.side-scrim')) document.querySelector('.side-scrim').remove();
    };
  }
  function overview() {
    var reqs = DB.all('requests'), msgs = DB.all('messages');
    var open = reqs.filter(function (r) { return r.status === 'New' || r.status === 'In review'; }).length;
    return render('Overview',
      '<div class="kpi-grid">' +
      '<div class="kpi"><div class="k-label">Customers</div><div class="k-value">' + DB.all('customers').length + '</div><div class="k-sub">registered accounts</div></div>' +
      '<div class="kpi"><div class="k-label">Service requests</div><div class="k-value">' + reqs.length + '</div><div class="k-sub">' + open + ' awaiting review</div></div>' +
      '<div class="kpi"><div class="k-label">Services</div><div class="k-value">' + DB.all('services').length + '</div></div>' +
      '<div class="kpi"><div class="k-label">Projects</div><div class="k-value">' + DB.all('projects').length + '</div></div></div>' +
      '<div class="panel-grid"><div class="panel"><h2>Latest inquiries</h2><ul>' +
      (reqs.length ? reqs.slice(-5).reverse().map(function (r) {
        return '<li><span>' + E(r.customer_name) + ' — ' + E(r.service) + '</span>' + UI.badge(r.status) + '</li>';
      }).join('') : '<li>No inquiries.</li>') + '</ul></div>' +
      '<div class="panel"><h2>Latest messages</h2><ul>' +
      (msgs.length ? msgs.slice(-5).reverse().map(function (m) {
        return '<li><span>' + E(m.subject) + '</span>' + UI.badge(m.status) + '</li>';
      }).join('') : '<li>No messages.</li>') + '</ul></div></div>');
  }
  function bars(title, rows) {
    var max = Math.max.apply(null, rows.map(function (r) { return r.n; }).concat([1]));
    return '<div class="panel"><h2>' + E(title) + '</h2><div class="bars">' +
      rows.map(function (r) {
        return '<div class="bar-row"><span>' + E(r.label) + '</span><span class="bar"><i style="width:' + Math.round(r.n / max * 100) + '%"></i></span><span class="n">' + r.n + '</span></div>';
      }).join('') + '</div></div>';
  }
  function analytics() {
    var reqs = DB.all('requests');
    var bySvc = DB.all('services').map(function (s) {
      return { label: s.name, n: reqs.filter(function (r) { return r.service === s.name; }).length };
    });
    var statuses = ['New', 'In review', 'In progress', 'Completed'];
    var bySt = statuses.map(function (st) {
      return { label: st, n: reqs.filter(function (r) { return r.status === st; }).length };
    });
    var byCat = DB.all('projects').reduce(function (acc, p) {
      var f = acc.filter(function (a) { return a.label === p.category; })[0];
      if (f) f.n++; else acc.push({ label: p.category, n: 1 });
      return acc;
    }, []);
    return render('Analytics',
      '<h1>Analytics</h1><p class="muted">All figures are computed live from this demo database.</p>' +
      '<div class="panel-grid">' + bars('Requests by service', bySvc) + bars('Requests by status', bySt) + bars('Projects by category', byCat) + '</div>');
  }
  function customers(page) {
    var res = DB.list('customers', { q: '', search: ['name', 'email', 'company'], sort: 'id', dir: 'asc', page: page || 1, perPage: 8 });
    return render('Customers',
      '<div class="list-head"><h1>Customers</h1></div>' +
      '<div class="toolbar"><div class="field"><label for="cust-q">Search</label><input id="cust-q" type="search" placeholder="Name, email or company"></div></div>' +
      (res.rows.length ? '<div class="table-wrap"><table><thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Company</th><th>Role</th><th>Status</th><th></th></tr></thead><tbody>' +
        res.rows.map(function (c) {
          return '<tr><td>' + c.id + '</td><td><b>' + E(c.name) + '</b></td><td>' + E(c.email) + '</td><td>' + E(c.company || '—') + '</td>' +
            '<td>' + UI.badge(c.role === 'admin' ? 'Active' : 'Open').replace('Open', c.role) + '</td><td>' + UI.badge(c.status) + '</td>' +
            '<td class="row-actions">' + (c.role === 'admin' ? '' :
              '<button class="icon-btn" data-toggle="' + c.id + '" title="' + (c.status === 'Active' ? 'Deactivate' : 'Activate') + '">' + I(c.status === 'Active' ? 'x' : 'check') + '</button>') + '</td></tr>';
        }).join('') + '</tbody></table></div>' + UI.pager(res, function () {}) : UI.empty('No customers', 'No accounts match this search.'));
  }
  function bindCustomers() {
    var q = document.getElementById('cust-q');
    if (!q) return;
    q.oninput = function () {
      var res = DB.list('customers', { q: q.value, search: ['name', 'email', 'company'], sort: 'id', dir: 'asc', perPage: 8 });
      var body = document.querySelector('.table-wrap tbody');
      if (!body) return;
      body.innerHTML = res.rows.map(function (c) {
        return '<tr><td>' + c.id + '</td><td><b>' + E(c.name) + '</b></td><td>' + E(c.email) + '</td><td>' + E(c.company || '—') + '</td>' +
          '<td><span class="badge b-mute">' + E(c.role) + '</span></td><td>' + UI.badge(c.status) + '</td>' +
          '<td class="row-actions">' + (c.role === 'admin' ? '' : '<button class="icon-btn" data-toggle="' + c.id + '">' + I(c.status === 'Active' ? 'x' : 'check') + '</button>') + '</td></tr>';
      }).join('');
      bindToggles();
    };
    bindToggles();
    function bindToggles() {
      document.querySelectorAll('[data-toggle]').forEach(function (b) {
        b.onclick = async function () {
          var c = DB.get('customers', b.dataset.toggle);
          var ok = await UI.confirm({
            title: (c.status === 'Active' ? 'Deactivate' : 'Activate') + ' this account?',
            body: c.name + ' — ' + (c.status === 'Active' ? 'they will not be able to log in.' : 'they will be able to log in again.'),
            danger: c.status === 'Active'
          });
          if (!ok) return;
          DB.update('customers', c.id, { status: c.status === 'Active' ? 'Inactive' : 'Active' });
          UI.toast('Account updated.', 'success');
          APP.render();
        };
      });
    }
  }
  function inquiries(page) {
    var res = DB.list('requests', { sort: 'id', dir: 'desc', page: page || 1, perPage: 8 });
    return render('Inquiries',
      '<div class="list-head"><h1>Inquiries</h1><p class="muted">Service requests submitted by customers.</p></div>' +
      (res.rows.length ? '<div class="table-wrap"><table><thead><tr><th>#</th><th>Customer</th><th>Service</th><th>Details</th><th>Status</th><th>Submitted</th></tr></thead><tbody>' +
        res.rows.map(function (r) {
          return '<tr><td>' + r.id + '</td><td><b>' + E(r.customer_name) + '</b></td><td>' + E(r.service) + '</td>' +
            '<td>' + E(r.details.slice(0, 50)) + (r.details.length > 50 ? '…' : '') + '</td>' +
            '<td><select data-status="' + r.id + '" aria-label="Status">' +
            ['New', 'In review', 'In progress', 'Completed', 'Cancelled'].map(function (s) {
              return '<option' + (r.status === s ? ' selected' : '') + '>' + s + '</option>';
            }).join('') + '</select></td>' +
            '<td>' + new Date(r.created_at).toLocaleDateString() + '</td></tr>';
        }).join('') + '</tbody></table></div>' + UI.pager(res, function () {})
        : UI.empty('No inquiries', 'New service requests will appear here.'));
  }
  function bindInquiries() {
    document.querySelectorAll('[data-status]').forEach(function (sel) {
      sel.onchange = function () {
        DB.update('requests', sel.dataset.status, { status: sel.value });
        UI.toast('Status updated to "' + sel.value + '".', 'success');
      };
    });
  }
  function messages() {
    var msgs = DB.all('messages').slice().reverse();
    return render('Messages',
      '<div class="list-head"><h1>Messages</h1><p class="muted">Contact-form and support messages.</p></div>' +
      (msgs.length ? '<div class="panel-grid">' + msgs.map(function (m) {
        return '<div class="panel"><h2>' + E(m.subject) + '</h2><p class="small muted">' + E(m.name) + ' &lt;' + E(m.email) + '&gt;</p>' +
          '<p>' + E(m.body) + '</p><div class="card-foot">' + UI.badge(m.status) +
          (m.status === 'Open' ? '<button class="btn btn-ghost" data-reply="' + m.id + '">Mark replied</button>' : '') +
          '<button class="btn btn-danger" data-del="' + m.id + '">' + I('trash') + ' Delete</button></div></div>';
      }).join('') + '</div>' : UI.empty('No messages', 'Contact-form messages appear here.'));
  }
  function bindMessages() {
    document.querySelectorAll('[data-reply]').forEach(function (b) {
      b.onclick = function () {
        DB.update('messages', b.dataset.reply, { status: 'Replied' });
        UI.toast('Marked as replied.', 'success');
        APP.render();
      };
    });
    document.querySelectorAll('[data-del]').forEach(function (b) {
      b.onclick = async function () {
        var ok = await UI.confirm({ title: 'Delete this message?', body: 'This cannot be undone.', danger: true, yes: 'Delete' });
        if (!ok) return;
        DB.remove('messages', b.dataset.del);
        UI.toast('Message deleted.', 'success');
        APP.render();
      };
    });
  }
  function settings() {
    return render('Settings',
      '<h1>Settings</h1><p class="muted">Export or import the demo data, or reset everything back to the original sample content.</p>' +
      '<div class="panel-grid">' +
      '<div class="panel"><h2>Export data (JSON)</h2><p class="muted small">Download every record stored in this browser.</p>' +
      '<button class="btn btn-primary" id="exp-btn">' + I('file') + ' Export JSON</button></div>' +
      '<div class="panel"><h2>Import data (JSON)</h2><p class="muted small">Restore records from a previously exported file.</p>' +
      '<label class="btn btn-ghost" style="cursor:pointer">' + I('file') + ' Choose file<input id="imp-file" type="file" accept="application/json" hidden></label></div>' +
      '<div class="panel"><h2>Reset demo data</h2><p class="muted small">Clears all local data and re-inserts the original sample content.</p>' +
      '<button class="btn btn-danger" id="reset-btn">' + I('trash') + ' Reset everything</button></div>' +
      '<div class="panel"><h2>Recent activity</h2><ul>' +
      DB.all('audit_log').slice(0, 6).map(function (a) {
        return '<li><span>' + E(a.action + ' — ' + a.detail) + '</span><span class="small muted">' + new Date(a.ts).toLocaleString() + '</span></li>';
      }).join('') + '</ul></div></div>');
  }
  function bindSettings() {
    var exp = document.getElementById('exp-btn');
    if (exp) exp.onclick = function () {
      var blob = new Blob([JSON.stringify(DB.exportAll(), null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'nova-business-data.json';
      a.click();
      URL.revokeObjectURL(a.href);
      UI.toast('Data exported.', 'success');
    };
    var imp = document.getElementById('imp-file');
    if (imp) imp.onchange = function () {
      var file = imp.files[0];
      if (!file) return;
      var fr = new FileReader();
      fr.onload = function () {
        try {
          var n = DB.importAll(JSON.parse(fr.result));
          UI.toast('Imported ' + n + ' records.', 'success');
          APP.render();
        } catch (e) { UI.toast('That file is not valid JSON.', 'error'); }
      };
      fr.readAsText(file);
    };
    var reset = document.getElementById('reset-btn');
    if (reset) reset.onclick = async function () {
      var ok = await UI.confirm({ title: 'Reset all demo data?', body: 'Everything you added in this browser is cleared and replaced with the original sample content.', danger: true, yes: 'Reset' });
      if (!ok) return;
      DB.wipeAll();
      SEED.seed();
      UI.toast('Demo data reset.', 'success');
      APP.render();
    };
  }
  return {
    overview: overview, analytics: analytics, customers: customers,
    inquiries: inquiries, messages: messages, settings: settings,
    after: function (route) {
      after();
      if (route === 'Customers') bindCustomers();
      if (route === 'Inquiries') bindInquiries();
      if (route === 'Messages') bindMessages();
      if (route === 'Settings') bindSettings();
    }
  };
})();