/* site.js — public pages: Home, About, Services, Projects, Contact. */
var SITE = (function () {
  var E = UI.esc, I = UI.icon;
  function nav(active) {
    var u = AUTH.current();
    var links = [['#/', 'Home'], ['#/about', 'About Us'], ['#/services', 'Services'], ['#/projects', 'Projects'], ['#/contact', 'Contact']];
    var html = links.map(function (l) {
      return '<a href="' + l[0] + '"' + (active === l[1] ? ' aria-current="page"' : '') + '>' + l[1] + '</a>';
    }).join('');
    var cta = u
      ? '<a class="btn btn-gold" href="' + (u.role === 'admin' ? '#/admin' : '#/dashboard') + '">Dashboard</a>'
      : '<a class="btn btn-light" href="#/login">Login</a><a class="btn btn-gold" href="#/register">Get Started</a>';
    return '<nav class="pub-nav" aria-label="Main">' +
      '<a class="brand" href="#/">' + I('briefcase') + '<span>NOVA BUSINESS<small>Corporate Services Platform</small></span></a>' +
      '<button class="btn burger" id="burger" aria-expanded="false" aria-label="Toggle menu">' + I('menu') + '</button>' +
      '<div class="nav-links" id="nav-links">' + html + '</div>' +
      '<div class="nav-cta">' + cta + '</div></nav>';
  }
  function footer() {
    return '<footer class="pub-footer"><div class="footer-grid">' +
      '<div><h3>NOVA BUSINESS</h3><p>Web development, digital marketing, business consulting and graphic design for growing companies.</p></div>' +
      '<div><h3>Pages</h3><a href="#/about">About Us</a><a href="#/services">Services</a><a href="#/projects">Projects</a><a href="#/contact">Contact</a></div>' +
      '<div><h3>Account</h3><a href="#/login">Login</a><a href="#/register">Create account</a><a href="#/dashboard">Customer dashboard</a></div>' +
      '<div><h3>Contact</h3><a href="mailto:hello@novabusiness.example">hello@novabusiness.example</a><a href="tel:+923000000000">+92 300 0000000</a></div>' +
      '</div><p class="footer-note">© ' + new Date().getFullYear() + ' NOVA BUSINESS. Demo website — data is stored in this browser only.</p></footer>';
  }
  function page(active, inner) {
    return '<div class="pub">' + nav(active) + '<main class="pub-main container view" id="page">' + inner + '</main>' + footer() + '</div>';
  }
  function burger() {
    var b = document.getElementById('burger'), n = document.getElementById('nav-links');
    if (b && n) b.onclick = function () {
      n.classList.toggle('open');
      b.setAttribute('aria-expanded', n.classList.contains('open'));
    };
  }
  function serviceCard(s) {
    return '<article class="card">' + I(s.icon || 'layers') +
      '<h3>' + E(s.name) + '</h3><p>' + E(s.summary) + '</p>' +
      '<p class="price">From PKR ' + Number(s.price).toLocaleString() + ' <small>starting point</small></p>' +
      '<div class="card-foot"><a class="btn btn-primary" href="#/services/' + s.id + '">Details</a>' +
      '<a class="btn btn-ghost" href="' + (AUTH.current() ? '#/dashboard/new-request?s=' + s.id : '#/register') + '">Request</a></div></article>';
  }
  function home() {
    var svcs = DB.all('services');
    var stats = [
      { n: svcs.length, l: 'Services offered' },
      { n: DB.all('projects').length, l: 'Projects in the portfolio' },
      { n: DB.all('customers').length - 1, l: 'Registered customer accounts' },
      { n: DB.all('requests').length, l: 'Service requests received' }
    ];
    var projs = DB.all('projects').slice(-3).reverse();
    return page('Home',
      '<section class="hero"><div class="container hero-grid">' +
      '<div><h1>Build your business with a team that ships.</h1>' +
      '<p class="lede">NOVA BUSINESS brings web development, digital marketing, consulting and design under one roof — so you deal with one team, one plan and one clear price.</p>' +
      '<div class="cta"><a class="btn btn-gold" href="#/services">Explore services</a><a class="btn btn-light" href="#/contact">Talk to us</a></div></div>' +
      '<div class="glass hero-panel"><h2>Recent inquiries</h2><div class="track">' +
      DB.all('requests').slice(-3).reverse().map(function (r) {
        return '<div class="track-row">' + I('send') + '<span>' + E(r.service) + ' — ' + E(r.customer_name) + '</span><span class="st">' + UI.badge(r.status) + '</span></div>';
      }).join('') +
      '</div><p class="small" style="color:var(--on-dark-2);margin:.8rem 0 0">Sample data from this demo.</p></div></div></section>' +
      '<section class="section container"><div class="sec-head"><h2>What we do</h2><p>Four core services, delivered by one accountable team.</p></div>' +
      '<div class="card-grid">' + svcs.map(serviceCard).join('') + '</div></section>' +
      '<section class="section dark"><div class="container"><div class="sec-head"><h2>By the numbers</h2><p>These figures are computed live from this demo database — not marketing claims.</p></div>' +
      '<div class="stats-band">' + stats.map(function (s) {
        return '<div class="stat"><div class="n">' + s.n + '</div><div class="l">' + E(s.l) + '</div></div>';
      }).join('') + '</div></div></section>' +
      '<section class="section container"><div class="sec-head"><h2>Latest projects</h2><p>A few recent engagements. Sample content — replace with your own work.</p></div>' +
      '<div class="proj-grid">' + projs.map(projCard).join('') + '</div>' +
      '<p style="margin-top:1.2rem"><a class="btn btn-ghost" href="#/projects">View all projects</a></p></section>' +
      '<section class="section container"><div class="cta-band"><div><h2>Ready to start?</h2><p>Create an account and submit your first service request in minutes.</p></div>' +
      '<a class="btn btn-gold" href="#/register">Create account</a></div></section>');
  }
  function projCard(p) {
    return '<a class="proj-card" href="#/projects/' + p.id + '"><div class="proj-art ' + p.art + '">' + E(p.category) + '</div>' +
      '<div class="proj-body"><div class="proj-meta"><span class="badge b-mute">' + E(p.category) + '</span><span class="badge b-mute">' + E(p.year) + '</span></div>' +
      '<h3>' + E(p.title) + '</h3><p>' + E(p.summary) + '</p></div></a>';
  }
  function about() {
    return page('About Us',
      '<section class="hero"><div class="container"><h1>One team, one plan, one price.</h1>' +
      '<p class="lede">NOVA BUSINESS exists because growing companies were tired of juggling four vendors for one website launch. We keep the team small, the plan written and the price clear.</p></div></section>' +
      '<section class="section container"><div class="two-col">' +
      '<div class="card"><h3>Our mission</h3><p>Give small and mid-size businesses the same quality of digital work that large companies buy — without the agency bloat.</p></div>' +
      '<div class="card"><h3>Our vision</h3><p>Be the default first call for any business starting or upgrading its online presence.</p></div></div></section>' +
      '<section class="section container"><div class="sec-head"><h2>How we work</h2></div>' +
      '<ol class="steps"><li><b>Discovery.</b> A short workshop to agree goals, audience and budget.</li>' +
      '<li><b>Plan.</b> A written scope, timeline and price — no surprises.</li>' +
      '<li><b>Build.</b> Weekly demos so you see progress, not just invoices.</li>' +
      '<li><b>Launch &amp; support.</b> Handover training and a support window after launch.</li></ol></section>' +
      '<section class="section container"><div class="sec-head"><h2>Why choose us?</h2></div>' +
      '<ul class="check-list">' +
      '<li>' + I('check') + '<span><b>Written scope.</b> You know what you are getting and what it costs before we start.</span></li>' +
      '<li>' + I('check') + '<span><b>Weekly demos.</b> Progress you can see, not status meetings.</span></li>' +
      '<li>' + I('check') + '<span><b>One accountable team.</b> Design, code and marketing under one roof.</span></li>' +
      '<li>' + I('check') + '<span><b>Handover, not lock-in.</b> You own your accounts, files and data.</span></li></ul></section>' +
      '<section class="section container"><div class="cta-band"><div><h2>Have a project in mind?</h2><p>Tell us about it — the first conversation is free.</p></div>' +
      '<a class="btn btn-gold" href="#/contact">Contact us</a></div></section>');
  }
  function services() {
    return page('Services',
      '<section class="hero"><div class="container"><h1>Services</h1>' +
      '<p class="lede">Four core services with clear starting points. Every engagement begins with a free discovery call.</p></div></section>' +
      '<section class="section container"><div class="card-grid">' + DB.all('services').map(serviceCard).join('') + '</div></section>');
  }
  function serviceDetail(id) {
    var s = DB.get('services', id);
    if (!s) return page('Services', UI.empty('Service not found', 'It may have been removed.'));
    return page('Services',
      '<section class="hero"><div class="container"><p class="small"><a href="#/services" style="color:var(--gold)">← All services</a></p>' +
      '<h1>' + E(s.name) + '</h1><p class="lede">' + E(s.summary) + '</p>' +
      '<p class="lede"><b style="color:#fff">From PKR ' + Number(s.price).toLocaleString() + '</b> — final quote depends on scope.</p>' +
      '<div class="cta"><a class="btn btn-gold" href="' + (AUTH.current() ? '#/dashboard/new-request?s=' + s.id : '#/register') + '">Request this service</a>' +
      '<a class="btn btn-light" href="#/contact">Ask a question</a></div></div></section>' +
      '<section class="section container"><div class="two-col"><div class="card"><h3>What it covers</h3><p>' + E(s.detail) + '</p></div>' +
      '<div class="card"><h3>Includes</h3><ul class="inc">' + (s.includes || []).map(function (i) { return '<li>' + E(i) + '</li>'; }).join('') + '</ul></div></div></section>');
  }
  function projects(cat) {
    var all = DB.all('projects');
    var cats = ['All'].concat(all.map(function (p) { return p.category; }).filter(function (v, i, a) { return a.indexOf(v) === i; }));
    var shown = cat && cat !== 'All' ? all.filter(function (p) { return p.category === cat; }) : all;
    return page('Projects',
      '<section class="hero"><div class="container"><h1>Our Projects</h1>' +
      '<p class="lede">Selected work across our four services. Sample content for this demo — replace with your own portfolio.</p></div></section>' +
      '<section class="section container"><div class="pills" role="group" aria-label="Filter projects">' +
      cats.map(function (c) { return '<button data-cat="' + E(c) + '" aria-pressed="' + (c === (cat || 'All')) + '">' + E(c) + '</button>'; }).join('') + '</div>' +
      (shown.length ? '<div class="proj-grid">' + shown.map(projCard).join('') + '</div>' : UI.empty('No projects in this category', 'Try another filter.')) + '</section>');
  }
  function projectDetail(id) {
    var p = DB.get('projects', id);
    if (!p) return page('Projects', UI.empty('Project not found', 'It may have been removed.'));
    return page('Projects',
      '<section class="hero"><div class="container"><p class="small"><a href="#/projects" style="color:var(--gold)">← All projects</a></p>' +
      '<h1>' + E(p.title) + '</h1><p class="lede">' + E(p.summary) + '</p>' +
      '<div class="proj-meta"><span class="badge b-info">' + E(p.category) + '</span><span class="badge b-mute">' + E(p.year) + '</span></div></div></section>' +
      '<section class="section container"><div class="card" style="max-width:760px"><h3>About this project</h3><p>' + E(p.detail) + '</p></div></section>');
  }
  function contact() {
    return page('Contact',
      '<section class="hero"><div class="container"><h1>Contact Us</h1>' +
      '<p class="lede">Send a message and we reply within one business day. Or call, email or message us on WhatsApp.</p></div></section>' +
      '<section class="section container"><p class="demo-note">Demo form: messages are saved to this browser only. Never share real personal or financial details here.</p>' +
      '<div class="contact-grid"><div class="card"><h2>Send a message</h2>' +
      '<form id="contact-form" novalidate>' +
      '<div class="field"><label for="c-name">Full name</label><input id="c-name" name="name" required autocomplete="name"></div>' +
      '<div class="field"><label for="c-email">Email</label><input id="c-email" name="email" type="email" required autocomplete="email"></div>' +
      '<div class="field"><label for="c-subject">Subject</label><input id="c-subject" name="subject" required></div>' +
      '<div class="field"><label for="c-body">Message</label><textarea id="c-body" name="body" required></textarea></div>' +
      '<button class="btn btn-primary" type="submit">' + I('send') + ' Send message</button></form><div id="c-out"></div></div>' +
      '<aside class="info-card"><h2>Reach us directly</h2>' +
      '<div class="info-row">' + I('mail') + '<span><a href="mailto:hello@novabusiness.example">hello@novabusiness.example</a></span></div>' +
      '<div class="info-row">' + I('phone') + '<span><a href="tel:+923000000000">+92 300 0000000</a></span></div>' +
      '<div class="info-row">' + I('pin') + '<span>Office 4, Business Arcade, Main Boulevard, Lahore (demo address)</span></div>' +
      '<div class="info-row">' + I('clock') + '<span>Mon–Fri, 9:00–18:00 PKT</span></div>' +
      '<a class="wa-btn" href="https://wa.me/923000000000" target="_blank" rel="noopener">' + I('wa') + ' Chat on WhatsApp</a>' +
      '</aside></div></section>');
  }
  function bindContact() {
    var f = document.getElementById('contact-form');
    if (!f) return;
    f.onsubmit = function (e) {
      e.preventDefault();
      if (!UI.validate(f, {
        name: { required: true, label: 'Name' },
        email: { required: true, label: 'Email', email: true },
        subject: { required: true, label: 'Subject' },
        body: { required: true, label: 'Message' }
      })) return;
      var v = UI.formValues(f);
      DB.create('messages', { name: v.name, email: v.email, subject: v.subject, body: v.body, status: 'Open' });
      f.reset();
      document.getElementById('c-out').innerHTML = '<div class="success-note">Thank you — your message was received. We reply within one business day.</div>';
      UI.toast('Message sent', 'success');
    };
  }
  return {
    home: home, about: about, services: services, serviceDetail: serviceDetail,
    projects: projects, projectDetail: projectDetail, contact: contact,
    after: function () { burger(); bindContact(); bindPills(); }
  };
  function bindPills() {
    document.querySelectorAll('.pills button[data-cat]').forEach(function (b) {
      b.onclick = function () { location.hash = b.dataset.cat === 'All' ? '#/projects' : '#/projects/' + encodeURIComponent(b.dataset.cat); };
    });
  }
})();