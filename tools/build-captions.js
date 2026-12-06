// Turns drafts/moon-captions.md (approved) into the MOON_CAPTIONS object in lab.js, word for word.
// Editor notes ("Note for review: ...") are left out. Usage: node tools/build-captions.js  (prints JS)
const fs = require('fs'), md = fs.readFileSync(__dirname + '/../drafts/moon-captions.md', 'utf8');
const blocks = md.split(/^-{20,}$/m).slice(1).map(s => s.trim()).filter(Boolean);
const tc = s => s.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
const out = blocks.map(b => { const L = b.split('\n'), h = L[0], si = L.indexOf('Sources:');
  const m = h.match(/^([A-Z ]+?) \(([A-Za-z]+)\)/); const name = tc(m[1]), parent = m[2];
  const icy = h.includes('❄️'), note = (h.match(/❄️ \(([^)]+)\)/) || [])[1] || '';
  const text = L.slice(1, si).join(' ').trim();
  const src = L.slice(si + 1).filter(l => /^- /.test(l) && /https?:\/\//.test(l)).map(l => { const u = l.match(/https?:\/\/\S+/)[0]; return { t: l.slice(2, l.indexOf(': http')).trim(), u }; });
  return { name, parent, icy, note, text, src }; });
console.log(JSON.stringify(out, null, 1));
