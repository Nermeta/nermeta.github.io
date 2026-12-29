/**
 * Draws a recipe from the blocks in its Markdown (see _layouts/recipe.html). Also used by the Studio's preview.
 *
 *   ~~~ choices        rows of boxes      "Body (pick one)" then "- Cream cheese: 2 tbsp"
 *                      A row is (pick one), (pick any), (optional), or plain for something always in it.
 *                      "(melt first)" or "(soak overnight first)" after an amount shades the box and becomes a step; "- My own" is a blank to fill in.
 *   ~~~ combinations   one per line       "Mint chip: Cream cheese, White sugar, Spinach, mint"
 *   ~~~ steps          a nested list with the last step first; it is drawn as ingredients that merge.
 *                      {Sweetener} stands for what is picked in that row, {Anything else} for a combination's extras.
 *                      Lines before the list go across the top.
 */
(() => {
  const body = document.getElementById('rcBody'), sheet = document.getElementById('rcPrint');
  const title = body.dataset.title;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const block = name => { const c = body.querySelector(`.language-${name} code, code.language-${name}`); // Jekyll's markup, or plain Markdown's
    if (!c) return null; return { at: c.closest('.highlighter-rouge') || c.closest('pre'), lines: c.textContent.split('\n').filter(l => l.trim()) }; };
  const low = s => s.toLowerCase();

  /* ---- steps: a table where ingredients on the left merge as you move right ---- */
  const st = block('steps'), pre = [], plan = [];
  if (st) {
    const stack = [];
    for (const l of st.lines) {
      const m = l.match(/^(\s*)- (.*)$/);
      if (!m) { pre.push(l.trim()); continue; }
      const n = { text: m[2].trim(), in: [], pad: m[1].length };
      while (stack.length && stack.at(-1).pad >= n.pad) stack.pop();
      (stack.length ? stack.at(-1).in : plan).push(n); stack.push(n);
    }
  }
  // put what is picked into the plan; a step left with nothing to do is skipped
  const fill = () => {
    const used = new Set(), one = p => ({ text: p.what + (p.info ? ', ' + p.info : ''), in: [] }), cooked = p => p.prep ? { text: p.prep, in: [one(p)] } : one(p);
    const walk = n => {
      const slot = n.text.match(/^\{(.+)\}$/);
      if (slot) {
        if (low(slot[1]) === 'anything else') { used.add('extra'); return extra.map(x => ({ text: x, in: [] })); }
        const row = rows.find(r => low(r.name) === low(slot[1])); if (!row) return [{ text: slot[1], in: [] }];
        if (row.rule === 'pick one' && !row.on.size) return [{ text: `${row.name}: pick one`, blank: row.name, in: [] }];
        return got(row).map(cooked);
      }
      if (!n.in.length) return [{ text: n.text, in: [] }];
      const kids = n.in.flatMap(walk);
      return !kids.length ? [] : kids.length === 1 && n.in.length > 1 ? kids : [{ text: n.text, in: kids }];
    };
    const roots = plan.flatMap(walk);
    if (extra.length && !used.has('extra') && roots[0]?.in.length) roots[0].in.push(...extra.map(x => ({ text: x, in: [] })));
    return roots;
  };
  const merge = () => {
    const roots = fill();
    const deep = n => n.depth = n.in.length ? 1 + Math.max(...n.in.map(deep)) : 0;
    const count = n => n.rows = n.in.length ? n.in.reduce((t, c) => t + count(c), 0) : 1;
    const cols = Math.max(0, ...roots.map(deep)); roots.forEach(count);
    const trs = [], cell = (r, cls, text, rs, cs) => { const d = el('td', cls, text); d.rowSpan = rs; d.colSpan = cs; (trs[r] ||= []).push(d); return d; };
    // children first, so that the cells of a row are added left to right
    const draw = (n, r, until) => {
      let y = r;
      for (const c of n.in) { draw(c, y, n.depth); y += c.rows; }
      const d = cell(r, n.in.length ? 'do' : n.blank ? 'ing blank' : 'ing', n.text, n.rows, 1); if (n.blank) d.dataset.row = n.blank;
      if (until - n.depth > 1) cell(r, 'gap', '', n.rows, until - n.depth - 1);
    };
    let y = 0; for (const n of roots) { draw(n, y, cols + 1); y += n.rows; }
    const t = el('table', 'rc-steps');
    for (const p of pre) { const tr = t.insertRow(), d = el('td', 'pre', p); d.colSpan = cols + 1; tr.append(d); }
    for (const c of trs) t.insertRow().append(...c);
    return t;
  };
  const scroller = t => { const b = el('div', 'rc-scroll'); b.append(t); return b; };

  /* ---- choices: rows of boxes ---- */
  const ch = block('choices'), co = block('combinations');
  const rows = [], combos = [];
  if (ch) for (const l of ch.lines) {
    const o = l.match(/^\s*- ([^:]+)(?::\s*(.*))?$/);
    if (o) { const prep = /\s*\(([^()]+?) first\)/i, info = o[2] || ''; rows.at(-1).opts.push({ name: o[1].trim(), info: info.replace(prep, ''), prep: (info.match(prep) || [])[1] || '' }); continue; }
    const r = l.match(/^(.+?)(?:\s*\((pick one|pick any|optional)\))?\s*(?::\s*(.*))?$/i);
    rows.push({ name: r[1].trim(), rule: r[2] ? low(r[2]) : 'always', info: r[3] || '', opts: [], on: new Set() });
  }
  let step = 0; for (const r of rows) if (r.rule !== 'optional') r.no = ++step;
  if (co) for (const l of co.lines) { const i = l.indexOf(':'); combos.push({ name: l.slice(0, i).trim(), items: l.slice(i + 1).split(',').map(s => s.trim()).filter(Boolean) }); }
  // an item in a combination is one of the boxes if the name matches, or if exactly one box starts with it
  const find = item => {
    const all = rows.flatMap(r => r.opts.map(o => [r, o])), same = all.filter(([, o]) => low(o.name) === low(item));
    const starts = all.filter(([, o]) => !o.own && low(o.name).startsWith(low(item)));
    return same[0] || (starts.length === 1 ? starts[0] : null);
  };
  let extra = [], name = '';
  const start = () => { for (const r of rows) { r.on.clear(); const none = r.rule === 'pick one' && r.opts.find(o => low(o.name) === 'none'); if (none) r.on.add(none); } extra = []; };
  const got = r => r.rule === 'always' ? [{ what: r.name, info: r.info }] : [...r.on].filter(o => low(o.name) !== 'none').map(o => ({ what: o.name, info: o.info || (o.own ? '' : r.info), prep: o.prep }));
  const picked = () => rows.flatMap(got);
  const list = cls => { const ul = el('ul', cls); for (const p of picked()) ul.append(el('li', '', p.what + (p.info ? ', ' + p.info : '') + (p.prep ? ` (${p.prep} first)` : ''))); for (const x of extra) ul.append(el('li', '', x)); return ul; };
  const label = r => { const d = el('div', 'rc-label'); d.append(el('b', '', (r.no ? r.no + '. ' : '') + r.name)); const t = [r.rule === 'always' ? '' : r.rule[0].toUpperCase() + r.rule.slice(1), r.info].filter(Boolean).join(', '); if (t) d.append(el('span', '', t)); return d; };
  const chart = live => rows.map(r => {
    const row = el('div', 'rc-row ' + (r.rule === 'optional' ? 'optional' : '')), n = r.opts.length;
    const opts = el('div', 'rc-opts' + (n === 1 || !n ? ' one' : n === 2 || (n === 4 && !r.opts[3].own && low(r.opts[3].name) !== 'my own') ? ' two' : ''));
    for (const o of r.opts) {
      if (low(o.name) === 'my own' || o.own) {
        const w = el(live ? 'label' : 'div', 'rc-opt rc-own' + (n % 3 === 2 ? ' fill2' : '')); w.append(el('b', '', 'My own:'));
        if (live) { o.own = true; o.name = ''; const i = el('input'); i.type = 'text'; o.btn = w; o.input = i; w.append(i); i.addEventListener('input', () => {
          o.name = i.value.trim(); if (r.rule === 'pick one') r.on.clear(); o.name ? r.on.add(o) : r.on.delete(o); paint(); }); }
        opts.append(w); continue;
      }
      const b = el(live ? 'button' : 'div', 'rc-opt' + (o.prep ? ' prep' : '')); b.append(el('b', '', o.name)); if (o.info) b.append(el('span', '', o.info)); if (o.prep) b.append(el('span', 'first', `${o.prep} first`));
      if (live) { b.type = 'button'; o.btn = b; b.addEventListener('click', () => {
        const was = r.on.has(o), gap = r.rule === 'pick one' && !r.on.size; if (r.rule === 'pick one') r.on.clear(); was ? r.on.delete(o) : r.on.add(o);
        name = name && !gap && !name.startsWith('My ') ? `My ${low(name)}` : name; paint(); }); }
      opts.append(b);
    }
    if (!n) { const b = el('div', 'rc-opt'); b.append(el('b', '', r.info || r.name)); opts.append(b); }
    const l = label(r); if (!n) l.querySelector('span')?.remove(); row.append(l, opts);
    // on a phone each row folds up like a drop-down that shows what is picked
    if (live && n) { const f = el('button', 'rc-fold'); f.type = 'button'; r.fold = f; f.append(el('b', '', (r.no ? r.no + '. ' : '') + r.name), el('span')); f.onclick = () => f.setAttribute('aria-expanded', row.classList.toggle('open')); f.setAttribute('aria-expanded', 'false'); row.prepend(f); row.classList.add('folds'); }
    return row;
  });

  let mine, bar;
  function paint() {
    for (const r of rows) for (const o of r.opts) { if (o.own) { if (!r.on.has(o)) o.input.value = o.name = ''; } else o.btn.setAttribute('aria-pressed', r.on.has(o)); }
    for (const r of rows) if (r.fold) r.fold.lastChild.textContent = [...r.on].map(o => o.name).join(', ') || (r.rule === 'optional' ? 'Optional' : r.rule === 'pick any' ? 'Pick any' : 'Pick one');
    bar?.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.n === name));
    const todo = rows.filter(r => r.rule === 'pick one' && !r.on.size);
    mine.replaceChildren(el('h2', '', name || `Your ${low(title)}`));
    mine.append(st ? scroller(merge()) : list(''));
    if (todo.length) mine.append(el('p', 'rc-todo', 'Still to pick: ' + todo.map(r => low(r.name)).join(', ')));
    const acts = el('div', 'rc-acts'), a = el('button', 'main', 'Print this one'), b = el('button', '', 'Print the whole chart');
    a.onclick = () => print1(); b.onclick = () => printAll(); acts.append(a, b); mine.append(acts);
  }
  const method = () => [...body.children].filter(e => !e.matches('.rc-tool')).map(e => { const c = e.cloneNode(true); c.querySelectorAll('button').forEach(x => x.remove()); return c; });
  const go = (...parts) => { sheet.replaceChildren(...parts); window.print(); };
  function print1() {
    let main;
    if (st) { main = merge(); main.querySelectorAll('.blank').forEach(d => d.textContent = d.dataset.row + ': ______________'); }
    else { main = list('list'); for (const r of rows.filter(r => r.rule === 'pick one' && !r.on.size)) main.append(el('li', '', `${r.name}: ______________________`)); }
    go(el('h1', '', name || title), el('p', '', name ? title : ''), main, ...method());
  }
  function printAll() {
    const pairs = el('div', 'pairs'); for (const c of combos) { const d = el('div'); d.append(el('b', '', c.name), el('br'), c.items.join(', ')); pairs.append(d); }
    go(el('h1', '', title), el('p', '', 'Pick one box from each solid row. Dashed rows are optional.' + (rows.some(r => r.opts.some(o => o.prep)) ? ' Shaded boxes need something done first.' : '')), ...chart(false), ...(combos.length ? [el('h2', '', 'Combinations to try'), pairs] : []), ...method());
  }

  if (ch) {
    start();
    const tool = el('div', 'rc-tool');
    if (combos.length) {
      bar = el('div', 'rc-combos'); bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Combinations');
      for (const c of [{ name: '', items: [] }, ...combos]) { const b = el('button', '', c.name || 'Build my own'); b.type = 'button'; b.dataset.n = c.name; b.onclick = () => {
        start(); name = c.name; for (const i of c.items) { const f = find(i); if (!f) { extra.push(i); continue; } if (f[0].rule === 'pick one') f[0].on.clear(); f[0].on.add(f[1]); } paint(); }; bar.append(b); }
      tool.append(bar);
    }
    tool.append(...chart(true));
    if (rows.some(r => r.opts.some(o => o.prep))) { const k = el('p', 'rc-key'); k.append(el('i'), 'Shaded boxes need something done first'); tool.append(k); }
    mine = el('section', 'rc-mine'); tool.append(mine);
    ch.at.replaceWith(tool); co?.at.remove(); st?.at.remove(); paint();
  } else {
    if (st) st.at.replaceWith(scroller(merge()));
    const acts = el('div', 'rc-acts rc-tool'), a = el('button', 'main', 'Print'); a.onclick = () => go(el('h1', '', title), ...method()); acts.append(a); body.append(acts);
  }
  // printing from the browser's own menu works too
  addEventListener('beforeprint', () => { if (!sheet.children.length) sheet.append(el('h1', '', title), ...(ch ? [st ? merge() : list('list')] : []), ...method()); });
  addEventListener('afterprint', () => sheet.replaceChildren());
})();
