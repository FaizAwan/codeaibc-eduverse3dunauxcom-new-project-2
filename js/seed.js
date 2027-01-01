/* seed.js — realistic sample data, inserted once on first visit.
   Everything is clearly demo content; the admin can reset it in Settings. */
var SEED = (function () {
  function hash(s) { return btoa(unescape(encodeURIComponent('nova:' + s))).slice(0, 32); }
  function seed() {
    if (DB.all('services').length) return; // already seeded
    DB.currentUser = { name: 'seed', role: 'system' };

    var svcs = [
      { name: 'Web Development', slug: 'web-development', icon: 'code', price: 85000,
        summary: 'Fast, responsive business websites and web apps built with modern standards.',
        detail: 'We plan, design, build and launch websites that load quickly, rank well and convert visitors into customers. Every build includes responsive layouts, accessibility basics, analytics hooks and a handover walkthrough for your team.',
        includes: ['Discovery workshop and sitemap', 'Custom responsive design', 'CMS or hand-coded build', 'SEO fundamentals and analytics', 'Launch support for 30 days'] },
      { name: 'Digital Marketing', slug: 'digital-marketing', icon: 'megaphone', price: 45000,
        summary: 'Campaigns, content and social media that reach the right audience.',
        detail: 'From paid search to content calendars, we run measurable campaigns and report on what actually changed: traffic, leads and cost per result.',
        includes: ['Channel strategy and budget plan', 'Content and creative production', 'Campaign setup and management', 'Monthly performance report'] },
      { name: 'Business Consulting', slug: 'business-consulting', icon: 'compass', price: 60000,
        summary: 'Practical advice on operations, growth and process improvement.',
        detail: 'We review how your business works today, find the bottlenecks, and agree a prioritised plan you can actually execute — not a 90-page report nobody reads.',
        includes: ['Operations review', 'Growth opportunity map', 'Process improvement plan', 'Follow-up sessions'] },
      { name: 'Graphic Design', slug: 'graphic-design', icon: 'pen', price: 30000,
        summary: 'Logos, brand systems and marketing collateral with consistent quality.',
        detail: 'Identity design and print/digital collateral built on a simple brand system, delivered with source files and usage guidelines.',
        includes: ['Logo and brand marks', 'Colour and type system', 'Stationery and social templates', 'Source files and guidelines'] }
    ];
    svcs.forEach(function (s) { DB.create('services', s); });

    var projects = [
      { title: 'Meridian Trading Portal', category: 'Web', art: 'art-a', year: 2024,
        summary: 'A B2B ordering portal with customer accounts and order tracking.',
        detail: 'Meridian needed to replace spreadsheet-based ordering. We built a responsive portal where wholesale customers place and track orders, and staff manage the catalogue from a simple dashboard. The project shipped in three phases with staff training at each step.' },
      { title: 'Crescent Foods Campaign', category: 'Marketing', art: 'art-b', year: 2024,
        summary: 'Seasonal campaign across social channels with weekly reporting.',
        detail: 'A twelve-week campaign built around product launches. We produced the creative, scheduled the calendar and reported weekly on reach, clicks and enquiries. Budgets were shifted mid-campaign toward the best-performing channels.' },
      { title: 'Northline Logistics Brand', category: 'Branding', art: 'art-c', year: 2023,
        summary: 'Full identity system for a freight and warehousing company.',
        detail: 'Northline had grown by acquisition and carried three different logos. We consolidated the group under one identity: a new mark, a colour and type system, vehicle livery guidelines and stationery templates.' },
      { title: 'Atlas Fitness Platform', category: 'Web', art: 'art-d', year: 2023,
        summary: 'Class booking website with member accounts and schedules.',
        detail: 'A gym chain needed one place for schedules, trainers and bookings. Members book classes online; staff update schedules without touching code. The site is fully responsive and works well on older phones, which mattered for their audience.' },
      { title: 'GreenLeaf Retail Launch', category: 'Marketing', art: 'art-b', year: 2023,
        summary: 'Store-opening campaign with local targeting and printed collateral.',
        detail: 'For a new retail location we combined local social targeting with in-store materials from the same design system, so the message matched on screen and on the shop floor.' },
      { title: 'Halden & Co Operations Plan', category: 'Consulting', art: 'art-a', year: 2024,
        summary: 'Process review and 12-month improvement roadmap for a services firm.',
        detail: 'A 70-person consultancy was growing but its admin processes were not. We mapped the delivery pipeline, removed two approval steps, and wrote a roadmap the partners approved in one session.' },
      { title: 'Sable Interiors Collateral', category: 'Branding', art: 'art-c', year: 2023,
        summary: 'Portfolio book, proposal templates and social kit for a studio.',
        detail: 'An interiors studio needed materials that matched the quality of its work. We designed a printed portfolio book, editable proposal templates and a social media kit.' },
      { title: 'Vantage SaaS Landing', category: 'Web', art: 'art-d', year: 2024,
        summary: 'Marketing site and pricing page for a software startup.',
        detail: 'A focused five-page site with clear pricing, an onboarding flow and analytics from day one. The startup uses the same page structure for campaign experiments.' }
    ];
    projects.forEach(function (p) { DB.create('projects', p); });

    DB.create('customers', {
      name: 'Site Administrator', email: 'admin@nova.test', company: 'NOVA BUSINESS',
      pass: hash('demo1234'), role: 'admin', status: 'Active', phone: '+92 300 0000000'
    });
    var custs = [
      { name: 'Sara Ahmed', email: 'sara@meridian.test', company: 'Meridian Trading', phone: '+92 321 4567890' },
      { name: 'Bilal Khan', email: 'bilal@northline.test', company: 'Northline Logistics', phone: '+92 333 7654321' },
      { name: 'Ayesha Malik', email: 'ayesha@atlasfit.test', company: 'Atlas Fitness', phone: '+92 345 1122334' }
    ];
    custs.forEach(function (c) {
      DB.create('customers', Object.assign({ pass: hash('demo1234'), role: 'customer', status: 'Active' }, c));
    });

    var reqs = [
      { customer_id: 2, customer_name: 'Sara Ahmed', service: 'Web Development', details: 'We need a customer ordering portal with about 200 wholesale accounts.', status: 'In progress', created_days_ago: 9 },
      { customer_id: 2, customer_name: 'Sara Ahmed', service: 'Digital Marketing', details: 'Launch campaign for the new portal.', status: 'New', created_days_ago: 2 },
      { customer_id: 3, customer_name: 'Bilal Khan', service: 'Graphic Design', details: 'Vehicle livery refresh for 12 delivery vans.', status: 'Completed', created_days_ago: 40 },
      { customer_id: 4, customer_name: 'Ayesha Malik', service: 'Web Development', details: 'Class booking feature for our gym website.', status: 'In review', created_days_ago: 5 },
      { customer_id: 4, customer_name: 'Ayesha Malik', service: 'Business Consulting', details: 'Advice on opening a second location.', status: 'New', created_days_ago: 1 }
    ];
    reqs.forEach(function (r) {
      var d = r.created_days_ago;
      delete r.created_days_ago;
      var rec = DB.create('requests', Object.assign({ created_at: new Date(Date.now() - d * 864e5).toISOString() }, r));
      rec.created_at = new Date(Date.now() - d * 864e5).toISOString();
      DB.update('requests', rec.id, {});
    });

    var msgs = [
      { name: 'Imran Sheikh', email: 'imran@example.test', subject: 'Partnership enquiry', body: 'We run an accounting firm and would like to discuss referring clients for website work.', status: 'Open' },
      { name: 'Fatima Noor', email: 'fatima@example.test', subject: 'Pricing question', body: 'Does the web development price include hosting and domain?', status: 'Replied' }
    ];
    msgs.forEach(function (m) { DB.create('messages', m); });
  }
  return { seed: seed, hash: hash };
})();