/* ui.js — small shared helpers: DOM building, icons, toasts, modals,
   confirm dialogs, badges, pagination and empty states. */
var UI = (function () {
  var ICONS = {
    home: 'M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1z',
    info: 'M12 8h.01M11 12h1v4h1M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18z',
    users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 7a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
    briefcase: 'M3 7h6l2-2h6a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2',
    layers: 'M12 2 2 7l10 5 10-5zM2 12l10 5 10-5M2 17l10 5 10-5',
    mail: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 6l-10 7L2 6',
    phone: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.8 2.1z',
    pin: 'M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM12 12a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z',
    chat: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
    wa: 'M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zM8.5 7.5c.3 0 .6 0 .8.5l.8 1.8c.1.3 0 .6-.2.8l-.5.6c.6 1.2 1.6 2.2 2.8 2.8l.6-.5c.2-.2.5-.3.8-.2l1.8.8c.5.2.5.5.5.8 0 1.4-1.2 2.2-2.4 2.2-3.4-.3-6.4-3.3-6.7-6.7 0-1.2.8-2.4 2.2-2.4z',
    code: 'm8 6-6 6 6 6M16 6l6 6-6 6',
    megaphone: 'M3 11v2a1 1 0 0 0 1 1h2l4 4V7L6 11H4a1 1 0 0 0-1 1zM14 8a4 4 0 0 1 0 8M17 5a8 8 0 0 1 0 14',
    compass: 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zM15.5 8.5l-2 5-5 2 2-5z',
    pen: 'M12 19l7-7 3 3-7 7-3-3zM18 13l-1.5-7.5L2 2l3.5 14.5L13 18zM5 5l3.5 3.5',
    chart: 'M3 3v18h18M7 15v3M12 9v9M17 5v13',
    settings: 'M12 15a3 3 0 1 1 0-6 3 3 0 0 1 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1A1.7 1.7 0 0 0 7 19.4l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 13.6H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 7l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9.4A1.7 1.7 0 0 0 10.4 3V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9v.1a1.7 1.7 0 0 0 1.6 1h.1a2 2 0 1 1 0 4H21a1.7 1.7 0 0 0-1.6 1z',
    plus: 'M12 5v14M5 12h14',
    search: 'm21 21-4.3-4.3M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0z',
    eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7zM12 15a3 3 0 1 1 0-6 3 3 0 0 1 0 6z',
    edit: 'M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4z',
    trash: 'M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M10 11v6M14 11v6',
    logout: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
    check: 'm20 6-11 11-5-5',
    x: 'M18 6 6 18M6 6l12 12',
    menu: 'M3 6h18M3 12h18M3 18h18',
    send: 'm22 2-7 20-4-9-9-4z',
    file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6',
    clock: 'M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18zM12 7v5l3 3'
  };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function icon(name, cls) {
    return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (ICONS[name] || ICONS.info) + '"/></svg>';
  }
  function toast(msg, type) {
    var box = document.getElementById('toasts');
    var t = document.createElement('div');
    t.className = 'toast ' + (type || '');
    t.textContent = msg;
    box.appendChild(t);
    setTimeout(function () { t.remove(); }, 3600);
  }
  /* Modal helper: modal(html) -> {root, close}. Closes on overlay click and Escape. */
  function modal(html) {
    var root = document.getElementById('modal-root');
    var overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = '<div class="modal" role="dialog" aria-modal="true">' + html + '</div>';
    root.appendChild(overlay);
    function close() { overlay.remove(); document.removeEventListener('keydown', onKey); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
    document.addEventListener('keydown', onKey);
    return { root: overlay, close: close };
  }
  /* confirm(opts) -> Promise<boolean>; used before every delete. */
  function confirm(opts) {
    return new Promise(function (resolve) {
      var m = modal(
        '<h2>' + esc(opts.title || 'Are you sure?') + '</h2>' +
        '<p class="muted">' + esc(opts.body || '') + '</p>' +
        '<div class="modal-actions">' +
        '<button class="btn btn-ghost" data-no>Cancel</button>' +
        '<button class="btn ' + (opts.danger ? 'btn-danger' : 'btn-primary') + '" data-yes>' + esc(opts.yes || 'Confirm') + '</button>' +
        '</div>'
      );
      m.root.querySelector('[data-no]').focus();
      m.root.querySelector('[data-no]').onclick = function () { m.close(); resolve(false); };
      m.root.querySelector('[data-yes]').onclick = function () { m.close(); resolve(true); };
    });
  }
  var BADGE = {
    'New': 'b-info', 'In review': 'b-warn', 'In progress': 'b-warn',
    'Completed': 'b-ok', 'Cancelled': 'b-bad', 'Active': 'b-ok',
    'Inactive': 'b-mute', 'Open': 'b-info', 'Closed': 'b-mute', 'Replied': 'b-ok'
  };
  function badge(status) {
    return '<span class="badge ' + (BADGE[status] || 'b-mute') + '">' + esc(status || '—') + '</span>';
  }
  function empty(title, hint) {
    return '<div class="empty"><h3>' + esc(title) + '</h3><p class="muted">' + esc(hint || '') + '</p></div>';
  }
  /* pager(result, go) — result comes from DB.list() */
  function pager(res, go) {
    if (res.pages <= 1) return '<div class="pager"><span>' + res.total + ' record' + (res.total === 1 ? '' : 's') + '</span></div>';
    var btns = '';
    for (var p = 1; p <= res.pages; p++) {
      btns += '<button class="btn ' + (p === res.page ? 'btn-primary' : 'btn-ghost') + '" data-page="' + p + '">' + p + '</button>';
    }
    return '<div class="pager"><span>Page ' + res.page + ' of ' + res.pages + ' — ' + res.total + ' records</span>' +
      '<span class="pg-btns">' + btns + '</span></div>';
  }
  function bindPager(container, go) {
    container.querySelectorAll('[data-page]').forEach(function (b) {
      b.onclick = function () { go(Number(b.dataset.page)); };
    });
  }
  /* formValues(form) -> object of named field values */
  function formValues(form) {
    var out = {};
    form.querySelectorAll('input[name], select[name], textarea[name]').forEach(function (f) {
      out[f.name] = f.type === 'checkbox' ? f.checked : f.value.trim();
    });
    return out;
  }
  /* validate(form, rules) — rules: {name:{required:true,label:'Email',email:true,min:6}} */
  function validate(form, rules) {
    var ok = true;
    form.querySelectorAll('.field.invalid').forEach(function (f) { f.classList.remove('invalid'); });
    form.querySelectorAll('.field-error').forEach(function (e) { e.remove(); });
    Object.keys(rules).forEach(function (name) {
      var r = rules[name];
      var input = form.querySelector('[name="' + name + '"]');
      if (!input) return;
      var v = (input.value || '').trim();
      var msg = '';
      if (r.required && !v) msg = r.label + ' is required.';
      else if (r.email && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = 'Enter a valid email address.';
      else if (r.min && v && v.length < r.min) msg = r.label + ' must be at least ' + r.min + ' characters.';
      else if (r.same && v !== form.querySelector('[name="' + r.same + '"]').value) msg = r.label + ' do not match.';
      if (msg) {
        ok = false;
        var field = input.closest('.field');
        field.classList.add('invalid');
        var p = document.createElement('p');
        p.className = 'field-error';
        p.textContent = msg;
        field.appendChild(p);
      }
    });
    return ok;
  }
  return {
    esc: esc, icon: icon, toast: toast, modal: modal, confirm: confirm,
    badge: badge, empty: empty, pager: pager, bindPager: bindPager,
    formValues: formValues, validate: validate
  };
})();