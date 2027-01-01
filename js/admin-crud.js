/* admin-crud.js — shared CRUD engine for the Services and Projects admin screens.
   Each module is described once in MODS; the list, search, sort, pagination,
   create/edit form, validation and delete-confirm all come from that definition. */
var MODS = {
  services: {
    title: 'Services', icon: 'layers', label: 'name',
    columns: [['name', 'Name'], ['price', 'Price (PKR)']],
    search: ['name', 'summary'],
    fields: [
      { name: 'name', label: 'Service name', required: true },
      { name: 'slug', label: 'URL slug', required: true },
      { name: 'icon', label: 'Icon (home, code, megaphone, compass, pen, layers)', required: false },
      { name: 'price', label: 'Starting price (PKR)', type: 'number', required: true },
      { name: 'summary', label: 'Short summary', type: 'textarea', required: true },
      { name: 'detail', label: 'Full description', type: 'textarea', required: false },
      { name: 'includes', label: 'Includes (one per line)', type: 'textarea', required: false, lines: true }
    ]
  },
  projects: {
    title: 'Projects', icon: 'briefcase', label: 'title',
    columns: [['title', 'Title'], ['category', 'Category'], ['year', 'Year']],
    search: ['title', 'category', 'summary'],
    fields: [
      { name: 'title', label: 'Project title', required: true },
      { name: 'category', label: 'Category (Web, Marketing, Branding, Consulting)', required: true },
      { name: 'year', label: 'Year', type: 'number', required: true },
      { name: 'art', label: 'Card art style (art-a to art-d)', required: false },
      { name: 'summary', label: 'One-line summary', required: true },
      { name: 'detail', label: 'Full description', type: 'textarea', required: false }
    ]
  }
};
var ADMINCRUD = (function () {
  var E = UI.esc, I = UI.icon;
  var state = { services: { q: '', page: 1 }, projects: { q: '', page: 1 } };
  function list(m, page) {
    var md = MODS[m];
    var st = state[m];
    st.page = page || 1;
    var res = DB.list(m, { q: st.q, search: md.search, sort: 'id', dir: 'asc', page: st.page, perPage: 6 });
    var head = md.columns.map(function (c) { return '<th>' + E(c[1]) + '</th>'; }).join('');
    var rows = res.rows.map(function (r) {
      return '<tr>' + md.columns.map(function (c) {
        var v = r[c[0]];
        if (c[0] === 'price') v = Number(v).toLocaleString();
        return '<td>' + E(v == null ? '—' : v) + '</td>';
      }).join('') +
        '<td class="row-actions"><a class="icon-btn" href="#/' + (m === 'services' ? 'services' : 'projects') + '/' + r.id + '" title="View on site">' + I('eye') + '</a>' +
        '<button class="icon-btn" data-edit="' + r.id + '" title="Edit">' + I('edit') + '</button>' +
        '<button class="icon-btn" data-del="' + r.id + '" title="Delete" aria-label="Delete">' + I('trash') + '</button></td></tr>';
    }).join('');
    return '<div class="list-head"><h1>' + E(md.title) + '</h1>' +
      '<button class="btn btn-primary" id="add-btn">' + I('plus') + ' Add ' + E(md.title.replace(/s$/, '')) + '</button></div>' +
      '<div class="toolbar"><div class="field"><label for="crud-q">Search</label><input id="crud-q" type="search" value="' + E(st.q) + '" placeholder="Search…"></div></div>' +
      (res.rows.length
        ? '<div class="table-wrap"><table><thead><tr>' + head + '<th>Actions</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
          '<div id="crud-pager">' + UI.pager(res, function (p) { redraw(m, p); }) + '</div>'
        : UI.empty('Nothing to show', 'No records match. Add one or clear the search.'));
  }
  function form(m, rec) {
    var md = MODS[m];
    return '<h2>' + (rec ? 'Edit' : 'Add') + ' ' + E(md.title.replace(/s$/, '')) + '</h2>' +
      '<form id="crud-form" novalidate><div class="form-grid">' +
      md.fields.map(function (f) {
        var v = rec ? (rec[f.name] == null ? '' : rec[f.name]) : '';
        if (f.lines && Array.isArray(v)) v = v.join('\n');
        return '<div class="field' + (f.type === 'textarea' ? ' full' : '') + '"><label for="f-' + f.name + '">' + E(f.label) + '</label>' +
          (f.type === 'textarea'
            ? '<textarea id="f-' + f.name + '" name="' + f.name + '">' + E(v) + '</textarea>'
            : '<input id="f-' + f.name + '" name="' + f.name + '" type="' + (f.type || 'text') + '" value="' + E(v) + '">') +
          '</div>';
      }).join('') + '</div>' +
      '<div class="form-actions"><button class="btn btn-primary" type="submit">Save</button>' +
      '<button class="btn btn-ghost" type="button" id="crud-cancel">Cancel</button></div></form>';
  }
  function openForm(m, rec) {
    var md = MODS[m];
    var mo = UI.modal(form(m, rec));
    var f = mo.root.querySelector('#crud-form');
    f.onsubmit = function (e) {
      e.preventDefault();
      var rules = {};
      md.fields.forEach(function (fl) {
        if (fl.required) rules[fl.name] = { required: true, label: fl.label };
      });
      if (!UI.validate(f, rules)) return;
      var v = UI.formValues(f);
      md.fields.forEach(function (fl) {
        if (fl.lines) v[fl.name] = v[fl.name] ? v[fl.name].split('\n').map(function (s) { return s.trim(); }).filter(Boolean) : [];
        if (fl.type === 'number') v[fl.name] = Number(v[fl.name]) || 0;
      });
      if (rec) { DB.update(m, rec.id, v); UI.toast('Record updated.', 'success'); }
      else { DB.create(m, v); UI.toast('Record created.', 'success'); }
      mo.close();
      redraw(m, 1);
    };
    mo.root.querySelector('#crud-cancel').onclick = function () { mo.close(); };
  }
  async function del(m, id) {
    var ok = await UI.confirm({
      title: 'Delete this record?',
      body: 'This removes it from the website. This cannot be undone.',
      danger: true, yes: 'Delete'
    });
    if (!ok) return;
    DB.remove(m, id);
    UI.toast('Record deleted.', 'success');
    redraw(m, state[m].page);
  }
  function bind(m) {
    var q = document.getElementById('crud-q');
    if (q) q.oninput = function () { state[m].q = q.value; redraw(m, 1); };
    var add = document.getElementById('add-btn');
    if (add) add.onclick = function () { openForm(m, null); };
    document.querySelectorAll('[data-edit]').forEach(function (b) {
      b.onclick = function () { openForm(m, DB.get(m, b.dataset.edit)); };
    });
    document.querySelectorAll('[data-del]').forEach(function (b) {
      b.onclick = function () { del(m, b.dataset.del); };
    });
  }
  function redraw(m, page) {
    var host = document.querySelector('main.view');
    if (!host) return;
    var keep = host.querySelector('.list-head h1');
    host.innerHTML = list(m, page);
    bind(m);
    UI.bindPager(document.getElementById('crud-pager'), function (p) { redraw(m, p); });
  }
  return {
    screen: function (m) { return ADMIN.render(MODS[m].title, list(m)); },
    after: function (m) {
      bind(m);
      UI.bindPager(document.getElementById('crud-pager'), function (p) { redraw(m, p); });
    }
  };
})();