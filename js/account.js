/* account.js — customer dashboard: overview, requests, new request, profile, support. */
var ACCOUNT = (function () {
  var E = UI.esc, I = UI.icon;
  var MENU = [
    ['#/dashboard', 'Overview', 'home'],
    ['#/dashboard/requests', 'My requests', 'file'],
    ['#/dashboard/new-request', 'New request', 'plus'],
    ['#/dashboard/profile', 'Profile', 'users'],
    ['#/dashboard/support', 'Support', 'chat']
  ];
  function myRequests(u) {
    return DB.all('requests').filter(function (r) { return String(r.customer_id) === String(u.id); });
  }
  function render(u, active, inner) {
    return '<div class="dash"><aside class="side" id="side">' +
      '<a class="brand" href="#/">' + I('briefcase') + '<span>NOVA<small>Customer area</small></span></a>' +
      '<nav class="side-groups" aria-label="Dashboard"><div class="side-group">' +
      MENU.map(function (m) {
        return '<a href="' + m[0] + '" class="' + (active === m[1] ? 'active' : '') + '">' + I(m[2]) + m[1] + '</a>';
      }).join('') + '</div></nav>' +
      '<div class="side-foot"><a href="#/">' + I('home') + 'Back to website</a>' +
      '<button id="logout-btn">' + I('logout') + 'Logout</button></div></aside>' +
      '<div><header class="top"><button class="btn btn-ghost menu-btn" id="menu-btn" aria-label="Open menu">' + I('menu') + '</button>' +
      '<strong>My Dashboard</strong><div class="who"><b>' + E(u.name) + '</b><span>' + E(u.email) + '</span></div></header>' +
      '<main class="view">' + inner + '</main></div></div>';
  }
  function after(u) {
    var l = document.getElementById('logout-btn');
    if (l) l.onclick = function () { AUTH.logout(); location.hash = '#/'; UI.toast('You are logged out.'); };
    var m = document.getElementById('menu-btn'), s = document.getElementById('side');
    if (m && s) m.onclick = function () {
      s.classList.toggle('open');
      if (s.classList.contains('open')) {
        var scrim = document.createElement('div');
        scrim.className = 'side-scrim';
        scrim.onclick = function () { s.classList.remove('open'); scrim.remove(); };
        document.body.appendChild(scrim);
      } else document.querySelector('.side-scrim').remove();
    };
  }
  function overview(u) {
    var rs = myRequests(u);
    var counts = { New: 0, 'In review': 0, 'In progress': 0, Completed: 0 };
    rs.forEach(function (r) { if (counts[r.status] != null) counts[r.status]++; });
    return render(u, 'Overview',
      '<div class="kpi-grid">' +
      '<div class="kpi"><div class="k-label">Total requests</div><div class="k-value">' + rs.length + '</div></div>' +
      '<div class="kpi"><div class="k-label">In progress</div><div class="k-value">' + counts['In progress'] + '</div></div>' +
      '<div class="kpi"><div class="k-label">Completed</div><div class="k-value">' + counts.Completed + '</div></div>' +
      '<div class="kpi"><div class="k-label">Awaiting review</div><div class="k-value">' + (counts.New + counts['In review']) + '</div></div></div>' +
      '<div class="panel-grid"><div class="panel"><h2>Recent requests</h2><ul>' +
      (rs.length ? rs.slice(-4).reverse().map(function (r) {
        return '<li><span>' + E(r.service) + '</span>' + UI.badge(r.status) + '</li>';
      }).join('') : '<li>No requests yet.</li>') + '</ul></div>' +
      '<div class="panel"><h2>Quick actions</h2><ul>' +
      '<li><span>Submit a new service request</span><a class="btn btn-primary" href="#/dashboard/new-request">New request</a></li>' +
      '<li><span>Update your contact details</span><a class="btn btn-ghost" href="#/dashboard/profile">Profile</a></li>' +
      '<li><span>Message the support team</span><a class="btn btn-ghost" href="#/dashboard/support">Support</a></li></ul></div></div>');
  }
  function requests(u) {
    var rs = myRequests(u).slice().reverse();
    return render(u, 'My requests',
      '<div class="list-head"><h1>My requests</h1><a class="btn btn-primary" href="#/dashboard/new-request">' + I('plus') + ' New request</a></div>' +
      (rs.length ? '<div class="table-wrap"><table><thead><tr><th>Service</th><th>Details</th><th>Status</th><th>Submitted</th><th></th></tr></thead><tbody>' +
        rs.map(function (r) {
          return '<tr><td><b>' + E(r.service) + '</b></td><td>' + E(r.details.slice(0, 60)) + (r.details.length > 60 ? '…' : '') + '</td>' +
            '<td>' + UI.badge(r.status) + '</td><td>' + new Date(r.created_at).toLocaleDateString() + '</td>' +
            '<td><a class="link-btn" href="#/dashboard/requests/' + r.id + '">View</a></td></tr>';
        }).join('') + '</tbody></table></div>'
        : UI.empty('No requests yet', 'Submit your first service request to see it here.')));
  }
  function requestDetail(u, id) {
    var r = DB.get('requests', id);
    if (!r || String(r.customer_id) !== String(u.id)) return render(u, 'My requests', UI.empty('Request not found', 'It does not exist or belongs to another account.'));
    var steps = ['New', 'In review', 'In progress', 'Completed'];
    var idx = steps.indexOf(r.status);
    return render(u, 'My requests',
      '<p><a class="link-btn" href="#/dashboard/requests">← All my requests</a></p>' +
      '<div class="form-panel"><h1>' + E(r.service) + '</h1>' + UI.badge(r.status) +
      '<div class="detail" style="margin-top:1rem"><dl>' +
      '<dt>Submitted</dt><dd>' + new Date(r.created_at).toLocaleString() + '</dd>' +
      '<dt>Details</dt><dd>' + E(r.details) + '</dd>' +
      (r.status_note ? '<dt>Staff note</dt><dd>' + E(r.status_note) + '</dd>' : '') + '</dl></div>' +
      '<h3 style="margin-top:1.4rem">Progress</h3><ul class="check-list">' +
      steps.map(function (s, i) {
        return '<li>' + I(i <= idx ? 'check' : 'clock') + '<span>' + s + '</span></li>';
      }).join('') + '</ul></div>');
  }
  function newRequest(u, preselect) {
    var svcs = DB.all('services');
    return render(u, 'New request',
      '<h1>Submit a service request</h1><p class="muted">Tell us what you need. A team member reviews every request and replies with next steps.</p>' +
      '<form class="form-panel" id="req-form" novalidate>' +
      '<div class="field"><label for="r-svc">Service</label><select id="r-svc" name="service" required>' +
      '<option value="">Choose a service…</option>' +
      svcs.map(function (s) {
        return '<option value="' + E(s.name) + '"' + (String(s.id) === String(preselect) ? ' selected' : '') + '>' + E(s.name) + '</option>';
      }).join('') + '</select></div>' +
      '<div class="field"><label for="r-det">Details</label><textarea id="r-det" name="details" required placeholder="Describe your goals, timeline and budget range…"></textarea>' +
      '<p class="hint">The more context you give, the better the first reply.</p></div>' +
      '<button class="btn btn-primary" type="submit">' + I('send') + ' Submit request</button></form>');
  }
  function bindNewRequest(u) {
    var f = document.getElementById('req-form');
    if (!f) return;
    f.onsubmit = function (e) {
      e.preventDefault();
      if (!UI.validate(f, {
        service: { required: true, label: 'Service' },
        details: { required: true, label: 'Details', min: 10 }
      })) return;
      var v = UI.formValues(f);
      DB.create('requests', { customer_id: u.id, customer_name: u.name, service: v.service, details: v.details, status: 'New' });
      UI.toast('Request submitted — we will be in touch.', 'success');
      location.hash = '#/dashboard/requests';
    };
  }
  function profile(u) {
    var rec = DB.get('customers', u.id);
    return render(u, 'Profile',
      '<h1>My profile</h1><form class="form-panel" id="prof-form" novalidate><div class="form-grid">' +
      '<div class="field"><label for="p-name">Full name</label><input id="p-name" name="name" value="' + E(rec.name) + '" required></div>' +
      '<div class="field"><label for="p-company">Company</label><input id="p-company" name="company" value="' + E(rec.company || '') + '"></div>' +
      '<div class="field"><label for="p-phone">Phone</label><input id="p-phone" name="phone" value="' + E(rec.phone || '') + '"></div>' +
      '<div class="field"><label for="p-email">Email (login)</label><input id="p-email" name="email" value="' + E(rec.email) + '" disabled></div>' +
      '</div><button class="btn btn-primary" type="submit">Save changes</button></form>');
  }
  function bindProfile(u) {
    var f = document.getElementById('prof-form');
    if (!f) return;
    f.onsubmit = function (e) {
      e.preventDefault();
      if (!UI.validate(f, { name: { required: true, label: 'Name' } })) return;
      var v = UI.formValues(f);
      DB.update('customers', u.id, { name: v.name, company: v.company, phone: v.phone });
      var s = AUTH.current(); s.name = v.name; s.company = v.company;
      sessionStorage.setItem('sms_session', JSON.stringify(s));
      UI.toast('Profile updated.', 'success');
    };
  }
  function support(u) {
    return render(u, 'Support',
      '<h1>Contact support</h1><p class="muted">Send us a question about an existing request or your account.</p>' +
      '<form class="form-panel" id="sup-form" novalidate>' +
      '<div class="field"><label for="s-sub">Subject</label><input id="s-sub" name="subject" required></div>' +
      '<div class="field"><label for="s-body">Message</label><textarea id="s-body" name="body" required></textarea></div>' +
      '<button class="btn btn-primary" type="submit">' + I('send') + ' Send</button></form>');
  }
  function bindSupport(u) {
    var f = document.getElementById('sup-form');
    if (!f) return;
    f.onsubmit = function (e) {
      e.preventDefault();
      if (!UI.validate(f, {
        subject: { required: true, label: 'Subject' },
        body: { required: true, label: 'Message', min: 10 }
      })) return;
      var v = UI.formValues(f);
      DB.create('messages', { name: u.name, email: u.email, subject: v.subject, body: v.body, status: 'Open' });
      f.reset();
      UI.toast('Support message sent.', 'success');
    };
  }
  return {
    overview: overview, requests: requests, requestDetail: requestDetail,
    newRequest: newRequest, profile: profile, support: support,
    after: function (u, route) {
      after(u);
      if (route === 'new-request') bindNewRequest(u);
      if (route === 'profile') bindProfile(u);
      if (route === 'support') bindSupport(u);
    }
  };
})();