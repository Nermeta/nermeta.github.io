/**
 * Draws a recipe from the blocks in its Markdown (see _layouts/recipe.html). Also used by the Studio's preview.
 *
 *   ~~~ choices        rows of boxes      "Body (pick one)" then "- Cream cheese: 2 tbsp"
 *                      A row is (pick one), (pick any), (optional), or plain for something always in it.
 *                      "Volume adder (share): ⅓ cup" is pick any, with amounts that together stay within ⅓ cup (see amounts.js).
 *                      There, "- Carrots: 1 cup = 96 g" lets that box be measured by weight too.
 *                      "(melt first)" or "(soak overnight first)" after an amount shades the box and becomes a step; "- My own" is a blank to fill in.
 *                      "- Sweet potato purée: 1 cup (custard: ½)" is ½ cup when Custard is picked. A row's own amount can say this too.
 *   ~~~ combinations   one per line       "Mint chip: Cream cheese, White sugar, Spinach, mint"
 *                      In a shared row an amount can go first: "2 tbsp Carrots". Boxes without one split what is left.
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
    if (o) { const prep = /\s*\(([^():]+?) first\)/i, info = o[2] || ''; rows.at(-1).opts.push({ name: o[1].trim(), info: info.replace(prep, ''), prep: (info.match(prep) || [])[1] || '' }); continue; }
    const r = l.match(/^(.+?)(?:\s*\((pick one|pick any|optional|share)\))?\s*(?::\s*(.*))?$/i), rule = r[2] ? low(r[2]) : 'always';
    rows.push({ name: r[1].trim(), rule, info: r[3] || '', opts: [], on: new Set(), total: rule === 'share' ? Amounts.limit(r[3]) : null });
  }
  let step = 0; for (const r of rows) if (r.rule !== 'optional') r.no = ++step;
  if (co) for (const l of co.lines) { const i = l.indexOf(':'); combos.push({ name: l.slice(0, i).trim(), items: l.slice(i + 1).split(',').map(s => s.trim()).filter(Boolean) }); }
  // an item in a combination is one of the boxes if the name matches, or if exactly one box starts with it
  const find = item => {
    const all = rows.flatMap(r => r.opts.map(o => [r, o])), same = all.filter(([, o]) => low(o.name) === low(item));
    const starts = all.filter(([, o]) => !o.own && low(o.name).startsWith(low(item)));
    if (same[0] || starts.length === 1) return same[0] || starts[0];
    const m = Amounts.lead(item), hit = m && find(m[1]); // "2 tbsp Carrots"
    return hit && hit[0].total ? [hit[0], hit[1], m[0]] : null;
  };

  /* ---- amounts that depend on another box: "1 cup (custard: ½)" ---- */
  for (const x of rows.flatMap(r => [r, ...r.opts])) {
    const w = Amounts.whens(x.info); x.ifs = w.ifs.map(i => ({ ...i, hit: find(i.name) })).filter(i => i.hit);
    x.base = x.ifs.length === w.ifs.length ? w.info : x.info;
  }
  const active = x => x.ifs.find(i => i.hit[0].on.has(i.hit[1]));
  const now = (x, base = x.base) => { const i = active(x); return i ? Amounts.swap(base, i.amt) : base; };
  const infoOf = (r, o) => (o.own ? '' : now(o, o.base || now(r)));
  const out = x => { const i = active(x); return !!i && Amounts.skipped(i.amt); };
  const because = (x, text) => { const i = active(x); return i ? `${Amounts.skipped(i.amt) ? 'leave out' : text}, with ${low(i.hit[1].name)}` : x.info; };
  const limits = () => { for (const r of rows) if (r.rule === 'share') r.total = Amounts.limit(now(r)) || Amounts.limit(r.base); };
  limits();

  /* ---- a shared row: o.set is an amount you decided (null: an even share), o.show the unit it is shown in ---- */
  const chosen = r => [...r.on].filter(o => low(o.name) !== 'none');
  const worth = (r, o) => Amounts.links(o.own ? '' : o.base, r.total);
  const amounts = r => { const os = chosen(r), v = Amounts.share(r.total, os.map(o => o.set ?? null)); return new Map(os.map((o, i) => [o, v[i]])); };
  const inUnit = (r, o, v, show) => Amounts.write(v / worth(r, o)[Amounts.KIND[show]], show, r.total.word);
  const amountText = (r, o, v) => {
    const w = worth(r, o), show = o.show || r.total.show;
    if (show !== 'count') return inUnit(r, o, v, show);
    const real = w.volume ? 'us' : w.weight ? 'g' : ''; return (real ? inUnit(r, o, v, real) + ' (' : '') + inUnit(r, o, v, 'count') + (real ? ')' : '');
  };
  // the most this one can have: what the others you decided leave, less a little for those still sharing
  const most = (r, o) => { const rest = chosen(r).filter(x => x !== o); return Math.max(0, r.total.value - rest.reduce((t, x) => t + (x.set ?? 0), 0) - rest.filter(x => x.set == null).length * Amounts.step(r.total)); };
  const decide = (r, o, v) => { o.set = Math.max(0, Math.min(v, most(r, o))); };
  const makeRoom = r => { // a new box needs something: the biggest one goes back to sharing
    const big = chosen(r).filter(o => o.set != null).sort((a, b) => b.set - a.set)[0], open = chosen(r).filter(o => o.set == null).length;
    if (big && r.total.value - chosen(r).reduce((t, o) => t + (o.set ?? 0), 0) < open * Amounts.step(r.total) - 1e-6) big.set = null;
  };
  let extra = [], name = '';
  const start = () => { for (const r of rows) { r.on.clear(); for (const o of r.opts) { o.set = null; o.show = ''; } const none = r.rule === 'pick one' && r.opts.find(o => low(o.name) === 'none'); if (none) r.on.add(none); } extra = []; };
  const got = r => r.total ? [...amounts(r)].map(([o, v]) => ({ what: o.name, info: amountText(r, o, v), prep: o.prep })) : out(r) ? [] : r.rule === 'always' ? [{ what: r.name, info: now(r) }] : chosen(r).filter(o => o.own || !out(o)).map(o => ({ what: o.name, info: infoOf(r, o), prep: o.prep }));
  const picked = () => rows.flatMap(got);
  const list = cls => { const ul = el('ul', cls); for (const p of picked()) ul.append(el('li', '', p.what + (p.info ? ', ' + p.info : '') + (p.prep ? ` (${p.prep} first)` : ''))); for (const x of extra) ul.append(el('li', '', x)); return ul; };
  const says = (r, info) => (r.rule === 'share' ? `Pick any${info ? `, ${info} in total` : ''}` : [r.rule === 'always' ? '' : r.rule[0].toUpperCase() + r.rule.slice(1), info].filter(Boolean).join(', '));
  const label = r => { const d = el('div', 'rc-label'); d.append(el('b', '', (r.no ? r.no + '. ' : '') + r.name)); const t = says(r, r.info); if (t) d.append(el('span', '', t)); return d; };
  const chart = live => rows.map(r => {
    const row = el('div', 'rc-row ' + (r.rule === 'optional' ? 'optional' : '')), n = r.opts.length;
    const opts = el('div', 'rc-opts' + (n === 1 || !n ? ' one' : n === 2 || (n === 4 && !r.opts[3].own && low(r.opts[3].name) !== 'my own') ? ' two' : ''));
    for (const o of r.opts) {
      if (low(o.name) === 'my own' || o.own) {
        const w = el(live ? 'label' : 'div', 'rc-opt rc-own' + (n % 3 === 2 ? ' fill2' : '')); w.append(el('b', '', 'My own:'));
        if (live) { o.own = true; o.name = ''; const i = el('input'); i.type = 'text'; o.btn = w; o.input = i; w.append(i); i.addEventListener('input', () => {
          o.name = i.value.trim(); if (r.rule === 'pick one') r.on.clear(); if (!o.name) { r.on.delete(o); o.set = null; } else if (!r.on.has(o)) { r.on.add(o); if (r.total) makeRoom(r); } paint(); }); }
        opts.append(w); continue;
      }
      const b = el(live ? 'button' : 'div', 'rc-opt' + (o.prep ? ' prep' : '')); b.append(el('b', '', o.name)); if (o.info) { const s = el('span', '', o.info); b.append(s); if (live) o.says = s; } if (o.prep) b.append(el('span', 'first', `${o.prep} first`));
      if (live) { b.type = 'button'; o.btn = b; b.addEventListener('click', () => {
        const was = r.on.has(o), gap = r.rule === 'pick one' && !r.on.size; if (r.rule === 'pick one') r.on.clear(); was ? r.on.delete(o) : r.on.add(o);
        if (r.total) { o.set = null; if (!was) makeRoom(r); }
        if (!gap) mark(); paint(); }); }
      opts.append(b);
    }
    if (!n) { const b = el('div', 'rc-opt'); b.append(el('b', '', r.info || r.name)); opts.append(b); if (live) r.says = b.firstChild; }
    let right = opts; if (live && r.total) { right = el('div'); r.meter = el('div', 'rc-share'); right.append(opts, r.meter); }
    const l = label(r); if (!n) l.querySelector('span')?.remove(); else if (live) r.says = l.querySelector('span'); row.append(l, right);
    // on a phone each row folds up like a drop-down that shows what is picked
    if (live && n) { const f = el('button', 'rc-fold'); f.type = 'button'; r.fold = f; f.append(el('b', '', (r.no ? r.no + '. ' : '') + r.name), el('span')); f.onclick = () => f.setAttribute('aria-expanded', row.classList.toggle('open')); f.setAttribute('aria-expanded', 'false'); row.prepend(f); row.classList.add('folds'); }
    return row;
  });

  /** Under a shared row: how much is used, and an amount for each box you can step, type or convert. */
  function paintMeter(r) {
    const vals = amounts(r), keep = r.meter.contains(document.activeElement) ? document.activeElement.dataset.k : null;
    r.meter.replaceChildren(); r.meter.hidden = !vals.size; if (!vals.size) return;
    const used = [...vals.values()].reduce((a, b) => a + b, 0), left = r.total.value - used, say = v => Amounts.write(v, r.total.show, r.total.word), tiny = Amounts.step(r.total) / 8;
    const bar = el('div', 'rc-meter'), fill = el('i'); fill.style.width = `${Math.min(100, used / r.total.value * 100)}%`; bar.append(fill);
    const need = r.total.least - used;
    r.meter.append(bar, el('p', 'rc-used', `${say(used)} of ${say(r.total.value)} used. ` + (left <= tiny ? 'Full: lower one to raise another.' : need > tiny ? `Add at least ${say(need)} more.` : `Room for ${say(left)} more.`)));
    if (r.note) { const n = el('p', 'rc-note', r.note); n.setAttribute('role', 'status'); r.meter.append(n); r.note = ''; }
    let i = 0;
    for (const [o, v] of vals) {
      const line = el('div', 'rc-amt'), w = worth(r, o), show = o.show || r.total.show, kind = Amounts.KIND[show], at = i++;
      const by = Amounts.step({ show, value: r.total.value / w[kind] }) * w[kind];
      const nudge = (sign, text, off) => { const b = el('button', '', text); b.type = 'button'; b.dataset.k = sign + at; b.disabled = off; b.setAttribute('aria-label', `${sign > 0 ? 'More' : 'Less'} ${o.name}`); b.onclick = () => { decide(r, o, v + sign * by); mark(); paint(); }; return b; };
      const type = el('input'); type.type = 'text'; type.value = inUnit(r, o, v, show); type.dataset.k = 't' + at; type.setAttribute('aria-label', `Amount of ${o.name}`);
      type.onchange = () => {
        const a = Amounts.read(type.value, { us: 'tbsp', count: r.total.word }[show] || show);
        if (a && w[a.kind]) { if (a.kind !== 'count' || show === 'count') o.show = a.show; decide(r, o, a.value * w[a.kind]); mark(); }
        else if (type.value.trim()) r.note = a && a.kind !== 'count' ? `${o.name} can’t be changed between cups and grams, because this recipe doesn’t say what a cup of it weighs.` : `“${type.value.trim()}” isn’t an amount I can read. Try 2 tbsp or ¼ cup.`;
        setTimeout(paint); // after a button pressed on the way out has had its click
      };
      type.onkeydown = e => { if (e.key === 'Enter') type.blur(); };
      const unit = el('select'); unit.dataset.k = 'u' + at; unit.setAttribute('aria-label', `Units for ${o.name}`);
      for (const s of Amounts.shows(w, r.total)) { const x = el('option', '', { us: 'cups and spoons', count: r.total.word + 's' }[s] || s); x.value = s; unit.append(x); }
      unit.value = show; unit.onchange = () => { o.show = unit.value; paint(); };
      line.append(el('b', '', o.name), nudge(-1, '−', v <= by + 1e-6), type, nudge(1, '+', v >= most(r, o) - 1e-6), unit); r.meter.append(line);
    }
    if (keep) { const f = r.meter.querySelector(`[data-k="${keep}"]`); (f && !f.disabled ? f : r.meter.querySelector('input'))?.focus(); }
  }

  let mine, bar;
  // changing a combination makes it yours
  const mark = () => { if (name && !name.startsWith('My ')) name = `My ${low(name)}`; };
  function paint() {
    limits();
    for (const r of rows) {
      if (r.ifs.length && r.says) r.says.textContent = !r.opts.length ? because(r, now(r)) : r.total && active(r) ? `Pick any, ${now(r)} in total, with ${low(active(r).hit[1].name)}` : says(r, because(r, now(r)));
      for (const o of r.opts) if (o.ifs.length && o.says) { o.says.textContent = because(o, now(o, o.base || now(r))); o.says.classList.toggle('changed', !!active(o)); }
    }
    for (const r of rows) if (r.meter) paintMeter(r);
    for (const r of rows) for (const o of r.opts) { if (o.own) { if (!r.on.has(o)) o.input.value = o.name = ''; } else o.btn.setAttribute('aria-pressed', r.on.has(o)); }
    for (const r of rows) if (r.fold) r.fold.lastChild.textContent = [...r.on].map(o => o.name).join(', ') || (r.rule === 'optional' ? 'Optional' : r.rule === 'pick any' || r.rule === 'share' ? 'Pick any' : 'Pick one');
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
    go(el('h1', '', title), el('p', '', 'Each row says how many boxes to pick. Dashed rows are optional.' + (rows.some(r => r.opts.some(o => o.prep)) ? ' Shaded boxes need something done first.' : '')), ...chart(false), ...(combos.length ? [el('h2', '', 'Combinations to try'), pairs] : []), ...method());
  }

  if (ch) {
    start();
    const tool = el('div', 'rc-tool');
    if (combos.length) {
      bar = el('div', 'rc-combos'); bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Combinations');
      for (const c of [{ name: '', items: [] }, ...combos]) { const b = el('button', '', c.name || 'Build my own'); b.type = 'button'; b.dataset.n = c.name; b.onclick = () => {
        start(); name = c.name; for (const i of c.items) { const f = find(i); if (!f) { extra.push(i); continue; } if (f[0].rule === 'pick one') f[0].on.clear(); f[0].on.add(f[1]); if (f[2]) { const a = Amounts.read(f[2]), w = worth(f[0], f[1]); if (a && w[a.kind]) { f[1].set = a.value * w[a.kind]; if (a.show !== f[0].total.show) f[1].show = a.show; } } } paint(); }; bar.append(b); }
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
