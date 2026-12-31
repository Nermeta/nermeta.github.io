/**
 * Draws a recipe from the blocks in its Markdown (see _layouts/recipe.html). Also used by the Studio's preview.
 *
 *   ~~~ choices        rows of boxes      "Body (pick one)" then "- Cream cheese: 2 tbsp"
 *                      A row is (pick one), (pick any), or plain for something always in it. "(pick one, optional)" can be
 *                      skipped, and so can (share, optional); (optional) alone is pick any, optional.
 *                      "Volume adder (share): ⅓ cup" is pick any, with amounts that together stay within ⅓ cup (see amounts.js).
 *                      There, "- Carrots: 1 cup = 96 g" lets that box be measured by weight too.
 *                      "- My own" is a blank to fill in. "(melt first)" after an amount is the old way to write a step for one box.
 *                      "- Sweet potato purée: 1 cup (custard: ½)" is ½ cup when Custard is picked. A row's own amount can say this too.
 *                      "- Milk: ½ cup (per 1 tbsp carrots: -1 tsp)" is a ratio: it follows how much of the carrots is in use.
 *                      "- Carrots: 1 cup = 96 g (max 2 tbsp) (custard: max 1 tbsp)" is the most one box can be in a (share) row.
 *                      "Makes (yield): 2 servings" is what the amounts are for; the page scales them to what you want.
 *   ~~~ combinations   one per line       "Mint chip: Cream cheese, White sugar, Spinach, mint"
 *                      In a shared row an amount can go first: "2 tbsp Carrots". Boxes without one split what is left.
 *                      In a (pick any) row too, where boxes without one stay as the recipe has them.
 *                      "Mint chip (4/5): ..." is how it was rated, out of 5.
 *   ~~~ steps          a nested list with the last step first; it is drawn as ingredients that merge.
 *                      {Sweetener} stands for what is picked in that row, {Anything else} for a combination's extras. {Butter} is one box:
 *                      it goes there when picked, and the rest of its row goes where the row does. A step of only boxes shades them, "melt first".
 *                      Lines before the list go across the top.
 *                      "whip to stiff peaks (with Swirl)" and "{Syrup liquid} (without Strawberry, Blueberry)" only happen then. Names from one
 *                      row mean any of them; "any Flavors" is anything picked in that row. A skipped step hands its rows and steps to the next
 *                      one; what was typed into it, or has its own condition, is left out. "How to make it (pick one, optional, method)" is a row to pick from that
 *                      isn't an ingredient, like Swirl.
 */
