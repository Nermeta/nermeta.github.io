// Packs real star positions and constellation lines into assets/js/sky.js, between the data markers.
// Only needed again if you want more or fewer stars. Download stars.6.json and constellations.lines.json from
// https://github.com/ofrohn/d3-celestial (data folder, BSD license), then: node scripts/build-sky.js <that folder>
const fs = require('fs'), path = require('path');
const dir = process.argv[2], FAINTEST = 5, SOUTH = -50;
const read = f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).features;
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const pack = (n, len) => { let s = ''; for (; len--; n = Math.floor(n / 64)) s = ABC[n % 64] + s; return s; };

const all = read('stars.6.json').map(f => ({ ra: (f.geometry.coordinates[0] + 360) % 360, dec: f.geometry.coordinates[1], mag: f.properties.mag }));
const near = ([ra, dec]) => {
  let best, dist = Infinity;
  for (const s of all) {
    const d = Math.hypot((((s.ra - ra + 540) % 360) - 180) * Math.cos(dec * Math.PI / 180), s.dec - dec) + s.mag * .001;
    if (d < dist) { dist = d; best = s; }
  }
  return dist < .3 ? best : null;
};
const lines = [];
let missing = 0;
for (const f of read('constellations.lines.json')) for (const line of f.geometry.coordinates) {
  if (line.some(p => p[1] < SOUTH)) continue;
  const stars = line.map(near);
  if (stars.includes(null)) { missing++; continue; }
  lines.push(stars);
}
const kept = all.filter(s => s.dec > SOUTH && s.mag <= FAINTEST), have = new Set(kept);
for (const s of lines.flat()) if (!have.has(s)) { have.add(s); kept.push(s); }
kept.sort((a, b) => a.mag - b.mag);
const index = new Map(kept.map((s, i) => [s, i]));
// a star is 5 characters: position east (12 bits), position north (11 bits), brightness (6 bits)
const S = kept.map(s => pack(((Math.round(s.ra / 360 * 4096) % 4096) * 2048 + Math.round((s.dec + 90) / 180 * 2047)) * 64 + Math.min(63, Math.round((s.mag + 1.5) * 8)), 5)).join('');
const L = lines.map(l => l.map(s => pack(index.get(s), 2)).join('')).join(' ');
const out = path.join(__dirname, '../assets/js/sky.js');
const js = fs.readFileSync(out, 'utf8').replace(/\/\* data \*\/[\s\S]*?\/\* end data \*\//, `/* data */\n  const STARS = '${S}';\n  const LINES = '${L}';\n  /* end data */`);
fs.writeFileSync(out, js);
console.log(`${kept.length} stars, ${lines.length} lines (${missing} lines skipped), ${js.length} bytes`);
