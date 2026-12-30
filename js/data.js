/* data.js — the ONLY file that touches localStorage.
   Screens call list / get / create / update / remove / cancel,
   so the storage can later be replaced by a real API without
   changing any screen. */
var DB = (function () {
  var P = 'sms_';
  var currentUser = { name: 'system', role: 'system' };

  function load(m) {
    try {
      var raw = localStorage.getItem(P + m);
      return raw ? JSON.parse(raw) : [];
    } catch (e) { return []; }
  }
  function save(m, rows) { localStorage.setItem(P + m, JSON.stringify(rows)); }
  function nextId(m) {
    return load(m).reduce(function (mx, r) { return Math.max(mx, Number(r.id) || 0); }, 0) + 1;
  }
  function audit(action, m, detail) {
    var rows = load('audit_log');
    rows.unshift({
      id: nextId('audit_log'),
      ts: new Date().toISOString(),
      user: currentUser.name,
      role: currentUser.role,
      action: action,
      module: m,
      detail: detail || ''
    });
    save('audit_log', rows.slice(0, 500));
  }
  function labelOf(m, rec) {
    var md = window.MODS ? MODS[m] : null;
    if (!md || !rec) return 'record #' + (rec && rec.id);
    if (typeof md.label === 'function') return String(md.label(rec));
    return String(rec[md.label] || rec.title || 'record #' + rec.id);
  }
  function all(m) { return load(m); }
  function get(m, id) {
    var found = load(m).filter(function (r) { return String(r.id) === String(id); });
    return found[0] || null;
  }
  /* list(m, opts) -> { rows, total, page, pages }
     opts: q (search text), search (field names), filter + value,
     sort, dir ('asc'|'desc'), page, perPage */
  function list(m, o) {
    o = o || {};
    var rows = load(m);
    if (o.q) {
      var q = String(o.q).toLowerCase();
      var fields = o.search || [];
      rows = rows.filter(function (r) {
        return fields.some(function (f) {
          return String(r[f] == null ? '' : r[f]).toLowerCase().indexOf(q) >= 0;
        });
      });
    }
    if (o.filter && o.value) {
      rows = rows.filter(function (r) { return String(r[o.filter]) === String(o.value); });
    }
    if (o.sort) {
      var dir = o.dir === 'asc' ? 1 : -1;
      rows = rows.slice().sort(function (a, b) {
        var x = a[o.sort], y = b[o.sort];
        if (typeof x === 'number' && typeof y === 'number') return (x - y) * dir;
        return String(x == null ? '' : x).localeCompare(String(y == null ? '' : y), undefined, { numeric: true }) * dir;
      });
    }
    var total = rows.length;
    var perPage = o.perPage || 8;
    var pages = Math.max(1, Math.ceil(total / perPage));
    var page = Math.min(Math.max(1, o.page || 1), pages);
    return { rows: rows.slice((page - 1) * perPage, page * perPage), total: total, page: page, pages: pages };
  }
  function create(m, data) {
    var rows = load(m);
    var rec = Object.assign({ id: nextId(m) }, data, { created_at: new Date().toISOString() });
    rows.push(rec);
    save(m, rows);
    audit('create', m, labelOf(m, rec));
    return rec;
  }
  function update(m, id, data) {
    var rows = load(m);
    var i = -1;
    for (var k = 0; k < rows.length; k++) { if (String(rows[k].id) === String(id)) { i = k; break; } }
    if (i < 0) return null;
    rows[i] = Object.assign({}, rows[i], data, { updated_at: new Date().toISOString() });
    save(m, rows);
    audit('update', m, labelOf(m, rows[i]));
    return rows[i];
  }
  function remove(m, id) {
    var rows = load(m);
    var rec = get(m, id);
    if (!rec) return false;
    save(m, rows.filter(function (r) { return String(r.id) !== String(id); }));
    audit('delete', m, labelOf(m, rec));
    return true;
  }
  function removeWhere(m, fn, why) {
    var rows = load(m);
    var keep = rows.filter(function (r) { return !fn(r); });
    var removed = rows.length - keep.length;
    save(m, keep);
    audit('delete', m, removed + ' records cleared — ' + (why || ''));
    return removed;
  }
  /* Money, payroll and subscription records are never erased:
     they are cancelled or reversed, and the reason is kept. */
  function cancel(m, id, reason, status) {
    var rec = get(m, id);
    if (!rec) return null;
    var st = status || 'Cancelled';
    var upd = update(m, id, { status: st, cancel_reason: reason, cancelled_at: new Date().toISOString() });
    audit(st === 'Reversed' ? 'reverse' : 'cancel', m, labelOf(m, rec) + ' — reason: ' + reason);
    return upd;
  }
  /* Bulk save for attendance and marks: one audit entry for the batch. */
  function upsertMany(m, matchFn, items) {
    var rows = load(m);
    var created = 0, updated = 0;
    items.forEach(function (it) {
      var i = -1;
      for (var k = 0; k < rows.length; k++) { if (matchFn(rows[k], it)) { i = k; break; } }
      if (i >= 0) {
        rows[i] = Object.assign({}, rows[i], it.data, { updated_at: new Date().toISOString() });
        updated++;
      } else {
        rows.push(Object.assign({ id: nextId(m) }, it.match, it.data, { created_at: new Date().toISOString() }));
        created++;
      }
    });
    save(m, rows);
    audit('upsert', m, created + ' created, ' + updated + ' updated');
    return { created: created, updated: updated };
  }
  function exportAll() {
    var out = {};
    Object.keys(localStorage).forEach(function (k) {
      if (k.indexOf(P) === 0) {
        try { out[k.slice(P.length)] = JSON.parse(localStorage.getItem(k)); } catch (e) {}
      }
    });
    return out;
  }
  function importAll(obj) {
    var n = 0;
    Object.keys(obj).forEach(function (m) {
      if (Array.isArray(obj[m])) { save(m, obj[m]); n += obj[m].length; }
    });
    audit('import', 'settings', 'Imported ' + n + ' records from JSON file');
    return n;
  }
  function wipeAll() {
    Object.keys(localStorage).forEach(function (k) {
      if (k.indexOf(P) === 0) localStorage.removeItem(k);
    });
  }
  return {
    get currentUser() { return currentUser; },
    set currentUser(u) { currentUser = u || { name: 'system', role: 'system' }; },
    all: all, get: get, list: list, create: create, update: update,
    remove: remove, removeWhere: removeWhere, cancel: cancel,
    upsertMany: upsertMany, audit: audit,
    exportAll: exportAll, importAll: importAll, wipeAll: wipeAll
  };
})();