(() => {
  const body = document.getElementById('rcBody'), sheet = document.getElementById('rcPrint');
  const title = body.dataset.title;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const block = name => { const c = body.querySelector(`.language-${name} code, code.language-${name}`); // Jekyll's markup, or plain Markdown's
    if (!c) return null; return { at: c.closest('.highlighter-rouge') || c.closest('pre'), lines: c.textContent.split('\n').filter(l => l.trim()) }; };
  const low = s => s.toLowerCase();

  /* ---- how much to make: every amount is multiplied by `times` ---- */
  let times = 1, makes = { n: 1, word: 'batch' };
  const sized = text => Amounts.scale(text, times);
  // "1 pint" stays a pint: the number and your own words, never turned into teaspoons
  const yieldOf = text => {
    const t = String(text || '').trim(), m = t.match(/^[\d\s./¼½¾⅓⅔⅛⅜⅝⅞]+/), y = m && Amounts.first(m[0]), rest = m && t.slice(m[0].length).trim(); if (!y || !(y.value > 0) || /^(?:to|-|–)\s*[\d¼½¾⅓⅔⅛⅜⅝⅞]/.test(rest)) return null;
    const w = rest.match(/^(.*?)(\s+(?:of|with|in)\s.*|\s*[(,+].*)?$/); return { n: y.value, word: w[1] || 'batch', more: w[2] || '' };
  };
  const plural = (w, n) => /(?:^|\s)(?:fl\.? ?oz|oz|g|kg|ml|l|lbs?|tbsp|tsp|c)\.?$/i.test(w) ? w : n > 1.01 ? (/s$/.test(w) ? w : /(ch|sh|x)$/.test(w) ? w + 'es' : w.replace(/f$/, 'v') + (/f$/.test(w) ? 'es' : 's')) : w.replace(/([^s])s$/, '$1');
  const counted = n => plural(makes.word, n) + (makes.more ? makes.more.replace(/[\d¼½¾⅓⅔⅛⅜⅝⅞][\d\s./¼½¾⅓⅔⅛⅜⅝⅞]*(?=\s*[a-z])/gi, x => { const y = Amounts.first(x.trim()); return y ? Amounts.say(y.value * times, 'each') + (/\s$/.test(x) ? ' ' : '') : x; }) : '');
  const amountMade = () => `${Amounts.say(makes.n * times, 'each')} ${counted(makes.n * times)}`;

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
    const used = new Set(), one = p => ({ text: p.what + (p.info ? ', ' + p.info : ''), name: p.what, in: [] }), cooked = p => p.prep ? { text: p.prep, name: p.what, in: [one(p)] } : one(p);
    const pass = list => list.map(x => (x.tag ? { ...x, passed: true } : x)), shared = new Set();
    const walk = n => {
      const got = into(n), tag = /^\{.+\}$/.test(n.text) && slots(n.text).length > 1 && low(n.text); if (!tag || !got.length) return got;
      shared.add(tag); return got.map(x => ({ ...x, tag, name: x.name || x.text }));
    };
    const into = n => {
      const slot = n.text.match(/^\{(.+)\}$/);
      if (n.when && !happens(n)) return n.in.filter(c => c.in.length || (/^\{.+\}$/.test(c.text) && (slots(c.text).length < 2 || !slots(c.text).some(happens)))).flatMap(c => pass(walk(c))); // handed on
      if (slot) {
        if (low(slot[1]) === 'anything else') { used.add('extra'); return extra.map(x => ({ text: sized(x), in: [] })); }
        const row = rows.find(r => low(r.name) === low(slot[1])), box = !row && boxOf(slot[1]);
        if (box) return got(box[0]).filter(p => p.o === box[1]).map(cooked);
        if (!row) return [{ text: slot[1], in: [] }];
        if (row.rule === 'pick one' && !row.optional && !row.on.size) return [{ text: `${row.name}: pick one`, name: row.name, blank: row.name, in: [] }];
        return got(row).filter(p => !p.o || !alone(p.o)).map(cooked);
      }
      if (!n.in.length) return [{ text: sized(n.text), in: [] }];
      const kids = n.in.flatMap(walk);
      return !kids.length ? [] : kids.length === 1 && n.in.length > 1 && !n.when && !prepares(n) && Amounts.joins(n.text) ? pass(kids) : [{ text: n.text, in: kids, src: n.src }];
    };
    const roots = plan.flatMap(walk);
    if (extra.length && !used.has('extra') && roots[0]?.in.length) roots[0].in.push(...extra.map(x => ({ text: sized(x), in: [] })));
    return Amounts.flow(roots, shared);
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
      const d = cell(r, n.in.length ? 'do' : n.blank ? 'ing blank' : 'ing', n.in.length ? '' : n.text, n.rows, 1); if (n.in.length) { const t = el('span', '', n.text); t.style.setProperty('--rows', n.rows); d.append(t); } // a phone turns this on its side if (n.blank) d.dataset.row = n.blank;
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
    const r = l.match(/^(.+?)(?:\s*\(((?:pick one|pick any|optional|share|yield)(?:,\s*(?:optional|method))*)\))?\s*(?::\s*(.*))?$/i), said = r[2] ? low(r[2]).split(/,\s*/) : ['always'], optional = said.includes('optional'), method = said.includes('method'), rule = said[0] === 'optional' ? 'pick any' : said[0];
    if (rule === 'yield') { makes = yieldOf(r[3]) || makes; continue; }
    rows.push({ name: r[1].trim(), rule, optional, method, info: r[3] || '', opts: [], on: new Set(), total: rule === 'share' ? Amounts.limit(r[3]) : null });
  }
  let step = 0; for (const r of rows) if (!r.optional) r.no = ++step;
  if (co) for (const l of co.lines) { const i = l.indexOf(':'); const r = l.slice(0, i).match(/^(.*?)\s*\(([1-5])\/5\)\s*$/); combos.push({ name: r ? r[1].trim() : l.slice(0, i).trim(), rating: r ? +r[2] : 0, items: l.slice(i + 1).split(',').map(s => s.trim()).filter(Boolean) }); }
  // an item in a combination is one of the boxes if the name matches, or if exactly one box starts with it
  const free = r => r.rule === 'pick any' && !r.method; // each box has an amount of its own, which can be changed
  const find = item => {
    const all = rows.flatMap(r => r.opts.map(o => [r, o])), same = all.filter(([, o]) => low(o.name) === low(item));
    const starts = all.filter(([, o]) => !o.own && low(o.name).startsWith(low(item)));
    if (same[0] || starts.length === 1) return same[0] || starts[0];
    const m = Amounts.lead(item), hit = m && find(m[1]); // "2 tbsp Carrots"
    return hit && (hit[0].total || free(hit[0])) ? [hit[0], hit[1], m[0]] : null;
  };

  /* ---- amounts that depend on other picks: "1 cup (custard: ½)", or a ratio, "½ cup (per 1 tbsp carrots: -1 tsp)" ---- */
  const target = n => { const always = rows.find(r => r.rule === 'always' && low(r.name) === low(n)); return always ? [always, null] : find(n); };
  for (const x of rows.flatMap(r => [r, ...r.opts])) {
    const w = Amounts.whens(x.info); x.ifs = w.ifs.map(i => ({ ...i, hit: target(i.name) })).filter(i => i.hit); x.max = w.max;
    x.base = x.ifs.length === w.ifs.length ? w.info : x.info;
  }
  /* ---- steps and ingredients that only happen with, or without, some picks ---- */
  const refOf = n => {
    const any = n.match(/^any\s+(.+)$/i), row = rows.find(r => low(r.name) === low(any ? any[1] : n)); if (low(n) === 'anything else') return { extra: true, row: 'extra', name: 'anything else' };
    const hit = !any && find(n); return hit ? { row: hit[0], opt: hit[1], name: low(hit[1].name) } : row ? { row, name: `any ${low(row.name)}` } : null;
  };
  const every = [], tie = (n, up) => {
    every.push(n); const c = Amounts.clauses(n.text), refs = c.when.map(w => ({ not: w.not, ...refOf(w.name) }));
    if (refs.length && refs.every(w => w.row)) { n.text = c.text; n.when = refs; if (!n.in.length) n.up = up; } // otherwise it is just words, like "serve (with cream)"
    for (const x of n.in) tie(x, n.when ? n : null); // only its own step: one further out can be skipped and this still happens
  };
  plan.forEach(n => tie(n));
  let stepNo = 0; const order = n => { if (!n.in.length) return; n.in.forEach(order); n.src = { no: ++stepNo, holds: n.in.map(c => low(c.text)), many: n.in.length > 1, cond: !!n.when }; }; plan.forEach(order);
  // an ingredient with its own condition belongs to its step, so it goes when that is skipped
  const happens = n => (!n.up || happens(n.up)) && Amounts.met(n.when, w => (w.extra ? extra.length > 0 : w.opt ? w.row.on.has(w.opt) : w.row.rule === 'always' || chosen(w.row).length > 0));
  const slots = text => every.filter(n => low(n.text) === low(text));
  /** One box with a place of its own in the steps. A row of the same name comes first. */
  const boxOf = n => { const hit = rows.flatMap(r => r.opts.map(o => [r, o])).filter(([, o]) => !o.own && low(o.name) === low(n)); return hit.length === 1 && !rows.some(r => low(r.name) === low(n)) ? hit[0] : null; };
  const placed = o => (o.own || !boxOf(o.name) ? [] : slots(`{${o.name}}`)), alone = o => placed(o).some(happens);
  const prepares = n => n.in.length > 0 && n.in.every(c => /^\{.+\}$/.test(c.text) && boxOf(c.text.slice(1, -1)));
  for (const r of rows) for (const o of r.opts) { const n = placed(o).length && every.find(n => prepares(n) && n.in.some(c => low(c.text) === low(`{${o.name}}`))); o.first = o.prep || (n ? n.text : ''); }
  for (const r of rows) { const s = [...slots(`{${r.name}}`), ...r.opts.flatMap(placed)]; if (s.length && s.every(n => n.when)) { r.slots = s; r.only = `Only ${s.map(n => Amounts.tell([...(n.up?.when || []), ...n.when])).join(', or ')}`; } }
  /** A row that nothing asks for with these picks, like the syrup's liquid when there is no syrup. */
  const idle = r => !!r.slots && !r.slots.some(happens);
  const inUse = ([r, o]) => !idle(r) && (o ? r.on.has(o) && (o.own || !out(o)) : true);
  const active = x => x.ifs.find(i => !i.per && inUse(i.hit));
  const ratios = x => x.ifs.filter(i => i.per && inUse(i.hit));
  const out = x => { const i = active(x); return !!i && Amounts.skipped(i.amt); };
  const swapped = (x, base = x.base) => { const i = active(x); return i ? Amounts.swap(base, i.amt) : base; };
  const busy = new Set(); // two amounts that follow each other: the second look uses the written amount
  /** An ingredient's amount now: { text, map }, `map` being what it holds of each kind of unit. */
  function amountOf(r, o) {
    const v = asWritten(r, o), by = (o || r).by || 1; if (by === 1) return v; // changed by hand, on its own
    return { ...v, text: Amounts.scale(v.text, by), map: Object.fromEntries(Object.entries(v.map).map(([k, n]) => [k, n * by])) };
  }
  function asWritten(r, o) {
    const x = o && (o.base || o.ifs.length) ? o : r, start = sized(swapped(x, x.base || r.base)), plain = { text: start, map: Amounts.holds(start, (o || r).name) };
    if (o?.mine) { const text = Amounts.scale(o.mine.text, times / o.mine.at); return { text, map: Amounts.holds(text, o.name) }; }
    if (o?.own) return { text: '', map: {} };
    const qs = ratios(x); if (!qs.length || busy.has(x)) return plain;
    busy.add(x); const v = Amounts.vary(start, qs.map(q => ({ ...q, has: hasNow(q.hit) })), (o || r).name); busy.delete(x);
    return v || plain;
  }
  /** How much of an ingredient is in use, in every unit it can be told in. */
  function hasNow([r, o]) {
    if (!o || !r.total) return amountOf(r, o).map;
    const v = amounts(r).get(o) || 0, map = {}; for (const [k, w] of Object.entries(worth(r, o))) map[k] = v / w; return map;
  }
  const ratioText = (i, size) => `${i.less ? 'less' : 'plus'} ${size(i.amt)} for every ${size(i.per)} ${low(i.name)}`;
  /** A box's amount in words: as the recipe has it, or as it is with what is picked. */
  const written = (x, inShare, size = sized) => [inShare ? x.base : size(x.base), x.max && inShare ? `(max ${size(x.max)})` : '', ...x.ifs.map(i => (i.per ? `(${ratioText(i, t => t)})` : `(${low(i.name)}: ${inShare ? 'max ' : ''}${size(i.amt)})`))].filter(Boolean).join(' ');
  const because = (x, r, o) => {
    if (out(x)) return `leave out, with ${low(active(x).name)}`;
    const why = [active(x), ...ratios(x)].filter(Boolean).map(i => low(i.name)); return why.length ? `${amountOf(r, o).text}, with ${[...new Set(why)].join(' and ')}` : written(x);
  };
  /** The most a shared row can hold now. */
  function limitNow(r) {
    const text = swapped(r), l = Amounts.limit(text) || Amounts.limit(r.base); if (!l) return null;
    const t = { ...l, value: l.value * times, least: l.least * times }, qs = ratios(r); if (!qs.length) return t;
    const by = Amounts.shift(t.kind, { [t.kind]: 1 }, text, qs.map(q => ({ ...q, has: hasNow(q.hit) }))) || 0;
    t.value = Math.max(0, t.value + by); t.least = Math.max(0, Math.min(t.value, t.least + by)); return t;
  }
  function limits() {
    for (let k = 0; k < 3; k++) for (const r of rows) { // more than once, as one row's limit can follow another row's amounts
      if (r.rule !== 'share') continue;
      const was = r.total, is = limitNow(r);
      if (was && is && was.kind !== is.kind) for (const o of r.opts) { // cups to grams: what you set goes along if the box says what a cup weighs
        const w = Amounts.links(o.own ? '' : o.base, was, o.name); o.set = o.set != null && w[is.kind] ? o.set / w[is.kind] : null;
        if (o.show && !Amounts.shows(Amounts.links(o.own ? '' : o.base, is, o.name), is).includes(o.show)) o.show = '';
      }
      r.total = is;
    }
  }
  /** Make more or less: what you set in shared rows grows with it. */
  const makeTimes = by => { if (!(by > 0)) return; for (const r of rows) for (const o of r.opts) if (o.set != null) o.set *= by / times; times = by; };

  /* ---- a shared row: o.set is an amount you decided (null: an even share), o.show the unit it is shown in ---- */
  const chosen = r => [...r.on].filter(o => low(o.name) !== 'none');
  const worth = (r, o) => Amounts.links(o.own ? '' : o.base, r.total, o.name);
  const capOf = (r, o) => { // the most this one can be, in the row's unit
    if (o.own) return Infinity; const i = active(o), a = Amounts.first(sized(i ? Amounts.swap(o.max, i.amt) : o.max)); if (i && Amounts.skipped(i.amt)) return 0;
    const w = worth(r, o); return a && w[a.kind] ? a.value * w[a.kind] : Infinity;
  };
  const amounts = r => { const os = chosen(r), v = Amounts.share(r.total, os.map(o => o.set ?? null), os.map(o => capOf(r, o))); return new Map(os.map((o, i) => [o, v[i]])); };
  const inUnit = (r, o, v, show) => Amounts.write(v / worth(r, o)[Amounts.KIND[show]], show, r.total.word);
  const amountText = (r, o, v) => {
    const w = worth(r, o), show = o.show || r.total.show;
    if (show !== 'count') return inUnit(r, o, v, show);
    const real = w.volume ? 'us' : w.weight ? 'g' : ''; return (real ? inUnit(r, o, v, real) + ' (' : '') + inUnit(r, o, v, 'count') + (real ? ')' : '');
  };
  // the most this one can have: what the others you decided leave, less a little for those still sharing
  const most = (r, o) => { const rest = chosen(r).filter(x => x !== o); return Math.max(0, Math.min(capOf(r, o), r.total.value - rest.reduce((t, x) => t + (x.set == null ? Math.min(Amounts.step(r.total), capOf(r, x)) : Math.min(x.set, capOf(r, x))), 0))); };
  const decide = (r, o, v) => { o.set = Math.max(0, Math.min(v, most(r, o))); };
  const makeRoom = r => { // a new box needs something: the biggest one goes back to sharing
    const big = chosen(r).filter(o => o.set != null).sort((a, b) => b.set - a.set)[0], open = chosen(r).filter(o => o.set == null).length;
    if (big && r.total.value - chosen(r).reduce((t, o) => t + (o.set ?? 0), 0) < open * Amounts.step(r.total) - 1e-6) big.set = null;
  };
  let extra = [], name = '';
  const start = () => { for (const r of rows) { r.on.clear(); r.by = 1; for (const o of r.opts) { o.set = null; o.show = ''; o.by = 1; o.mine = o.preset = null; } const none = r.rule === 'pick one' && r.opts.find(o => low(o.name) === 'none'); if (none) r.on.add(none); } extra = []; };
  const got = r => r.method || idle(r) ? [] : r.total ? [...amounts(r)].filter(([o, v]) => v > 1e-6 || !out(o)).map(([o, v]) => ({ o, what: o.name, info: amountText(r, o, v), prep: o.prep })) : out(r) ? [] : r.rule === 'always' ? [{ what: r.name, info: amountOf(r).text }] : chosen(r).filter(o => o.own || !out(o)).map(o => ({ o, what: o.name, info: amountOf(r, o).text, prep: o.prep }));
  const picked = () => rows.flatMap(got);
  const list = cls => { const ul = el('ul', cls); for (const p of picked()) ul.append(el('li', '', p.what + (p.info ? ', ' + p.info : '') + (p.prep ? ` (${p.prep} first)` : ''))); for (const x of extra) ul.append(el('li', '', sized(x))); return ul; };
  const how = r => { const t = r.rule === 'always' ? '' : r.rule === 'share' ? 'pick any' : r.rule; return r.optional ? `Optional, ${t}` : t && t[0].toUpperCase() + t.slice(1); };
  const says = (r, info) => [how(r), info && r.rule === 'share' ? `${info} in total` : info].filter(Boolean).join(', ');
  const label = r => { const d = el('div', 'rc-label'); d.append(el('b', '', (r.no ? r.no + '. ' : '') + r.name)); const t = says(r, written(r)); if (t) d.append(el('span', '', t)); if (r.only) d.append(el('em', '', r.only)); return d; };
  const chart = live => rows.map(r => {
    const row = el('div', 'rc-row ' + (r.optional ? 'optional' : '')), n = r.opts.length;
    const opts = el('div', 'rc-opts' + (n === 1 || !n ? ' one' : n === 2 || (n === 4 && !r.opts[3].own && low(r.opts[3].name) !== 'my own') ? ' two' : ''));
    for (const o of r.opts) {
      if (low(o.name) === 'my own' || o.own) {
        const w = el(live ? 'label' : 'div', 'rc-opt rc-own' + (n % 3 === 2 ? ' fill2' : '')); w.append(el('b', '', 'My own:'));
        if (live) { o.own = true; o.name = ''; const i = el('input'); i.type = 'text'; o.btn = w; o.input = i; w.append(i); i.addEventListener('input', () => {
          o.name = i.value.trim(); if (r.rule === 'pick one') r.on.clear(); if (!o.name) { r.on.delete(o); o.set = o.mine = null; o.by = 1; } else if (!r.on.has(o)) { r.on.add(o); if (r.total) makeRoom(r); } paint(); }); }
        opts.append(w); continue;
      }
      const b = el(live ? 'button' : 'div', 'rc-opt' + (o.first ? ' prep' : '')); b.append(el('b', '', o.name)); if (o.info) { const s = el('span', '', written(o, r.rule === 'share')); b.append(s); if (live) o.says = s; } if (o.first) b.append(el('span', 'first', `${o.first} first`));
      if (live) { b.type = 'button'; o.btn = b; b.addEventListener('click', () => {
        const was = r.on.has(o), gap = r.rule === 'pick one' && !r.on.size; if (r.rule === 'pick one') r.on.clear(); was ? r.on.delete(o) : r.on.add(o); o.by = 1; o.mine = null;
        if (r.total) { o.set = null; if (!was) makeRoom(r); }
        if (!gap) mark(); paint(); }); }
      opts.append(b);
    }
    if (!n) { const b = el('div', 'rc-opt'); b.append(el('b', '', written(r) || r.name)); opts.append(b); if (live) r.says = b.firstChild; }
    if (live) r.el = row;
    let right = opts; if (live && n && (r.total || free(r))) { right = el('div'); r.meter = el('div', 'rc-share'); right.append(opts, r.meter); }
    const l = label(r); if (!n) l.querySelector('span')?.remove(); else if (live) r.says = l.querySelector('span'); row.append(l, right);
    return row;
  });

  /** One row at a time: a menu of every row and what is picked in it, and arrows to the row before and after. */
  function builder(els) {
    const box = el('div', 'rc-builder'), menu = el('nav', 'rc-menu'), panel = el('div', 'rc-panel'); menu.setAttribute('aria-label', 'Parts of the recipe');
    const go = at => {
      rows.forEach((r, i) => { r.el.hidden = i !== at; i === at ? r.tab.setAttribute('aria-current', 'true') : r.tab.removeAttribute('aria-current'); });
      const t = rows[at].tab; menu.scrollTo({ left: t.offsetLeft - (menu.clientWidth - t.offsetWidth) / 2 }); // on a phone the menu is a strip
      const nav = parseFloat(getComputedStyle(box).scrollMarginTop) || 0, top = box.getBoundingClientRect().top; if (top < nav) scrollBy(0, top - nav); // from far down a long row, back to the start of the next one
    };
    rows.forEach((r, i) => {
      const t = r.tab = el('button', r.optional ? 'optional' : ''); t.type = 'button'; t.append(el('b', '', (r.no ? r.no + '. ' : '') + r.name), el('span')); t.onclick = () => go(i); menu.append(t);
      const turn = el('div', 'rc-turn');
      for (const [to, sign, word] of [[i - 1, '‹', 'Back'], [i + 1, '›', 'Next']]) {
        const b = el('button', '', sign), next = rows[to]; b.type = 'button'; b.disabled = !next; b.setAttribute('aria-label', next ? `${word}: ${next.name}` : word);
        b.onclick = () => { go(to); const same = next.el.querySelectorAll('.rc-turn button'), k = to > i ? 1 : 0; (same[k].disabled ? same[1 - k] : same[k]).focus({ preventScroll: true }); }; turn.append(b);
      }
      r.el.querySelector('.rc-label').append(turn);
    });
    panel.append(...els); box.append(menu, panel); go(0); return box;
  }

  /** Under a shared row: how much is used, and an amount for each box you can step, type or convert. */
  function paintMeter(r) {
    const vals = amounts(r), keep = r.meter.contains(document.activeElement) ? document.activeElement.dataset.k : null;
    r.meter.replaceChildren(); r.meter.hidden = !vals.size; if (!vals.size) return;
    const used = [...vals.values()].reduce((a, b) => a + b, 0), left = r.total.value - used, say = v => Amounts.write(v, r.total.show, r.total.word), tiny = Amounts.step(r.total) / 8;
    const bar = el('div', 'rc-meter'), fill = el('i'); fill.style.width = `${Math.min(100, used / r.total.value * 100)}%`; bar.append(fill);
    const need = r.total.least - used;
    r.meter.append(bar, el('p', 'rc-used', `${say(used)} of ${say(r.total.value)} used. ` + (left <= tiny ? 'Full: lower one to raise another.' : need > tiny ? `Add at least ${say(need)} more.` : [...vals].every(([o, v]) => v >= capOf(r, o) - tiny) ? `Room for ${say(left)} more, but what you picked is at its max.` : `Room for ${say(left)} more.`)));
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
        else if (type.value.trim()) r.note = a && a.kind !== 'count' ? `${o.name} can’t be changed between cups and grams, because its weight isn’t known here.` : `“${type.value.trim()}” isn’t an amount I can read. Try 2 tbsp or ¼ cup.`;
        setTimeout(paint); // after a button pressed on the way out has had its click
      };
      type.onkeydown = e => { if (e.key === 'Enter') type.blur(); };
      const unit = el('select'); unit.dataset.k = 'u' + at; unit.setAttribute('aria-label', `Units for ${o.name}`);
      for (const s of Amounts.shows(w, r.total)) { const x = el('option', '', { us: 'cups and spoons', count: r.total.word + 's' }[s] || s); x.value = s; unit.append(x); }
      unit.value = show; unit.onchange = () => { o.show = unit.value; paint(); };
      const cap = capOf(r, o), named = el('b', '', o.name); if (cap < Infinity) named.append(el('small', '', ` max ${inUnit(r, o, cap, show)}`));
      line.append(named, nudge(-1, '−', v <= by + 1e-6), type, nudge(1, '+', v >= most(r, o) - 1e-6), unit); r.meter.append(line);
    }
    if (keep) { const f = r.meter.querySelector(`[data-k="${keep}"]`); (f && !f.disabled ? f : r.meter.querySelector('input'))?.focus(); }
  }

  const stepOf = amt => (amt.show === 'us' ? (amt.value > 48 ? 12 : amt.value > 12 ? 3 : amt.value > 3 ? 1 : 1 / 4) : amt.show === 'each' ? (amt.value > 1 ? 1 : 1 / 2) : Amounts.step(amt));
  /** Under a (pick any) row: an amount for each one picked, as the recipe has it until you change it. Changing one leaves the rest alone. */
  function paintEach(r) {
    const os = chosen(r).filter(o => o.own || !out(o)), keep = r.meter.contains(document.activeElement) ? document.activeElement.dataset.k : null;
    r.meter.replaceChildren(); r.meter.hidden = !os.length || idle(r); if (r.meter.hidden) return;
    os.forEach((o, i) => {
      const line = el('div', 'rc-amt each'), text = amountOf(r, o).text, amt = Amounts.first(text), v = amt ? amt.value : 0, by = v > 0 ? stepOf(amt) : 0;
      const nudge = (sign, sym) => { const b = el('button', '', sym); b.type = 'button'; b.dataset.k = 'e' + sign + i; b.disabled = !by || v + sign * by <= 1e-6; b.setAttribute('aria-label', `${sign > 0 ? 'More' : 'Less'} ${o.name}`); b.onclick = () => { o.by = (o.by || 1) * (v + sign * by) / v; mark(); paint(); }; return b; };
      const type = el('input'); type.type = 'text'; type.maxLength = 60; type.value = text; type.placeholder = 'amount'; type.dataset.k = 'et' + i; type.setAttribute('aria-label', `Amount of ${o.name}`);
      type.onchange = () => { // empty goes back to the recipe's own amount
        const t = type.value.trim(); if (t === text) return; o.by = 1; o.mine = t ? { text: /^[\d\s./¼½¾⅓⅔⅛⅜⅝⅞]+$/.test(t) && text ? Amounts.swap(text, t) : t, at: times } : null; mark(); setTimeout(paint);
      };
      type.onkeydown = e => { if (e.key === 'Enter') type.blur(); };
      line.append(el('b', '', o.name), nudge(-1, '−'), type, nudge(1, '+')); r.meter.append(line);
    });
    if (keep) { const f = r.meter.querySelector(`[data-k="${keep}"]`); (f && !f.disabled ? f : r.meter.querySelector('input'))?.focus(); }
  }

  /** "Makes − 2 + servings", which paints the page again after a change. */
  function maker(again) {
    const box = el('div', 'rc-makes rc-tool'), num = el('input'), word = el('span'), note = el('small'); num.type = 'text'; num.inputMode = 'decimal'; num.setAttribute('aria-label', 'How much to make');
    const show = () => { const n = makes.n * times; num.value = Amounts.say(n, 'each'); word.textContent = counted(n); less.disabled = n <= 0.25; back.hidden = Math.abs(times - 1) < 1e-6 && !changedAlone().length; note.textContent = Math.abs(times - 1) < 1e-6 ? '' : 'Times and pan sizes stay as written.'; };
    const to = n => { if (n > 0 && n < 1000) { makeTimes(n / makes.n); again(); } show(); };
    const jump = () => (makes.n >= 10 ? makes.n / 4 : 1), at = () => makes.n * times;
    const less = el('button', '', '−'), more = el('button', '', '+'), back = el('button', 'plain', 'Reset'); for (const b of [less, more, back]) b.type = 'button';
    less.setAttribute('aria-label', 'Make less'); more.setAttribute('aria-label', 'Make more');
    less.onclick = () => to(at() > jump() + 1e-6 ? Math.max(jump(), at() - jump()) : at() / 2); more.onclick = () => to(at() < jump() - 1e-6 ? Math.min(jump(), at() * 2) : at() + jump()); back.onclick = () => { for (const x of changedAlone()) { x.by = 1; x.mine = x.preset; } to(makes.n); };
    num.onchange = () => { const a = Amounts.first(num.value); to(a ? a.value : 0); }; num.onkeydown = e => { if (e.key === 'Enter') num.blur(); };
    box.append(el('b', '', 'Makes'), less, num, more, word, back, note); show(); box.show = show; return box;
  }
  const changedAlone = () => rows.flatMap(r => [r, ...r.opts]).filter(x => (x.by && Math.abs(x.by - 1) > 1e-6) || (x.mine || null) !== (x.preset || null));

  /** "Change an amount": the written amounts are already ratios, so changing one can bring everything else along. */
  let adjusting = false, together = true, adjustNote = '';
  function adjuster() {
    const box = el('details', 'rc-adjust'), items = rows.filter(r => !r.total && !r.method && !idle(r) && !out(r)).flatMap(r => (r.rule === 'always' ? [[r, null]] : chosen(r).filter(o => !o.own && !out(o)).map(o => [r, o])))
      .map(([r, o]) => ({ r, o, name: (o || r).name, now: amountOf(r, o) })).map(x => ({ ...x, amt: Amounts.first(x.now.text) })).filter(x => x.amt && x.amt.value > 0);
    if (!items.length) return null;
    box.open = adjusting; box.addEventListener('toggle', () => { adjusting = box.open; });
    box.append(el('summary', '', 'Change an amount'));
    const l = el('label', 'rc-keep'), tick = el('input'); tick.type = 'checkbox'; tick.checked = together; tick.dataset.k = 'keep'; tick.onchange = () => { together = tick.checked; }; l.append(tick, 'Keep everything else in proportion'); box.append(l);
    if (adjustNote) { const n = el('p', 'rc-note', adjustNote); n.setAttribute('role', 'status'); box.append(n); adjustNote = ''; }
    items.forEach(({ r, o, name: what, now, amt }, i) => {
      const line = el('div', 'rc-amt'), v = amt.value, by = stepOf(amt);
      const change = f => { if (!(f > 0) || !Number.isFinite(f) || Math.abs(f - 1) < 1e-6) return; if (together) makeTimes(times * f); else { const x = o || r; x.by = (x.by || 1) * f; mark(); } };
      const nudge = (sign, text) => { const b = el('button', '', text); b.type = 'button'; b.dataset.k = 'a' + sign + i; b.disabled = v + sign * by <= 1e-6; b.setAttribute('aria-label', `${sign > 0 ? 'More' : 'Less'} ${what}`); b.onclick = () => { change((v + sign * by) / v); paint(); }; return b; };
      const type = el('input'); type.type = 'text'; type.dataset.k = 'at' + i; type.value = now.text.slice(0, now.text.length - amt.rest.length).trim() || now.text; type.setAttribute('aria-label', `Amount of ${what}`);
      type.onchange = () => {
        const a = Amounts.first(Amounts.swap(type.value.trim() && now.text, type.value));
        if (a && a.value > 0 && now.map[a.kind]) change(a.value / now.map[a.kind]); else adjustNote = a && a.value > 0 ? `${what} can’t be changed between cups and grams, because its weight isn’t known here.` : `“${type.value.trim()}” isn’t an amount I can read. Try ¾ cup or 30 g.`;
        setTimeout(paint);
      };
      type.onkeydown = e => { if (e.key === 'Enter') type.blur(); };
      line.append(el('b', '', what), nudge(-1, '−'), type, nudge(1, '+')); box.append(line);
    });
    return box;
  }

  /** "★★★★☆" for a combination as it was rated. One you changed is yours, so it has none. */
  const stars = n => '★'.repeat(n) + '☆'.repeat(5 - n), rated = () => (combos.find(c => c.name === name) || {}).rating || 0;
  let mine, bar, made1;
  // changing a combination makes it yours
  const mark = () => { if (name && !name.startsWith('My ')) name = `My ${low(name)}`; };
  function paint() {
    limits();
    for (const r of rows) {
      const t = because(r, r), it = active(r) || ratios(r)[0];
      if (r.says) r.says.textContent = !r.opts.length ? t || r.name : r.total && it ? `${how(r)}, ${Amounts.write(r.total.value, r.total.show, r.total.word)} in total, with ${low(it.name)}` : says(r, t);
      for (const o of r.opts) if (o.says) {
        const live = !!active(o) || !!ratios(o).length; o.says.classList.toggle('changed', live);
        o.says.textContent = r.total ? written(o, true) : because(o, r, o);
      }
    }
    for (const r of rows) if (r.meter) (r.total ? paintMeter : paintEach)(r);
    for (const r of rows) for (const o of r.opts) { if (o.own) { if (!r.on.has(o)) o.input.value = o.name = ''; } else o.btn.setAttribute('aria-pressed', r.on.has(o)); }
    for (const r of rows) r.el?.classList.toggle('idle', idle(r));
    for (const r of rows) if (r.tab) { const on = [...r.on].map(o => o.name).join(', '); r.tab.classList.toggle('has', !!on); r.tab.classList.toggle('idle', idle(r)); r.tab.lastChild.textContent = on || (!r.opts.length ? amountOf(r).text : idle(r) ? r.only : r.optional ? 'Optional' : r.rule === 'pick any' || r.rule === 'share' ? 'Pick any' : 'Pick one'); }
    bar?.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.n === name));
    const todo = rows.filter(r => r.rule === 'pick one' && !r.optional && !r.on.size && !idle(r));
    if (made1) made1.show();
    const was = mine.contains(document.activeElement) ? document.activeElement.dataset.k : null;
    mine.replaceChildren(el('h2', '', name || `Your ${low(title)}`));
    if (rated()) { const p = el('p', 'rc-rated'), s = el('span', '', stars(rated())); s.setAttribute('aria-hidden', 'true'); p.append(s, ` Rated ${rated()} out of 5`); mine.append(p); }
    mine.append(st ? scroller(merge()) : list(''));
    if (todo.length) mine.append(el('p', 'rc-todo', 'Still to pick: ' + todo.map(r => low(r.name)).join(', ')));
    const adj = adjuster(); if (adj) mine.append(adj);
    if (was) { const f = mine.querySelector(`[data-k="${was}"]`); if (f && !f.disabled) f.focus(); }
    const acts = el('div', 'rc-acts'), a = el('button', 'main', 'Print this one'), b = el('button', '', 'Print the whole chart');
    a.onclick = () => print1(); b.onclick = () => printAll(); acts.append(a, b); mine.append(acts);
  }
  const method = () => [...body.children].filter(e => !e.matches('.rc-tool')).map(e => { const c = e.cloneNode(true); c.querySelectorAll('button').forEach(x => x.remove()); return c; });
  const made = () => (times !== 1 || makes.word !== 'batch' ? `Makes ${amountMade()}` : '');
  const go = (...parts) => { sheet.replaceChildren(...parts); window.print(); };
  function print1() {
    let main;
    if (st) { main = merge(); main.querySelectorAll('.blank').forEach(d => d.textContent = d.dataset.row + ': ______________'); }
    else { main = list('list'); for (const r of rows.filter(r => r.rule === 'pick one' && !r.optional && !r.on.size && !idle(r))) main.append(el('li', '', `${r.name}: ______________________`)); }
    go(el('h1', '', name || title), el('p', '', [name ? title : '', rated() ? stars(rated()) : '', made()].filter(Boolean).join(' · ')), main, ...method());
  }
  function printAll() {
    const pairs = el('div', 'pairs'); for (const c of combos) { const d = el('div'); d.append(el('b', '', c.name + (c.rating ? ` ${stars(c.rating)}` : '')), el('br'), c.items.join(', ')); pairs.append(d); }
    go(el('h1', '', title), el('p', '', 'Each row says how many boxes to pick. Dashed rows are optional.' + (rows.some(r => r.opts.some(o => o.first)) ? ' Shaded boxes need something done first.' : '') + (made() ? ` ${made()}.` : '')), ...chart(false), ...(combos.length ? [el('h2', '', 'Combinations to try'), pairs] : []), ...method());
  }

  if (ch) {
    start();
    const tool = el('div', 'rc-tool');
    if (combos.length) {
      bar = el('div', 'rc-combos'); bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Combinations');
      for (const c of [{ name: '', items: [] }, ...combos]) { const b = el('button', '', c.name || 'Build my own'); b.type = 'button'; b.dataset.n = c.name; if (c.rating) { const s = el('small', '', `★ ${c.rating}`); s.setAttribute('role', 'img'); s.setAttribute('aria-label', `rated ${c.rating} out of 5`); b.append(' ', s); } b.onclick = () => {
        start(); name = c.name; for (const i of c.items) { const f = find(i); if (!f) { extra.push(i); continue; } if (f[0].rule === 'pick one') f[0].on.clear(); f[0].on.add(f[1]); if (f[2] && !f[0].total) f[1].mine = f[1].preset = { text: f[2], at: 1 }; else if (f[2]) { const a = Amounts.read(f[2]), w = worth(f[0], f[1]); if (a && w[a.kind]) { f[1].set = a.value * w[a.kind] * times; if (a.show !== f[0].total.show) f[1].show = a.show; } } } paint(); }; bar.append(b); }
      tool.append(bar);
    }
    made1 = maker(() => paint()); const boxes = chart(true); tool.append(made1, ...(rows.length > 1 ? [builder(boxes)] : boxes));
    if (rows.some(r => r.opts.some(o => o.first))) { const k = el('p', 'rc-key'); k.append(el('i'), 'Shaded boxes need something done first'); tool.append(k); }
    mine = el('section', 'rc-mine'); tool.append(mine);
    ch.at.replaceWith(tool); co?.at.remove(); st?.at.remove(); paint();
  } else {
    if (st) { const at = el('div'), draw = () => at.replaceChildren(scroller(merge())); st.at.replaceWith(maker(draw), at); draw(); }
    const acts = el('div', 'rc-acts rc-tool'), a = el('button', 'main', 'Print'); a.onclick = () => go(el('h1', '', title), ...(made() ? [el('p', '', made())] : []), ...method()); acts.append(a); body.append(acts);
  }
  // printing from the browser's own menu works too
  addEventListener('beforeprint', () => { if (!sheet.children.length) sheet.append(el('h1', '', title), ...(ch ? [st ? merge() : list('list')] : []), ...method()); });
  addEventListener('afterprint', () => sheet.replaceChildren());
})();
