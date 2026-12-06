/* Tab 7 "Planet Lab": a physics-driven solar system you can tap, plus the planet panel and photo gallery
   (the panel and gallery are shared with tab 8 "Spacetime"). Loaded after the main inline script and uses its
   helpers (ctx, W, H, DPR, btn, slider, hint, tag, toast, mark, C, P, SCENES). All numbers come from planet-data.js. */
(function () {
  'use strict';
  const D = window.PlanetData, PH = window.PlanetPhotos || {}, T = window.Tex;
  const ORDER = ['Sun', 'Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'Charon'];
  const KEYS = ORDER.map(n => n.toLowerCase());
  // v6: Planet Lab (module 7) shows no moons on its map, so Charon is not a Lab body (it looked like Pluto circling Neptune). Spacetime keeps the full ORDER.
  const LAB_ORDER = ORDER.filter(n => n !== 'Charon');
  const EARTH = D.EARTH, wrap = document.getElementById('stageWrap');
  const TAG = { Sun: 'Our star: a giant ball of glowing hot gas.', Mercury: 'Smallest planet, closest to the Sun.', Venus: 'Hottest planet, hidden under thick clouds.',
    Earth: 'Our home. The only place we know with life.', Mars: 'The red planet: rusty dust and giant volcanoes.', Jupiter: 'Biggest planet, with a storm wider than Earth.',
    Saturn: 'The planet with bright, icy rings.', Uranus: 'The sideways planet. It rolls around the Sun.', Neptune: 'Farthest planet, with the fastest winds.',
    Pluto: 'A dwarf planet in the icy Kuiper Belt, with a giant heart of ice.', Charon: 'Pluto\'s biggest moon: half as wide as Pluto.' };
  const BADGE = { Pluto: '<span class="badge dwarf">DWARF PLANET</span>', Charon: '<span class="badge moon">MOON of Pluto</span>' };
  const isSmall = p => !!(p.dwarf || p.moon);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  function nice(n) { if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, '') + ' million'; if (n >= 100) return Math.round(n).toLocaleString('en-US'); if (n >= 10) return String(Math.round(n)); return n.toFixed(1).replace(/\.0$/, ''); }
  function hrs(h) { const a = Math.abs(h); if (a < 48) { const hh = Math.floor(a), mm = Math.round((a - hh) * 60); return hh + ' h' + (mm ? ' ' + mm + ' min' : ''); } return nice(a / 24) + ' Earth days'; }
  function yrs(d) { return d < 730 ? Math.round(d) + ' Earth days' : nice(d / EARTH.orbitDays) + ' Earth years'; }
  const deg = (c) => `${Math.round(c)} °C (${Math.round(D.toF(c))} °F)`;
  const spinSign = p => (p.rotHours || 1) < 0 ? -1 : 1;
  const visTilt = p => { const t = p.tilt || 0; return (t > 90 ? t - 180 : t) * Math.PI / 180; };
  // v5: Jupiter, Saturn, Uranus and Neptune all get rings. Ring angle follows the planet's tilt (Saturn keeps its old -0.35; Uranus stands nearly upright).
  const ringed = p => !!(p && p.rings);
  const ringAng = p => -0.75 * visTilt(p);
  function ringsBack(g, p, x, y, r, sq) { if (ringed(p)) T.drawRings(g, x, y, r, 0, sq, ringAng(p), p.key); }
  function ringsFront(g, p, x, y, r, sq) { if (ringed(p)) T.drawRings(g, x, y, r, 1, sq, ringAng(p), p.key); }
  // v6: moon captions (air + could life live there?), word for word from drafts/moon-captions.md, reviewed and approved on 28 Oct 2026.
  // Built by tools/build-captions.js. Shown only in Planet Lab (module 7), in the 🌙 tab; never in Spacetime (module 8).
  const MOON_CAPTIONS_ENABLED = true;
  const MOON_CAPTIONS = [{"name": "The Moon", "parent": "Earth", "icy": true, "note": "", "text": "The Moon has almost no air, just a super-thin layer that scientists call an exosphere. With no air to breathe and no liquid water, nothing can live there the way we do. But it has real ice hiding in dark craters at its poles, and that ice could help astronauts build a base there one day.", "src": [{"t": "NASA Science, Moon facts", "u": "https://science.nasa.gov/moon/facts/"}]}, {"name": "Io", "parent": "Jupiter", "icy": false, "note": "", "text": "Io is the most volcanic place in the whole solar system, with hundreds of volcanoes and even lakes of hot lava! Its air is very thin and made mostly of sulfur dioxide. All those volcanoes plus strong radiation from Jupiter make life as we know it unlikely on Io.", "src": [{"t": "NASA Science, Io facts", "u": "https://science.nasa.gov/jupiter/jupiter-moons/io/facts/"}, {"t": "NASA Science, Io", "u": "https://science.nasa.gov/jupiter/moons/io/"}]}, {"name": "Europa", "parent": "Jupiter", "icy": true, "note": "", "text": "Europa is covered in a shell of ice, and scientists think a huge salty ocean lies underneath, with about twice as much water as all of Earth's oceans! Its air is only a very thin wisp of oxygen. Because of that hidden ocean, Europa might be one of the best places to look for life beyond Earth, and NASA's Europa Clipper is going to check whether it could support life.", "src": [{"t": "NASA Science, Europa", "u": "https://science.nasa.gov/jupiter/moons/europa/"}, {"t": "NASA Science, Europa facts", "u": "https://science.nasa.gov/jupiter/jupiter-moons/europa/europa-facts/"}]}, {"name": "Ganymede", "parent": "Jupiter", "icy": true, "note": "", "text": "Ganymede is the biggest moon of all: it is even bigger than the planet Mercury! Scientists have found strong evidence of a salty ocean buried deep under its ice, and the ice and water might be stacked in layers like a club sandwich. It has a very thin oxygen atmosphere. Water touching rock could be important for life, so scientists want to study it more.", "src": [{"t": "NASA Science, Ganymede", "u": "https://science.nasa.gov/jupiter/moons/ganymede/"}, {"t": "NASA Science, Ganymede facts", "u": "https://science.nasa.gov/jupiter/jupiter-moons/ganymede/facts/"}]}, {"name": "Callisto", "parent": "Jupiter", "icy": true, "note": "", "text": "Callisto is covered in craters, and white dots of ice sit on top of them. It has only a super-thin layer of carbon dioxide, with a little oxygen and hydrogen too. Scientists think a salty ocean might hide deep below its surface, about 250 km down, so Callisto is on the list of places where life could possibly exist.", "src": [{"t": "NASA Science, Callisto facts", "u": "https://science.nasa.gov/jupiter/jupiter-moons/callisto/facts/"}]}, {"name": "Titan", "parent": "Saturn", "icy": true, "note": "icy crust", "text": "Titan is the only moon with thick air. Like Earth's, it is mostly nitrogen, with a little methane. It rains there, and it has rivers, lakes and seas, but they are filled with liquid methane and ethane instead of water! Under its icy crust there is probably a hidden ocean of water. So Titan could have places where life might be possible, and NASA's Dragonfly helicopter is going there to find out more.", "src": [{"t": "NASA Science, Titan facts", "u": "https://science.nasa.gov/saturn/moons/titan/facts/"}, {"t": "NASA Science, Titan", "u": "https://science.nasa.gov/saturn/moons/titan/"}, {"t": "ESA, Titan's atmosphere", "u": "https://www.esa.int/Science_Exploration/Space_Science/Cassini-Huygens/Titan_s_atmosphere"}]}, {"name": "Enceladus", "parent": "Saturn", "icy": true, "note": "", "text": "Enceladus is a small, bright, icy moon that shoots giant fountains (scientists call them plumes) of water vapor and ice into space! The fountains come from a hidden ocean under its ice. Spacecraft flew through them and found most of the ingredients needed for life. That doesn't mean anything lives there, but it makes Enceladus a super exciting place to look. Apart from these sprays, Enceladus has almost no air.", "src": [{"t": "NASA Science, Enceladus", "u": "https://science.nasa.gov/saturn/moons/enceladus/"}]}, {"name": "Triton", "parent": "Neptune", "icy": true, "note": "", "text": "Triton is one of the coldest places we know, and most of its nitrogen is frozen into shiny frost. Its thin air is mostly nitrogen with a little methane. When Voyager 2 flew past in 1989, it saw geysers shooting dark stuff about 8 km high!", "src": [{"t": "NASA Science, Triton", "u": "https://science.nasa.gov/neptune/moons/triton/"}, {"t": "NASA Science, Neptune facts", "u": "https://science.nasa.gov/neptune/neptune-facts/"}]}, {"name": "Charon", "parent": "Pluto", "icy": true, "note": "", "text": "Charon is Pluto's giant moon, and its outside is mostly water ice. It has no air at all: when New Horizons looked in 2015, it found nothing. Scientists think Charon might once have had an ocean under its ice that froze long ago, and as it froze it cracked the surface into canyons up to 7.5 km deep.", "src": [{"t": "NASA Science Photojournal PIA20467, \"Pluto's 'Hulk-like' Moon Charon: A Possible Ancient Ocean?\"", "u": "https://science.nasa.gov/photojournal/plutos-hulk-like-moon-charon-a-possible-ancient-ocean/"}, {"t": "New Horizons team, Stern et al. 2017, Icarus 287:124, \"New Horizons Constraints on Charon's Present Day Atmosphere\"", "u": "https://arxiv.org/abs/1608.06955"}]}];
  const STORY_MOONS = { Earth: ['The Moon'], Jupiter: ['Io', 'Europa', 'Ganymede', 'Callisto'], Saturn: ['Titan', 'Enceladus'], Neptune: ['Triton'], Pluto: ['Charon'] };
  const storiesFor = n => MOON_CAPTIONS_ENABLED ? (STORY_MOONS[n] || []).map(m => MOON_CAPTIONS.find(c => c.name === m)).filter(Boolean) : [];
  const spinRate = p => spinSign(p) * 2 * Math.PI / (4 * Math.sqrt(Math.abs(p.rotHours) / 24)); // radians per real second (spin slowed down, see tag)
  function cvs(parent, h) { const c = document.createElement('canvas'); c.className = 'lp-cv'; c.style.height = h + 'px'; parent.appendChild(c); return c; }
  function fit(c) { const dpr = Math.min(2, window.devicePixelRatio || 1), r = c.getBoundingClientRect(); const w = Math.max(10, Math.round(r.width)), h = Math.max(10, Math.round(r.height));
    if (c.width !== w * dpr || c.height !== h * dpr) { c.width = w * dpr; c.height = h * dpr; } const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); return { g, w, h, dpr }; }
  // put each name next to its ball without covering another name or ball: try below, above, right, left, then further out
  function placeLabels(g, labs, discs, avoid) { const out = [], boxes = discs.map(d => ({ x0: d.x - d.r + 8, x1: d.x + d.r - 8, y0: d.y - d.r + 8, y1: d.y + d.r - 8 })).concat(avoid || []), hit = b => boxes.some(o => b.x0 < o.x1 && b.x1 > o.x0 && b.y0 < o.y1 && b.y1 > o.y0);
    labs.sort((a, b) => (b.sel - a.sel)).forEach(l => { g.font = `bold ${l.size}px Trebuchet MS, sans-serif`; const w = g.measureText(l.s).width + 6, h = l.size + 4; let best = null;
      for (const k of [1, 1.8, 2.6]) { for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0], [0.8, 0.8], [-0.8, 0.8], [0.8, -0.8], [-0.8, -0.8]]) { const cx = l.x + dx * (l.r + 6 + w / 2) * k, cy = l.y + dy * (l.r + 4 + h / 2) * k, b = { x0: cx - w / 2, x1: cx + w / 2, y0: cy - h / 2, y1: cy + h / 2 }; if (!hit(b)) { best = { cx, cy, b }; break; } } if (best) break; }
      if (!best) { const cy = l.y + l.r + 4 + h / 2; best = { cx: l.x, cy, b: { x0: l.x - w / 2, x1: l.x + w / 2, y0: cy - h / 2, y1: cy + h / 2 } }; }
      boxes.push(best.b); out.push({ s: l.s, ...best.b }); label(g, l.s, best.cx, best.cy + l.size * 0.36, l.size, l.col); }); return out; }
  // on-screen boxes of DOM overlays (scale tag, hint) in stage coordinates, so names are placed clear of them
  function domBoxes(ids) { const wr = wrap.getBoundingClientRect(); return ids.map(id => document.getElementById(id)).filter(e => e && e.textContent && e.offsetParent && getComputedStyle(e).opacity !== '0').map(e => { const r = e.id === 'hint' ? textRect(e) : e.getBoundingClientRect(); return { x0: r.left - wr.left - 2, x1: r.right - wr.left + 2, y0: r.top - wr.top - 2, y1: r.bottom - wr.top + 2 }; }); }
  function textRect(h) { const r = document.createRange(); r.selectNodeContents(h); const b = h.getBoundingClientRect(), rs = [...r.getClientRects()]; return rs.length ? { left: b.left, right: Math.max(...rs.map(q => q.right)), top: b.top, bottom: b.bottom } : b; }
  // the top hint text fades while a name sits under it (the name wins)
  function fadeHint(boxes) { const h = document.getElementById('hint'); if (!h) return; const hr = h.getBoundingClientRect(), wr = wrap.getBoundingClientRect(), x0 = hr.left - wr.left, y0 = hr.top - wr.top, tw = textWidth(h);
    const under = h.textContent && boxes.some(b => b.x0 < x0 + tw && b.x1 > x0 && b.y0 < y0 + hr.height && b.y1 > y0); h.style.opacity = under ? '0.12' : ''; return under; }
  function textWidth(h) { const r = document.createRange(); r.selectNodeContents(h); const rs = [...r.getClientRects()]; return rs.length ? Math.max(...rs.map(q => q.right)) - h.getBoundingClientRect().left : 0; }
  function label(g, s, x, y, size, col, align) { g.font = `bold ${size}px Trebuchet MS, sans-serif`; g.textAlign = align || 'center'; g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,10,.85)'; g.strokeText(s, x, y); g.fillStyle = col || '#fff'; g.fillText(s, x, y); }

  // ---------------- photo gallery (full screen, swipe + pinch zoom) ----------------
  const Gallery = (() => {
    let el, track, capEl, countEl, list = [], idx = 0, slides = [], z = { s: 1, x: 0, y: 0 }, swipe = 0, ptrs = new Map(), pinch = null, one = null, lastTap = null;
    function build() {
      el = document.createElement('div'); el.id = 'gal'; el.hidden = true;
      el.innerHTML = '<div class="g-track"></div><div class="g-count"></div><div class="g-hint">Pinch or double-tap to zoom</div><button class="g-btn g-close" aria-label="Close photos">✕</button><button class="g-btn g-prev" aria-label="Previous photo">‹</button><button class="g-btn g-next" aria-label="Next photo">›</button><div class="g-cap"></div>';
      document.body.appendChild(el); track = el.querySelector('.g-track'); capEl = el.querySelector('.g-cap'); countEl = el.querySelector('.g-count');
      const stop = e => e.stopPropagation();
      el.querySelector('.g-close').onclick = close; el.querySelector('.g-prev').onclick = () => show(idx - 1, true); el.querySelector('.g-next').onclick = () => show(idx + 1, true);
      el.querySelectorAll('.g-btn').forEach(b => b.addEventListener('pointerdown', stop)); capEl.addEventListener('pointerdown', stop);
      el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      document.addEventListener('keydown', e => { if (el.hidden) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') show(idx - 1, true); if (e.key === 'ArrowRight') show(idx + 1, true); });
      window.addEventListener('resize', () => { if (!el.hidden) { layout(false); } });
    }
    function open(items, start) {
      if (!el) build(); list = items; track.innerHTML = ''; slides = list.map((e, i) => { const s = document.createElement('div'); s.className = 'g-slide'; s.style.left = (i * 100) + '%';
        const im = document.createElement('img'); im.alt = e.caption; im.decoding = 'async'; im.draggable = false; im.setAttribute('loading', 'lazy'); s.appendChild(im); track.appendChild(s); return { s, im, big: false }; });
      el.hidden = false; el.classList.remove('bare'); idx = clamp(start || 0, 0, list.length - 1); show(idx, false);
    }
    function close() { if (el) el.hidden = true; ptrs.clear(); }
    function load(i) { const sl = slides[i], e = list[i]; if (!sl || sl.im.getAttribute('src')) return; sl.im.width = e.w; sl.im.height = e.h; sl.im.src = e.src; }
    function upgrade() { const sl = slides[idx], e = list[idx]; if (!sl || sl.big || !e.zoom) return; sl.big = true; const pre = new Image(); pre.onload = () => { sl.im.src = e.zoom; }; pre.src = e.zoom; }
    function show(i, anim) { i = clamp(i, 0, list.length - 1); if (i !== idx) resetZoom(); idx = i; swipe = 0; [idx, idx + 1, idx - 1].forEach(load); layout(anim); caption(); }
    function layout(anim) { track.style.transition = anim ? 'transform .3s ease' : 'none'; track.style.transform = `translate3d(${-idx * el.clientWidth + swipe}px,0,0)`; }
    function caption() { const e = list[idx]; countEl.textContent = `📷 ${idx + 1} / ${list.length}`;
      el.querySelector('.g-prev').style.visibility = idx > 0 ? '' : 'hidden'; el.querySelector('.g-next').style.visibility = idx < list.length - 1 ? '' : 'hidden';
      const lic = /^Public domain/.test(e.license) ? 'Public domain (NASA)' : e.license;
      capEl.innerHTML = `<p class="g-t">${esc(e.caption)}</p><p class="g-m">${esc(e.mission)} · ${esc(e.year)}</p><p class="g-c">Credit: ${esc(e.credit)} · ${esc(lic)} · <a href="${esc(e.page)}" target="_blank" rel="noopener">Source ↗</a></p>`; }
    function resetZoom() { z = { s: 1, x: 0, y: 0 }; apply(true); }
    function apply(anim) { const sl = slides[idx]; if (!sl) return; sl.im.style.transition = anim ? 'transform .25s ease' : 'none'; sl.im.style.transform = `translate3d(${z.x}px,${z.y}px,0) scale(${z.s})`; if (z.s > 1.3) upgrade(); }
    function bound() { const sl = slides[idx]; if (!sl) return; const w = sl.im.offsetWidth * z.s, h = sl.im.offsetHeight * z.s, mx = Math.max(0, (w - el.clientWidth) / 2), my = Math.max(0, (h - el.clientHeight) / 2); z.x = clamp(z.x, -mx, mx); z.y = clamp(z.y, -my, my); }
    function pt(e) { return { x: e.clientX, y: e.clientY }; }
    function down(e) { el.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, pt(e));
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, s: z.s, x: z.x, y: z.y, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }; one = null; swipe = 0; layout(true); }
      else if (ptrs.size === 1) { one = { ...pt(e), t: performance.now(), zx: z.x, zy: z.y, moved: false }; } }
    function move(e) { if (!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId, pt(e));
      const cx = el.clientWidth / 2, cy = el.clientHeight / 2;
      if (pinch && ptrs.size >= 2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        const ns = clamp(pinch.s * d / pinch.d, 1, 6), qx = (pinch.mx - cx - pinch.x) / pinch.s, qy = (pinch.my - cy - pinch.y) / pinch.s;
        z.s = ns; z.x = mx - cx - ns * qx; z.y = my - cy - ns * qy; bound(); apply(false); return; }
      if (!one) return; const dx = e.clientX - one.x, dy = e.clientY - one.y; if (Math.hypot(dx, dy) > 8) one.moved = true;
      if (z.s > 1.02) { z.x = one.zx + dx; z.y = one.zy + dy; bound(); apply(false); }
      else { const edge = (idx === 0 && dx > 0) || (idx === list.length - 1 && dx < 0); swipe = edge ? dx * 0.3 : dx; layout(false); } }
    function up(e) { if (!ptrs.has(e.pointerId)) return; ptrs.delete(e.pointerId);
      if (pinch) { if (ptrs.size < 2) { pinch = null; if (z.s < 1.08) resetZoom(); const r = [...ptrs.values()][0]; one = r ? { ...r, t: 0, zx: z.x, zy: z.y, moved: true } : null; } return; }
      if (!one) return; const dx = e.clientX - one.x, dt = performance.now() - one.t;
      if (!one.moved && dt < 350) { // tap
        const now = performance.now();
        if (lastTap && now - lastTap.t < 320 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 40) { lastTap = null; clearTimeout(tapTimer);
          if (z.s > 1.02) resetZoom(); else { const cx = el.clientWidth / 2, cy = el.clientHeight / 2, s = 2.5; z.x = -(e.clientX - cx) * (s - 1); z.y = -(e.clientY - cy) * (s - 1); z.s = s; bound(); apply(true); } }
        else { lastTap = { t: now, x: e.clientX, y: e.clientY }; clearTimeout(tapTimer); tapTimer = setTimeout(() => el.classList.toggle('bare'), 330); }
      } else if (z.s <= 1.02) { const fast = Math.abs(dx) / Math.max(dt, 1) > 0.5; if ((dx < -60 || (fast && dx < -20)) && idx < list.length - 1) show(idx + 1, true); else if ((dx > 60 || (fast && dx > 20)) && idx > 0) show(idx - 1, true); else { swipe = 0; layout(true); } }
      one = null; }
    let tapTimer = 0;
    return { open, close, isOpen: () => el && !el.hidden };
  })();

  // ---------------- v6: 🔊 Read to me (Web Speech API), for the panel tabs and the ⓘ Scale note in modules 7-8 ----------------
  const Speak = (() => {
    const ss = window.speechSynthesis, ok = !!(ss && window.SpeechSynthesisUtterance);
    const PREF = [/natural/i, /google us english/i, /samantha/i, /\bava\b/i, /siri/i];
    let voice = null, token = 0, btn = null, getText = null;
    function pick() { if (!ok) return; const vs = ss.getVoices() || [], en = vs.filter(v => /^en([-_]|$)/i.test(v.lang || ''));
      voice = null; for (const re of PREF) { voice = en.find(v => re.test(v.name)) || null; if (voice) break; }
      if (!voice) voice = en.find(v => /^en[-_]US$/i.test(v.lang)) || en[0] || null; }
    if (ok) { pick(); ss.addEventListener ? ss.addEventListener('voiceschanged', pick) : (ss.onvoiceschanged = pick); }
    const UNITS = [[/km³/g, ' cubic kilometers'], [/km²/g, ' square kilometers'], [/m\/s²/g, ' meters per second squared'], [/km\/h/g, ' kilometers per hour'], [/km\/s\b/g, ' kilometers per second'], [/m\/s\b/g, ' meters per second'],
      [/°C/g, ' degrees Celsius'], [/°F/g, ' degrees Fahrenheit'], [/°/g, ' degrees'], [/(\d)\s?km\b/g, '$1 kilometers'], [/(\d)\s?cm\b/g, '$1 centimeters'], [/\b1(?:\.0)?\s?ft\b/g, '1 foot'], [/(\d)\s?ft\b/g, '$1 feet'], [/(\d)\s?kg\b/g, '$1 kilograms'],
      [/(\d)\s?m\b/g, '$1 meters'], [/(\d)\s?h\b/g, '$1 hours'], [/(\d)\s?min\b/g, '$1 minutes'], [/(\d)\s?s\b/g, '$1 seconds'], [/(\d)\s?AU\b/g, '$1 A U'], [/\bAU\b/g, 'A U'],
      [/(\d)\s?mb\b/g, '$1 millibars'], [/\b1\/900\b/g, 'one nine-hundredth'], [/(\d)\s?%/g, '$1 percent'], [/%/g, ' percent'], [/≈|~/g, 'about '], [/×/g, ' times '], [/±/g, 'plus or minus '], [/√/g, 'square root '], [/→/g, ' to '], [/&/g, ' and '], [/(\d)\s?–\s?(\d)/g, '$1 to $2'], [/\^¼/g, ' to the one quarter power']];
    function clean(t) { t = String(t).replace(/\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}\u{FE0F}\u{200D}\u{20E3}ⓘ▾▴▶◀✕↺★☆•·|“”"]/gu, ' ');
      UNITS.forEach(([re, w]) => { t = t.replace(re, w); }); return t.replace(/\s+([.,!?;:])/g, '$1').replace(/([.!?]){2,}/g, '$1').replace(/\s+/g, ' ').trim(); }
    function chunks(t) { const out = []; (t.match(/(?:[^.!?]|[.!?](?=\d))+[.!?]*\s*/g) || []) /* v9: '2.6 ft' stays one sentence */.forEach(s => { s = s.trim(); if (!s) return;
        while (s.length > 200) { let k = s.lastIndexOf(', ', 200); if (k < 60) k = s.lastIndexOf(' ', 200); if (k < 1) k = 200; out.push(s.slice(0, k + 1).trim()); s = s.slice(k + 1).trim(); } if (s) out.push(s); });
      return out.filter(s => /[a-z0-9]/i.test(s)); }
    // plain visible text of a DOM subtree, one sentence per block (cards, lines, list items); canvases, hidden bits and source links are skipped
    function textOf(root) { const out = []; let cur = '';
      const flush = () => { const s = cur.replace(/\s+/g, ' ').trim(); if (s) out.push(/[.!?:]$/.test(s) ? s : s + '.'); cur = ''; };
      (function walk(n) { for (const c of n.childNodes) { if (c.nodeType === 3) { cur += c.nodeValue; continue; } if (c.nodeType !== 1) continue;
          if (c.matches('canvas,script,style,.lp-say,[hidden],[aria-hidden=true]') || (c.matches('p') && /^\s*(Source|📚)/.test(c.textContent))) continue;
          const cs = getComputedStyle(c); if (cs.display === 'none' || cs.visibility === 'hidden') continue; const block = !/^inline/.test(cs.display);
          if (block) flush(); walk(c); if (block) flush(); } })(root); flush();
      return out.join(' '); }
    // v10: three states per read: 'idle' | 'play' | 'pause'. Pause = remember the sentence that is being spoken, then cancel
    // (speechSynthesis.pause/resume is unreliable on iOS Safari); Continue re-queues from that sentence inside the tap.
    let st = 'idle', parts = [], idx = 0;
    function setBtn(b, s) { if (!b) return; s = s === true ? 'play' : s === false ? 'idle' : s; const on = s !== 'idle';
      b.textContent = on ? '⏹ Stop' : '🔊 Read to me'; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.classList.toggle('on', on); b.setAttribute('aria-label', on ? 'Stop reading' : 'Read this out loud');
      if (b._ctl) b._ctl(s); }
    function stop() { token++; const b = btn; btn = null; getText = null; st = 'idle'; parts = []; idx = 0; setBtn(b, 'idle'); if (ok) ss.cancel(); }
    function speakFrom(i0) { const my = ++token; st = 'play'; idx = i0; setBtn(btn, 'play'); if (!voice) pick();
      parts.slice(i0).forEach((s, k) => { const i = i0 + k, u = new SpeechSynthesisUtterance(s); if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = 'en-US'; u.rate = 0.9; u.pitch = 1.05;
        u.onstart = () => { if (my === token) idx = i; };
        u.onend = u.onerror = () => { if (my !== token) return; /* stale chunk from a cancelled or paused read */ idx = i + 1; if (i === parts.length - 1) { token++; const bb = btn; btn = null; st = 'idle'; parts = []; idx = 0; setBtn(bb, 'idle'); } };
        ss.speak(u); }); } // every chunk is queued inside the tap, so iPad Safari lets speech start
    function play(b, fn) { stop(); const ps = chunks(clean(fn())); if (!ps.length) return; btn = b; getText = fn; parts = ps; speakFrom(0); }
    function pause() { if (st !== 'play') return false; token++; st = 'pause'; if (ok) ss.cancel(); setBtn(btn, 'pause'); return true; }
    function resume() { if (st !== 'pause' || !btn) return false; if (ok) ss.cancel(); speakFrom(Math.min(idx, parts.length - 1)); return true; }
    function pauseToggle() { return st === 'play' ? pause() : resume(); }
    function restart() { if (!btn) return false; const b = btn, fn = getText; play(b, fn); return true; }
    function toggle(b, fn) { if (btn === b) stop(); else play(b, fn); }
    function button(fn, cls) { const b = document.createElement('button'); b.type = 'button'; b.className = 'lp-say' + (cls ? ' ' + cls : ''); setBtn(b, 'idle'); b.hidden = !ok;
      b.addEventListener('pointerdown', e => e.stopPropagation()); b.onclick = e => { e.stopPropagation(); toggle(b, fn); }; return b; }
    // v10: ⏸ Pause / ▶ Continue and ⏮ Start over beside a say button; shown only while that button is reading or paused.
    // H = { pause: () => void, restart: () => void }. Returns the row (say + the two) to put where the say button went.
    function controls(say, H) { const row = document.createElement('span'); row.className = 'lp-sayg';
      const mk = (cls, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'lp-say lp-ctl ' + cls; b.hidden = true;
        b.addEventListener('pointerdown', e => e.stopPropagation()); b.onclick = e => { e.stopPropagation(); fn(); }; return b; };
      const pz = mk('lp-pz', H.pause), rs = mk('lp-rs', H.restart); rs.textContent = '⏮'; rs.title = 'Start over'; rs.setAttribute('aria-label', 'Start over from the beginning');
      say._ctl = s => { pz.hidden = rs.hidden = s === 'idle'; const p = s === 'pause';
        pz.textContent = p ? '▶ Continue' : '⏸ Pause'; pz.setAttribute('aria-label', p ? 'Continue reading' : 'Pause reading'); pz.setAttribute('aria-pressed', p ? 'true' : 'false'); pz.classList.toggle('on', p); };
      say._ctl('idle'); row.append(rs, pz, say); return row; }
    function group(fn, cls) { const say = button(fn, cls); return { say, el: controls(say, { pause: pauseToggle, restart }) }; }
    document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); }); window.addEventListener('pagehide', () => pause()); // v10: hiding the page pauses, it does not reset
    // v9: the narration's fallback (clip failed or offline): read one kid line, report word index, then call onEnd. Returns a cancel function, or null if no speech.
    function sayLine(text, onWord, onEnd) { if (!ok) return null; stop(); const my = ++token, u = new SpeechSynthesisUtterance(text); if (!voice) pick();
      if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = 'en-US'; u.rate = 0.9; u.pitch = 1.05;
      u.onboundary = e => { if (my === token && e.charIndex != null) onWord((text.slice(0, e.charIndex).match(/\S+/g) || []).length); };
      u.onend = u.onerror = () => { if (my === token) onEnd(); }; ss.speak(u); return () => { if (my === token) { token++; ss.cancel(); } }; }
    return { ok, button, group, controls, pause, resume, pauseToggle, restart, state: () => st, sentence: () => idx, stop, toggle, sayLine, clean, chunks, textOf, speaking: () => !!btn, voice: () => voice, pick };
  })();
  // the ⓘ Scale note (made by index.html's scaleInfo, used only by tabs 7 and 8) gets its own small 🔊 button; closing the note stops it
  if (typeof window.scaleInfo === 'function') { const orig = window.scaleInfo;
    window.scaleInfo = function (lines) { const chip = orig.apply(this, arguments), pop = document.getElementById('scalePop'); if (pop && Speak.ok) { const say = Speak.button(() => Speak.textOf(pop), 'mini'); say.id = 'scaleSay';
        pop.querySelector('.x').insertAdjacentElement('afterend', say); new MutationObserver(() => { if (pop.hidden && Speak.speaking()) Speak.stop(); }).observe(pop, { attributes: true, attributeFilter: ['hidden'] }); } return chip; }; }

  // ---------------- planet panel ----------------
  const SECTIONS = [['why', '🪐 Dwarf planet?'], ['weigh', '⚖️ Weigh'], ['jump', '🦘 Jump'], ['surf', '🧑‍🚀 On the surface'], ['size', '📏 Size'], ['temp', '🌡️ Hot/Cold'], ['time', '⏰ Day & Year'], ['air', '🌬️ Air'], ['rings', '💍 Rings'], ['topo', '⛰️ Mountains'], ['moons', '🌙 Moons'], ['photos', '📷 Real photos'], ['src', '📚 Sources']];
  const state = { lb: 50, guessed: {}, seen: new Set() };
  const Panel = (() => {
    const el = document.createElement('div'); el.className = 'lp'; el.hidden = true;
    el.innerHTML = '<div class="lp-head"><canvas class="lp-ball"></canvas><div class="lp-title"><h2></h2><p></p></div><button class="lp-x" data-a="prev" aria-label="Previous">◀</button><button class="lp-x" data-a="next" aria-label="Next">▶</button><button class="lp-x" data-a="close" aria-label="Close">✕</button></div><div class="lp-tabs"></div><div class="lp-now" hidden aria-live="off"></div><div class="lp-body"></div>';
    wrap.appendChild(el);
    ['pointerdown', 'pointermove', 'pointerup'].forEach(t => el.addEventListener(t, e => e.stopPropagation()));
    const ball = el.querySelector('.lp-ball'), tabs = el.querySelector('.lp-tabs'), body = el.querySelector('.lp-body');
    let name = null, sec = 'weigh', opts = {}, anim = null, raf = 0, last = 0, rot = 0;
    SECTIONS.forEach(([k, t]) => { const b = document.createElement('button'); b.textContent = t; b.dataset.k = k; b.onclick = () => { sec = k; render(); body.scrollTop = 0; }; tabs.appendChild(b); });
    const sayBtn = Speak.button(() => Speak.textOf(el.querySelector('.lp-title')) + ' ' + Speak.textOf(body)); sayBtn.id = 'lpSay';
    // v10: ⏸/▶ and ⏮ drive the Mars narration when it is on, else the plain read-aloud
    tabs.appendChild(Speak.controls(sayBtn, { pause: () => (Voice && Voice.isOn() ? Voice.pauseToggle() : Speak.pauseToggle()), restart: () => (Voice && Voice.isOn() ? Voice.restart() : Speak.restart()) }));
    // v9: Mars in Planet Lab gets the interactive Eve narration (voice.js); every other body keeps the plain 🔊 read-aloud above
    const acts = {}, setVBtn = s => { s = s === true ? 'play' : s === false ? 'idle' : s; const on = s !== 'idle'; sayBtn.textContent = on ? '⏹ Stop' : '🔊 Read to me'; sayBtn.classList.toggle('on', on); sayBtn.setAttribute('aria-pressed', on ? 'true' : 'false'); sayBtn.setAttribute('aria-label', on ? 'Stop reading' : 'Read this out loud'); sayBtn._ctl && sayBtn._ctl(s); };
    const Voice = window.SpaceVoice ? SpaceVoice.create({ now: el.querySelector('.lp-now'), body: () => body, planet: () => name, tab: () => sec, mode: () => opts.mode, guessed: () => !!state.guessed[name],
      act: k => { acts[k] && acts[k](); }, setBtn: setVBtn, say: Speak.sayLine }) : null;
    sayBtn.onclick = e => { e.stopPropagation(); if (Voice && Voice.has(name, opts.mode)) { Speak.stop(); setVBtn(false); Voice.toggle(); } else { if (Voice) Voice.off(); Speak.toggle(sayBtn, () => Speak.textOf(el.querySelector('.lp-title')) + ' ' + Speak.textOf(body)); } };
    el.querySelector('[data-a=close]').onclick = () => close();
    el.querySelector('[data-a=prev]').onclick = () => step(-1); el.querySelector('[data-a=next]').onclick = () => step(1);
    function step(d) { const L = opts.mode === 'lab' ? LAB_ORDER : ORDER, i = Math.max(0, L.indexOf(name)); open(L[(i + d + L.length) % L.length], opts); }
    function orient() { const r = wrap.getBoundingClientRect(), land = r.width > r.height * 1.05 && r.width >= 640; el.classList.toggle('land', land); el.classList.toggle('port', !land); return land; }
    new ResizeObserver(() => { if (!el.hidden) { orient(); clearTimeout(orient.t); orient.t = setTimeout(() => render(true), 120); } }).observe(wrap); // v10: a resize/rotation keeps (or keeps pausing) the read
    function open(n, o) { opts = o || opts || {}; if (n === 'Charon' && opts.mode === 'lab') n = 'Pluto'; /* v6: Charon is not a Lab body */ name = n; el.hidden = false; document.body.classList.add("lp-open"); orient(); const p = D.byName(n);
      el.querySelector('h2').innerHTML = esc(n) + (BADGE[n] ? ' ' + BADGE[n] : ''); el.querySelector('.lp-title p').textContent = TAG[n]; rot = 0;
      tabs.querySelector('[data-k=photos]').style.display = (PH[p.key] || []).length ? '' : 'none';
      tabs.querySelector('[data-k=rings]').style.display = ringed(p) ? '' : 'none';
      ['air', 'topo', 'moons'].forEach(k => { tabs.querySelector(`[data-k=${k}]`).style.display = p.atm ? '' : 'none'; });
      tabs.querySelector('[data-k=moons]').textContent = opts.mode === 'lab' && storiesFor(n).length ? '🌙 Moon stories' : '🌙 Moons';
      tabs.querySelector('[data-k=surf]').style.display = opts.mode === 'lab' ? '' : 'none'; if (sec === 'surf' && opts.mode !== 'lab') sec = 'weigh'; // v7: Lab only
      if ((sec === 'rings' && !ringed(p)) || (['air', 'topo', 'moons'].includes(sec) && !p.atm)) sec = 'weigh';
      const wt = tabs.querySelector('[data-k=why]'); wt.style.display = isSmall(p) ? '' : 'none'; wt.textContent = p.moon ? '🌙 Pluto\'s moon' : '🪐 Dwarf planet?';
      if (isSmall(p) && !state.seen.has(n)) sec = 'why'; else if (sec === 'why' && !isSmall(p)) sec = 'weigh';
      render(); body.scrollTop = 0; state.seen.add(n); opts.onOpen && opts.onOpen(n);
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
    function close(silent) { Speak.stop(); Voice && Voice.off(); el.hidden = true; document.body.classList.remove("lp-open"); name = null; cancelAnimationFrame(raf); raf = 0; if (!silent && opts.onClose) opts.onClose(); }
    function tick(now) { raf = 0; if (el.hidden) return; const dt = Math.min(0.1, (now - last) / 1000); last = now; const p = D.byName(name); rot += dt * spinRate(p);
      const f = fit(ball); f.g.clearRect(0, 0, f.w, f.h); const r = f.w * (p.key === 'saturn' ? 0.27 : ringed(p) ? Math.min(0.44, 0.6 / T.ringOut(p.key)) : 0.44);
      ringsBack(f.g, p, f.w / 2, f.h / 2, r, 0.35);
      T.drawSphere(f.g, p.key, f.w / 2, f.h / 2, r, { dpr: f.dpr, rot, light: p.key === 'sun' ? null : Math.PI * 0.85, lz: 0.6, tilt: visTilt(p) });
      ringsFront(f.g, p, f.w / 2, f.h / 2, r, 0.35);
      if (anim) anim(dt, now); raf = requestAnimationFrame(tick); }
    function render(keep) { if (!name) return; if (!keep) Speak.stop(); /* new tab or new planet: stop reading */ [...tabs.children].forEach(b => b.classList.toggle('on', b.dataset.k === sec)); anim = null; body.innerHTML = ''; const p = D.byName(name);
      Object.keys(acts).forEach(k => delete acts[k]); const vo = Voice && Voice.has(name, opts.mode); sayBtn.hidden = !(Speak.ok || vo);
      try { R[sec](p, body); } catch (e) { body.textContent = 'Oops: ' + e.message; throw e; }
      if (Voice && Voice.isOn()) Voice.onRender(); else if (!keep || Speak.state() === 'idle') setVBtn(false); }
    function setAnim(f) { anim = f; }
    return { open, close, setAnim, el, voice: Voice, acts, cue: ev => Voice && Voice.emit(ev), mode: () => opts.mode, current: () => name, isOpen: () => !el.hidden, land: orient, setSection: k => { sec = k; } };
  })();

  // ---------- panel sections ----------
  const R = {};
  const isSun = p => p.key === 'sun';
  function where(p) { return isSun(p) ? 'at the Sun\'s glowing surface (pretend you could stand there!)' : p.giant ? 'at the cloud tops (the 1-bar level, because there is no ground to stand on)' : isSmall(p) ? 'on the icy ground' : 'on the ground'; }
  function gOf(p) { return p.g / EARTH.g; }

  R.weigh = (p, b) => {
    const k = gOf(p);
    b.insertAdjacentHTML('beforeend', `<h3>⚖️ What would you weigh?</h3><p class="big" id="wOut"></p>
      <label class="lp-range"><span>On Earth I weigh</span><input type="range" min="20" max="200" step="1" value="${state.lb}"><span id="wIn" style="min-width:110px"></span></label>`);
    const c = cvs(b, 190);
    b.insertAdjacentHTML('beforeend', `<p>Pull of gravity ${esc(where(p))}: <b class="y">${p.g} m/s²</b>, that is <b class="y">${k.toFixed(2)} ×</b> Earth's.</p>
      ${p.gEq ? `<p class="small">NASA: ${p.gEq} m/s² at the equator, ${p.gPole} m/s² at the poles${p.gEq !== p.gPole ? ' (fast spin and a squashed shape make the equator pull less)' : ''}. We use the average, ${p.g}.</p>` : isSun(p) ? `<p class="small">NASA lists ${p.g} m/s² at the Sun's equator.</p>` : `<p class="small">NASA lists ${p.g} m/s² for ${esc(p.name)}'s surface.</p>`}
      <p class="small">Your body stays exactly the same. Only the pull changes, so the scale shows a different number.</p>`);
    const inp = b.querySelector('input'), out = b.querySelector('#wOut'), inn = b.querySelector('#wIn');
    let shownE = 0, shownP = 0;
    const upd = () => { state.lb = +inp.value; inn.textContent = `${state.lb} lb (${Math.round(state.lb * 0.4536)} kg)`; const w = state.lb * k;
      out.innerHTML = p.key === 'earth' ? `On Earth you weigh <b class="y">${state.lb} lb</b>. Tap another planet to compare!` : `On ${p.name} you would weigh <b class="y">${Math.round(w).toLocaleString('en-US')} lb</b>${k < 1 ? ' 🪶' : ' 🏋️'}`; };
    inp.oninput = upd; inp.onchange = () => Panel.cue('slider'); upd();
    Panel.setAnim(dt => { const f = fit(c), g = f.g, wE = state.lb, wP = state.lb * k; shownE += (wE - shownE) * Math.min(1, dt * 6); shownP += (wP - shownP) * Math.min(1, dt * 6);
      g.clearRect(0, 0, f.w, f.h); const max = Math.max(wE, wP) * 1.25, steps = [10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000], top = steps.find(s => s * 5 >= max) * 5 || max;
      const draw = (cx, val, name2, key) => { const R0 = Math.min(f.h * 0.36, f.w * 0.2), cy = f.h * 0.5;
        g.fillStyle = '#d9dcef'; g.beginPath(); g.roundRect ? g.roundRect(cx - R0 * 1.25, cy - R0 * 1.15, R0 * 2.5, R0 * 2.45, 18) : g.rect(cx - R0 * 1.25, cy - R0 * 1.15, R0 * 2.5, R0 * 2.45); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy, R0, 0, 7); g.fill(); g.strokeStyle = '#1b1b3a'; g.lineWidth = 2;
        for (let i = 0; i <= 10; i++) { const a = Math.PI * (0.8 + 1.4 * i / 10); g.beginPath(); g.moveTo(cx + Math.cos(a) * R0 * 0.82, cy + Math.sin(a) * R0 * 0.82); g.lineTo(cx + Math.cos(a) * R0 * 0.95, cy + Math.sin(a) * R0 * 0.95); g.stroke();
          if (i % 2 === 0) { g.fillStyle = '#1b1b3a'; g.font = `bold ${Math.max(9, R0 * 0.16)}px Trebuchet MS`; g.textAlign = 'center'; g.fillText(String(Math.round(top * i / 10)), cx + Math.cos(a) * R0 * 0.64, cy + Math.sin(a) * R0 * 0.64 + 4); } }
        const a = Math.PI * (0.8 + 1.4 * clamp(val / top, 0, 1)); g.strokeStyle = '#e8453c'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * R0 * 0.85, cy + Math.sin(a) * R0 * 0.85); g.stroke();
        g.fillStyle = '#e8453c'; g.beginPath(); g.arc(cx, cy, 6, 0, 7); g.fill();
        g.fillStyle = '#1b1b3a'; g.font = 'bold 15px Trebuchet MS'; g.fillText(Math.round(val) + ' lb', cx, cy + R0 * 0.55);
        T.drawSphere(g, key, cx - R0 * 0.95, cy + R0 * 1.0, 14, { dpr: f.dpr, light: key === 'sun' ? null : Math.PI * 0.85, lz: 0.6 });
        label(g, name2, cx + 10, cy + R0 * 1.08 + 5, 15, '#fff'); };
      draw(f.w * 0.27, shownE, 'Earth', 'earth'); draw(f.w * 0.73, shownP, p.name, p.key); });
  };

  // v9: jump heights in feet. Earth is exactly 1 ft (the base); others one decimal, two when under 0.1 ft
  const ftOf = h => { const f = h / D.FT; return Math.abs(f - 1) < 0.005 ? '1' : f < 0.095 ? f.toFixed(2) : f.toFixed(1); };
  const BASE_JUMP = 'same push as a 1 ft jump on Earth';
  R.jump = (p, b) => {
    const j = D.jump(p.g), je = D.jump(EARTH.g), ratio = j.height / je.height;
    const ans = ratio > 1.15 ? 'higher' : ratio < 0.87 ? 'lower' : 'same';
    b.insertAdjacentHTML('beforeend', `<h3>🦘 Jump test</h3>`);
    const reveal = () => {
      const g0 = state.guessed[p.name]; const word = { higher: 'higher', lower: 'lower', same: 'about the same' }[ans];
      const pct = Math.round(Math.abs(ratio - 1) * 100);
      b.insertAdjacentHTML('beforeend', p.key === 'earth' ? `<p class="big">This is your normal Earth jump. Try it on other planets!</p>` :
        `<p class="big">${g0 === ans ? '🎉 You got it! ' : g0 ? '🤔 Nice try! ' : ''}On ${p.name} you go <b class="y">${word}</b>${ans === 'same' ? ` (${ratio > 1 ? pct + '% higher' : pct + '% lower'})` : ` (${ratio > 1 ? nice(ratio) + '× as high' : 'only ' + Math.round(ratio * 100) + '% as high'})`}.</p>`);
      const c = cvs(b, 250);
      b.insertAdjacentHTML('beforeend', `<div class="lp-cards"><div class="lp-card"><div class="k">🌍 Earth</div><div class="v">${ftOf(je.height)} ft</div><div class="s">${je.hang.toFixed(2)} s in the air</div></div>
        <div class="lp-card"><div class="k">${p.key === 'earth' ? '🌍 Earth' : (p.moon ? '🌙 ' : '🪐 ') + p.name}</div><div class="v">${ftOf(j.height)} ft</div><div class="s">${p.key === 'earth' ? '' : BASE_JUMP + ', '}${j.hang.toFixed(2)} s in the air</div></div></div>
        ${p.giant || isSun(p) ? `<span class="lp-tag">${isSun(p) ? 'Pretend floor: the Sun\'s glowing surface' : 'Pretend floor: cloud-top / 1-bar level'} (no solid ground)</span>` : ''}
        <p class="small">Same push on every world as a 1 ft jump on Earth (take-off speed v ≈ ${D.TAKEOFF.toFixed(2)} m/s). Height h = v² ÷ 2g, time in the air t = 2v ÷ g. The jumper (1.75 m) and the jump are drawn to the same scale and in real time. Air is ignored.</p>
        <div class="lp-row"><button class="btn big" id="again">🦘 Jump again</button></div>`);
      let t0 = performance.now(); Panel.acts.jump = () => { t0 = performance.now(); }; b.querySelector('#again').onclick = () => { t0 = performance.now(); Panel.cue('again'); };
      Panel.setAnim((dt, now) => { const f = fit(c), g = f.g; g.clearRect(0, 0, f.w, f.h); const t = (now - t0) / 1000;
        const hMax = Math.max(j.height, je.height), ground = f.h - 30, scale = (ground - 24) / (1.75 + hMax + 0.12);
        const lane = (x0, w, jj, nm, key) => { const gg = 2 * jj.v / jj.hang, tt = t % (jj.hang + 1.0), y = tt < jj.hang ? jj.v * tt - 0.5 * gg * tt * tt : 0; // y(t) = v t - g t²/2, real time
          g.fillStyle = key === 'earth' ? '#2f9e44' : (p.giant ? '#9a7f5a' : isSun(p) ? '#ff9f20' : isSmall(p) ? '#c9b8a8' : '#8c6f5a'); g.fillRect(x0 + 8, ground, w - 16, 6);
          const peak = ground - (1.75 + jj.height) * scale; g.setLineDash([5, 5]); g.strokeStyle = '#ffd23f'; g.beginPath(); g.moveTo(x0 + 10, peak); g.lineTo(x0 + w - 10, peak); g.stroke(); g.setLineDash([]);
          label(g, `${ftOf(jj.height)} ft`, x0 + w - 12, peak - 6, 14, '#ffd23f', 'right');
          const feet = ground - Math.max(0, y) * scale, s = 1.75 * scale, cx = x0 + w * 0.42; // stick person, 1.75 m tall
          g.strokeStyle = '#fff'; g.lineWidth = Math.max(2, s * 0.05); g.lineCap = 'round'; const air = y > 0.001;
          g.beginPath(); g.moveTo(cx, feet - s * 0.47); g.lineTo(cx - s * 0.1, feet - (air ? s * 0.05 : 0)); g.moveTo(cx, feet - s * 0.47); g.lineTo(cx + s * 0.1, feet - (air ? s * 0.05 : 0));
          g.moveTo(cx, feet - s * 0.47); g.lineTo(cx, feet - s * 0.82); g.moveTo(cx, feet - s * 0.75); g.lineTo(cx - s * 0.16, feet - s * (air ? 0.98 : 0.6)); g.moveTo(cx, feet - s * 0.75); g.lineTo(cx + s * 0.16, feet - s * (air ? 0.98 : 0.6)); g.stroke();
          g.fillStyle = '#ffd9b3'; g.beginPath(); g.arc(cx, feet - s * 0.91, s * 0.09, 0, 7); g.fill();
          // ruler in feet (v9), measured from the top of the head
          g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1; g.fillStyle = '#aab3e8'; g.font = '11px Trebuchet MS'; g.textAlign = 'left';
          const hf = hMax / D.FT, step = hf > 8 ? 2 : hf > 3 ? 1 : hf > 0.6 ? 0.25 : hf > 0.15 ? 0.05 : 0.01;
          const lstep = [0.01, 0.02, 0.05, 0.1, 0.25, 0.5, 1, 2, 5, 10].find(v => v >= step - 1e-9 && v * D.FT * scale >= 15) || 10; // label only round values, ≥ 15 px apart
          for (let i = 0; i * step <= hf + 1e-9; i++) { const ft = i * step, yy = ground - (1.75 + ft * D.FT) * scale; g.beginPath(); g.moveTo(x0 + 10, yy); g.lineTo(x0 + 18, yy); g.stroke(); if (Math.abs(ft / lstep - Math.round(ft / lstep)) < 1e-6) g.fillText(+ft.toFixed(2) + (i && Math.abs(ft - Math.round(ft)) < 1e-9 ? ' ft' : ''), x0 + 20, yy + 4); }
          T.drawSphere(g, key, x0 + 22, ground + 17, 9, { dpr: f.dpr, light: key === 'sun' ? null : Math.PI * 0.85, lz: 0.6 }); label(g, nm, x0 + 36, ground + 22, 14, '#fff', 'left');
          if (tt < jj.hang) label(g, tt.toFixed(2) + ' s', cx, feet - s - 10, 13, '#cfd6ff'); };
        lane(0, f.w / 2, je, 'Earth', 'earth'); if (p.key !== 'earth') lane(f.w / 2, f.w / 2, j, p.name, p.key); else lane(f.w / 2, f.w / 2, je, 'Earth', 'earth');
        g.strokeStyle = 'rgba(255,255,255,.15)'; g.beginPath(); g.moveTo(f.w / 2, 10); g.lineTo(f.w / 2, f.h - 4); g.stroke(); });
    };
    if (p.key === 'earth' || state.guessed[p.name]) { reveal(); return; }
    b.insertAdjacentHTML('beforeend', `<p class="big">Guess first! You jump on ${p.name} with the same push as on Earth. Will you go…</p>
      <div class="lp-row"><button class="btn big" data-g="higher">⬆️ Higher</button><button class="btn big" data-g="same">↔️ About the same</button><button class="btn big" data-g="lower">⬇️ Lower</button></div>
      <p class="small">Hint: ${p.name}'s pull is ${gOf(p).toFixed(2)} × Earth's.</p>`);
    b.querySelectorAll('[data-g]').forEach(x => x.onclick = () => { state.guessed[p.name] = x.dataset.g; Lab.onReveal(p); Panel.setSection('jump'); b.innerHTML = '<h3>🦘 Jump test</h3>'; reveal(); Panel.cue(x.dataset.g === ans ? 'guess-right' : 'guess-wrong'); });
  };

  function dotsInCircle(g, cx, cy, R0, n, col) { // n dots packed in a circle (each dot = one small body by volume)
    const sp = Math.sqrt(Math.PI * R0 * R0 / n); let k = 0; const rd = Math.max(0.8, sp * 0.42); g.fillStyle = col;
    for (let y = cy - R0 + sp / 2; y < cy + R0 && k < n; y += sp * 0.866) { const off = (Math.round((y - cy) / (sp * 0.866)) & 1) ? sp / 2 : 0; for (let x = cx - R0 + sp / 2 + off; x < cx + R0 && k < n; x += sp) if (Math.hypot(x - cx, y - cy) < R0 - rd) { g.beginPath(); g.arc(x, y, rd, 0, 7); g.fill(); k++; } }
    return k; }
  R.size = (p, b) => {
    const big = p.vol >= EARTH.vol, sun = isSun(p), dE = D.derive(p);
    const wr = p.rMean / EARTH.rMean;
    b.insertAdjacentHTML('beforeend', `<h3>📏 How big?</h3><p class="big">${p.key === 'earth' ? 'Earth is 12,742 km across.' : `${p.name} is <b class="y">${wr >= 1 ? nice(wr) + '×' : Math.round(wr * 100) + '%'}</b> as wide as Earth.`}</p><p class="small">Side by side, true sizes:</p>`);
    const c1 = cvs(b, 180); let c2 = null, c3 = null;
    if (p.key !== 'earth') {
      const n = sun ? dE.earthsInside : big ? dE.earthsInside : dE.insideEarth;
      b.insertAdjacentHTML('beforeend', `<p class="big">${big ? `About <b class="y">${nice(n)}</b> Earths could fit inside ${p.name}.` : `About <b class="y">${nice(n)}</b> ${p.name}s could fit inside Earth.`}</p>`);
      if (n <= 3000) { c2 = cvs(b, 200); b.insertAdjacentHTML('beforeend', `<p class="small">Each dot = one ${big ? 'Earth' : p.name}. <span class="lp-tag">“Fit inside” means by volume, as if squished together with no gaps</span></p>`); }
      else b.insertAdjacentHTML('beforeend', `<p class="small"><span class="lp-tag">“Fit inside” means by volume, as if squished together with no gaps</span> That is too many dots to draw!</p>`);
    }
    if (!sun) { b.insertAdjacentHTML('beforeend', `<p class="big">The Sun could hold about <b class="y">${nice(dE.inSun)}</b> ${p.key === 'earth' ? 'Earths' : p.name + 's'}.</p><p class="small">${p.name} next to the edge of the Sun, true sizes:</p>`); c3 = cvs(b, 150); }
    let c4 = null; if (isSmall(p)) { b.insertAdjacentHTML('beforeend', `<p class="big">Even our Moon is bigger! ${p.name} is <b class="y">${Math.round(dE.widthVsMoon * 100)}%</b> as wide as the Moon, and about <b class="y">${nice(dE.insideMoon)}</b> ${p.name}s could fit inside the Moon.</p><p class="small">Our Moon, Pluto and Charon, true sizes:</p>`); c4 = cvs(b, 150); }
    b.insertAdjacentHTML('beforeend', `<p class="small">From NASA volumes: ${p.name} ${nice(p.vol * 1e10)} km³${p.volComputed ? ' (worked out from NASA\'s radius, 606 km: NASA lists no volume for Charon)' : ''}${p.key !== 'earth' ? `, Earth ${nice(EARTH.vol * 1e10)} km³` : ''}${isSmall(p) ? `, Moon ${nice(D.MOON.vol * 1e10)} km³` : ''}.</p>`);
    const sat = (g, k, x, y, r, f) => { const q = D.PLANETS.find(z => z.key === k); if (k === 'saturn') T.drawRings(g, x, y, r, 0, 0.32, -0.3); else ringsBack(g, q, x, y, r, 0.32); T.drawSphere(g, k, x, y, r, { dpr: f.dpr, light: k === 'sun' ? null : Math.PI * 0.85, lz: 0.6 }); if (k === 'saturn') T.drawRings(g, x, y, r, 1, 0.32, -0.3); else ringsFront(g, q, x, y, r, 0.32); };
    Panel.setAnim(() => {
      { const f = fit(c1), g = f.g; g.clearRect(0, 0, f.w, f.h); const rb = Math.min(f.h * 0.4, f.w * (big ? 0.28 : 0.22)), rs = rb * (big ? 1 / wr : wr);
        if (p.key === 'earth') { sat(g, 'earth', f.w / 2, f.h / 2, rb * 0.9, f); }
        else if (sun) { const R0 = f.h * 2.2; g.save(); g.beginPath(); g.rect(0, 0, f.w, f.h); g.clip(); const gr = g.createRadialGradient(-R0 + f.w * 0.55, f.h / 2, R0 * 0.8, -R0 + f.w * 0.55, f.h / 2, R0); gr.addColorStop(0, '#ffcf4a'); gr.addColorStop(1, '#ff8a1c'); g.fillStyle = gr; g.beginPath(); g.arc(-R0 + f.w * 0.55, f.h / 2, R0, 0, 7); g.fill(); g.restore();
          const re = R0 / 109.2; sat(g, 'earth', f.w * 0.78, f.h / 2, Math.max(re, 2), f); label(g, 'Earth', f.w * 0.78, f.h / 2 + 24, 14); label(g, 'Sun (only the edge fits!)', f.w * 0.27, 24, 14); }
        else { const xb = f.w * 0.36, xs = xb + rb + Math.max(rs, 4) + 24; sat(g, big ? p.key : 'earth', xb, f.h / 2, rb, f); sat(g, big ? 'earth' : p.key, xs, f.h / 2 + rb - rs, Math.max(rs, 1.5), f);
          label(g, big ? p.name : 'Earth', xb, f.h - 6, 14); label(g, big ? 'Earth' : p.name, xs, f.h / 2 + rb - 2 * rs - 8, 14); } }
      if (c2) { const f = fit(c2), g = f.g; g.clearRect(0, 0, f.w, f.h); const R0 = f.h * 0.46, n = Math.round(big ? dE.earthsInside : dE.insideEarth);
        g.strokeStyle = big ? '#e0b08a' : '#4aa3ff'; g.lineWidth = 3; g.beginPath(); g.arc(f.w / 2, f.h / 2, R0, 0, 7); g.stroke();
        dotsInCircle(g, f.w / 2, f.h / 2, R0, n, big ? '#4aa3ff' : '#cbb9a6'); label(g, big ? p.name : 'Earth', f.w / 2 + R0 + 6, 22, 14, '#fff', 'left'); }
      if (c3) { const f = fit(c3), g = f.g; g.clearRect(0, 0, f.w, f.h); const rp = Math.min(f.h * 0.3, 40), Rs = rp * D.SUN.rMean / p.rMean;
        const cx = f.w * 0.58 - Rs; g.save(); g.beginPath(); g.rect(0, 0, f.w, f.h); g.clip(); const gr = g.createRadialGradient(cx, f.h / 2, Rs * 0.85, cx, f.h / 2, Rs); gr.addColorStop(0, '#ffcf4a'); gr.addColorStop(1, '#ff8a1c'); g.fillStyle = gr; g.beginPath(); g.arc(cx, f.h / 2, Rs, 0, 7); g.fill(); g.restore();
        sat(g, p.key, f.w * 0.58 + rp + 16, f.h / 2, rp, f); label(g, 'Sun', f.w * 0.2, 24, 15, '#1b1b3a'); label(g, p.name, f.w * 0.58 + rp + 16, f.h / 2 + rp + 18, 14); }
      if (c4) { const f = fit(c4), g = f.g; g.clearRect(0, 0, f.w, f.h); const bodies = [D.MOON, D.byName('Pluto'), D.byName('Charon')], k = Math.min((f.h - 44) / (2 * D.MOON.rMean), (f.w - 60) / (2 * (D.MOON.rMean + 1188 + 606))), base = f.h - 30;
        let x = 20; bodies.forEach(q => { const r = q.rMean * k; x += r; sat(g, q.key, x, base - r, r, f); label(g, q.name, x, base + 20, 14, q.name === p.name ? '#ffd23f' : '#fff'); x += r + 14; }); }
    });
  };

  R.temp = (p, b) => {
    const t = p.temp || {}; let marks = [], lines = [];
    if (isSun(p)) {
      b.insertAdjacentHTML('beforeend', `<h3>🌡️ Hot and cold</h3><p class="big">Glowing surface: about <b class="y">${nice(t.effK - 273.15)} °C</b> (${nice(D.toF(t.effK - 273.15))} °F).</p>
        <p>Middle (core): about <b class="y">${nice(t.coreK - 273.15)} °C</b>. That is where the Sun makes its energy.</p><p class="small">NASA: effective temperature ${t.effK.toLocaleString()} K; the visible surface layer goes from ${t.photoTopK.toLocaleString()} K at its top to ${t.photoBottomK.toLocaleString()} K at its bottom; core ${(t.coreK / 1e7).toFixed(3)} × 10⁷ K.</p>
        <p class="small">These are far off the planet thermometer, so there is no bar here.</p>`); return; }
    if (t.none) { b.insertAdjacentHTML('beforeend', `<h3>🌡️ Hot and cold</h3><p class="big">Super cold! NASA gives no thermometer number for Charon.</p><p>Charon goes around the Sun together with Pluto, very far away, so it is about as cold as Pluto: Pluto's surface is <b class="y">-247 to -233 °C</b> (NASA Pluto sheet).</p><ul class="small">${t.notes.map(s => `<li>${esc(s)}</li>`).join('')}</ul>`); return; }
    if (p.key === 'pluto') { marks = [['Coldest', t.sheetLow], ['Warmest', t.sheetHigh]]; }
    const map = { mercury: [['☀️ Day side', t.day], ['🌙 Night side', t.night]], venus: [['Day and night', t.mean]], earth: [['Average', t.mean]], mars: [['Warmest', t.high], ['Average', t.mean], ['Coldest', t.low]] };
    if (!marks.length) marks = map[p.key] || [['Cloud tops (1 bar)', t.bar1], ['Higher up (0.1 bar)', t.bar01]].concat(t.min != null ? [['Coldest air', t.min]] : []);
    const head = { mercury: `From <b class="y">${deg(t.day)}</b> in the day to <b class="y">${deg(t.night)}</b> at night!`, venus: `About <b class="y">${deg(t.mean)}</b> everywhere: hot enough to melt lead.`, earth: `Average <b class="y">${deg(t.mean)}</b>. Just right for us.`,
      mars: `Usually freezing: average <b class="y">${deg(t.mean)}</b>.`, pluto: `Super super cold: about <b class="y">${t.sciMean} °C (${t.sciMeanF} °F)</b> on average. Air freezes into snow!` }[p.key] || `Super cold: about <b class="y">${deg(t.bar1)}</b> at the cloud tops.`;
    b.insertAdjacentHTML('beforeend', `<h3>🌡️ Hot and cold</h3><p class="big">${head}</p>`);
    const c = cvs(b, 150);
    lines = (t.notes || []).slice(); if (p.key === 'mars' && t.detailMean != null) lines.push(`NASA pages disagree a little on the average: ${t.summaryMean} °C (fact sheet summary) vs ${t.detailMean} °C (Mars fact sheet). We show ${t.mean} °C.`);
    if (p.key === 'mercury') lines.unshift(`Average: ${deg(t.mean)}. With almost no air, heat escapes fast at night.`);
    b.insertAdjacentHTML('beforeend', '<ul class="small">' + lines.map(s => `<li>${esc(s)}</li>`).join('') + '</ul>');
    if (t.seasons) {
      const S = t.seasons, ex = S.example, toF = D.toF;
      const degF = f => `${Math.round(f)} °F (${Math.round((f - 32) * 5 / 9)} °C)`;
      let cards = `<div class="lp-card lp-season"><div class="k">☀️❄️ Summer and winter</div><div class="v" style="font-size:18px">${esc(S.headline)}</div></div>`;
      if (ex) cards += `<div class="lp-ex"><div class="lp-card"><div class="k">☀️ ${esc(ex.summerLabel)}</div><div class="v">${degF(ex.summerF)}</div><div class="s">${esc(ex.place)} — one town, not the whole planet</div></div>
        <div class="lp-card"><div class="k">❄️ ${esc(ex.winterLabel)}</div><div class="v">${degF(ex.winterF)}</div><div class="s">${esc(ex.place)} — one town, not the whole planet</div></div></div>`;
      const srcL = (S.src || []).map(k => D.V19_SOURCES[k]).filter(Boolean);
      b.insertAdjacentHTML('beforeend', `<div class="lp-cards" id="lp-seasons">${cards}</div>
        <p>${esc(S.text)}</p>
        ${S.simple ? `<p class="small lp-info">ⓘ Simplification: ${esc(S.simple)}</p>` : ''}
        ${ex && ex.note ? `<p class="small">${esc(ex.note)}</p>` : ''}
        ${srcL.length ? `<p class="small">📚 ${srcLinks(srcL)}</p>` : ''}`);
    }
    Panel.setAnim(() => { const f = fit(c), g = f.g; g.clearRect(0, 0, f.w, f.h); const lo = marks.some(m => m[1] < -230) ? -270 : -230, hi = 480, x0 = 22, x1 = f.w - 22, X = v => x0 + (x1 - x0) * (v - lo) / (hi - lo), y = f.h * 0.52;
      const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, '#4b6cff'); gr.addColorStop(X(0) / f.w, '#9fe7f0'); gr.addColorStop(X(100) / f.w, '#ffd23f'); gr.addColorStop(1, '#ff3d2e');
      g.fillStyle = gr; g.beginPath(); g.roundRect ? g.roundRect(x0, y - 9, x1 - x0, 18, 9) : g.rect(x0, y - 9, x1 - x0, 18); g.fill();
      g.fillStyle = '#aab3e8'; g.font = '11px Trebuchet MS'; g.textAlign = 'center'; [-200, -100, 0, 100, 200, 300, 400].forEach(v => { g.fillRect(X(v) - 0.5, y + 10, 1, 6); g.fillText(v + '°', X(v), y + 28); });
      label(g, '🧊 water freezes', X(0), y + 44, 11, '#cfd6ff'); 
      if (p.key !== 'earth') { g.fillStyle = '#36d399'; g.fillRect(X(EARTH.temp.mean) - 1.5, y - 16, 3, 32); label(g, 'Earth avg', X(EARTH.temp.mean), y - 20, 11, '#36d399'); }
      marks.forEach(([nm, v], i) => { const x = X(v), up = i % 2 === 0; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); g.strokeStyle = '#1b1b3a'; g.lineWidth = 2; g.stroke();
        const tx = `${nm}: ${Math.round(v)}°C`; g.font = 'bold 13px Trebuchet MS, sans-serif'; const hw = g.measureText(tx).width / 2 + 6; label(g, tx, clamp(x, hw, f.w - hw), up ? y - 38 - (i > 1 ? 16 : 0) : y + 62, 13, '#fff'); }); });
  };

  // v9: show only the solar day (what a kid on the ground sees). Venus and Mercury get a tiny ⓘ note, because their spin vs the stars (sidereal day) is very different.
  const dayNote = (p, dE) => p.key === 'venus' ? `<div class="s lp-info">ⓘ Solar day ≈ ${Math.round(dE.solarDayEarthDays)} d. One spin measured against the stars (sidereal day) is ≈ ${Math.round(dE.spinEarthDays)} d, backward (retrograde).</div>`
    : p.key === 'mercury' ? `<div class="s lp-info">ⓘ Solar day ≈ ${Math.round(dE.solarDayEarthDays)} d. One spin measured against the stars (sidereal day) is only ≈ ${Math.round(dE.spinEarthDays)} d.</div>` : '';
  R.time = (p, b) => {
    if (isSun(p)) { b.insertAdjacentHTML('beforeend', `<h3>⏰ Spin</h3><div class="lp-cards"><div class="lp-card"><div class="k">🔄 One spin</div><div class="v">${hrs(p.rotHours)}</div><div class="s">NASA's number for 16° from the Sun's equator. Being gas, the Sun spins faster at its middle than near its poles.</div></div></div>
      <p>The Sun is the middle of our solar system: all the planets go around it.</p>`); return; }
    const dE = D.derive(p), retro = p.rotHours < 0;
    if (p.moon) { b.insertAdjacentHTML('beforeend', `<h3>⏰ Day &amp; year</h3><div class="lp-cards"><div class="lp-card"><div class="k">🔄 One spin</div><div class="v">${nice(p.rotDays)} Earth days</div><div class="s">Same way as Earth</div></div>
      <div class="lp-card"><div class="k">🌙 One trip around Pluto</div><div class="v">${nice(p.orbitPlutoDays)} Earth days</div><div class="s">${p.distKm.toLocaleString('en-US')} km from Pluto</div></div>
      <div class="lp-card"><div class="k">🗓️ One trip around the Sun (with Pluto)</div><div class="v">${yrs(p.orbitDays)}</div></div></div>
      <p>Charon spins once in the same time it takes to go around Pluto, and Pluto does the same. So Pluto and Charon always show each other the same face, like two dancers holding hands!</p>`); return; }
    let fact = '';
    if (p.key === 'pluto') fact = `Pluto spins backward and slowly: one spin takes about <b class="y">${nice(dE.spinEarthDays)} Earth days</b>. Charon goes around Pluto in exactly that time, so from one side of Pluto, Charon hangs still in the sky! Pluto was found in 1930 and has not finished one trip around the Sun since. It will in about ${1930 + Math.round(dE.yearEarthYears)}.`;
    if (p.key === 'mercury') fact = `Wow: one Mercury day, sunrise to sunrise, lasts <b class="y">${nice(dE.solarDayEarthDays)} Earth days</b>. That is longer than its year (${Math.round(p.orbitDays)} days), so a day lasts 2 years!`;
    if (p.key === 'venus') fact = `One Venus day, sunrise to sunrise, lasts about <b class="y">${Math.round(dE.solarDayEarthDays)} Earth days</b>. Venus spins backward, so the Sun rises in the west and sets in the east!`;
    if (p.key === 'uranus') fact = `Uranus is tipped over (${p.tilt}°), so it rolls around the Sun on its side. NASA counts its spin as backward.`;
    if (p.key === 'earth') fact = `Sunrise to sunrise is 24 hours: that is what we call one day.`;
    if (p.key === 'mars') fact = `A Mars day is only about 40 minutes longer than ours. Nice!`;
    b.insertAdjacentHTML('beforeend', `<h3>⏰ Day &amp; year ${retro ? '<span class="badge">↺ spins backward</span>' : ''}</h3>
      <div class="lp-cards"><div class="lp-card lp-day"><div class="k">☀️ One day (sunrise to sunrise)</div><div class="v">${hrs(p.dayHours)}</div><div class="s">${retro ? 'Spins backward (retrograde)' : 'Spins the same way as Earth'}</div>${dayNote(p, dE)}</div>
      <div class="lp-card"><div class="k">🗓️ One year (trip around the Sun)</div><div class="v">${yrs(p.orbitDays)}</div><div class="s">${p.orbitDays.toLocaleString('en-US', { maximumFractionDigits: 1 })} Earth days</div></div></div>
      ${fact ? `<p>${fact}</p>` : ''}${p.key === 'pluto' ? `<p class="small">NASA's Pluto sheet lists the axis tilt as ${p.tilt}° (tipped over, so it spins backward); NASA Science says 57°, measured a different way.</p>` : ''}${p.giant ? '<p class="small">Giant planets have no ground to watch, so NASA times their spin by their magnetic field (System III).</p>' : ''}`);
    if (p.key !== 'earth') { b.insertAdjacentHTML('beforeend', `<p class="small">${p.orbitDays > EARTH.orbitDays ? `One ${p.name} year, in Earth years (each dot = 1 Earth year):` : `How much of an Earth year one ${p.name} year takes:`}</p>`); const c = cvs(b, p.orbitDays > 20000 ? 150 : 90);
      Panel.setAnim(() => { const f = fit(c), g = f.g; g.clearRect(0, 0, f.w, f.h); const y = dE.yearEarthYears;
        if (y > 1) { const n = Math.floor(y), cols = Math.max(10, Math.ceil(Math.sqrt(n * f.w / f.h * 1.2))), sp = Math.min((f.w - 20) / cols, 22), r = sp * 0.36; g.fillStyle = '#4aa3ff';
          for (let i = 0; i < n; i++) { g.beginPath(); g.arc(14 + (i % cols) * sp + sp / 2, 12 + Math.floor(i / cols) * sp + sp / 2, r, 0, 7); g.fill(); }
          const fr = y - n; if (fr > 0.05) { const i = n; g.beginPath(); g.moveTo(14 + (i % cols) * sp + sp / 2, 12 + Math.floor(i / cols) * sp + sp / 2); g.arc(14 + (i % cols) * sp + sp / 2, 12 + Math.floor(i / cols) * sp + sp / 2, r, -Math.PI / 2, -Math.PI / 2 + fr * 2 * Math.PI); g.fill(); }
          label(g, `${y.toFixed(y < 10 ? 2 : 1)} Earth years`, f.w - 12, f.h - 10, 15, '#ffd23f', 'right'); }
        else { const cx = 60, cy = f.h / 2, r = f.h * 0.38; g.strokeStyle = '#4aa3ff'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); g.fillStyle = '#4aa3ff'; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + y * 2 * Math.PI); g.fill();
          label(g, `${Math.round(y * 100)}% of an Earth year (${Math.round(p.orbitDays)} days)`, cx + r + 14, cy + 5, 15, '#ffd23f', 'left'); } }); }
  };

  // Pluto and Charon drawn at true sizes AND true distance, swinging around their shared balance point (it is outside Pluto!)
  function pairCanvas(b, sel) { const c = cvs(b, 120), P0 = D.byName('Pluto'), C0 = D.byName('Charon'), bary = C0.distKm * C0.mass / (P0.mass + C0.mass); let a = 0;
    Panel.setAnim(dt => { a += dt * spinRate(P0); const f = fit(c), g = f.g; g.clearRect(0, 0, f.w, f.h); const k = (f.w - 40) / (2 * (C0.distKm - bary + C0.rMean)), cx = f.w / 2, cy = f.h / 2 - 6, sx = Math.cos(a), sy = Math.sin(a) * 0.25;
      g.strokeStyle = 'rgba(255,255,255,.18)'; g.setLineDash([4, 4]); g.beginPath(); g.ellipse(cx, cy, (C0.distKm - bary) * k, (C0.distKm - bary) * k * 0.25, 0, 0, 7); g.stroke(); g.setLineDash([]);
      const px = cx - sx * bary * k, py = cy - sy * bary * k, qx = cx + sx * (C0.distKm - bary) * k, qy = cy + sy * (C0.distKm - bary) * k;
      [[P0, px, py], [C0, qx, qy]].sort((u, v) => u[2] - v[2]).forEach(([q, x, y]) => { T.drawSphere(g, q.key, x, y, q.rMean * k, { dpr: f.dpr, light: Math.PI * 0.85, lz: 0.6 }); label(g, q.name, x, y + q.rMean * k + 16, 13, q.name === sel ? '#ffd23f' : '#fff'); });
      g.fillStyle = '#ff5c8a'; g.beginPath(); g.arc(cx, cy, 3, 0, 7); g.fill(); label(g, 'balance point', cx, f.h - 4, 11, '#ff9fbf'); }); }
  R.why = (p, b) => {
    if (p.moon) { b.insertAdjacentHTML('beforeend', `<h3>🌙 Charon, Pluto's moon</h3><p class="big">Charon is Pluto's biggest moon. It is about <b class="y">half as wide</b> as Pluto (${p.rMean * 2} km vs ${D.byName('Pluto').rMean * 2} km across).</p>
      <p>It is so big that Pluto and Charon both swing around a balance point in the space between them. Here they are at their true sizes and true distance (${p.distKm.toLocaleString('en-US')} km apart):</p>`);
      pairCanvas(b, 'Charon'); b.insertAdjacentHTML('beforeend', `<p>They always show each other the same face: one trip around takes ${nice(p.orbitPlutoDays)} Earth days, exactly one Pluto day.</p><p class="small">Found in ${esc(p.discovered.split(', ').pop())} by ${esc(p.discovered.split(', ')[0])}. Pluto has ${D.byName('Pluto').moons} known moons. The balance point is worked out from NASA's masses.</p>`); return; }
    b.insertAdjacentHTML('beforeend', `<h3>🪐 Why is Pluto a <span class="y">dwarf planet</span>?</h3><p class="big">For 76 years Pluto was called the 9th planet. Then in <b class="y">2006</b>, the world's astronomers (the IAU) wrote a rule for what counts as a planet:</p>
      <ul class="lp-check"><li>✅ It goes around the Sun.</li><li>✅ It is big enough that its own gravity pulls it into a ball.</li><li>❌ It has <b>cleared its path</b>: it is the boss of its neighborhood.</li></ul>
      <p>Pluto shares its neighborhood, the icy <b>Kuiper Belt</b>, with thousands of small icy worlds. Astronomers kept finding more worlds like Pluto out there, and finding <b>Eris</b> in 2005 started the big debate. So Pluto became a <b class="y">dwarf planet</b>: still round, still amazing!</p>
      <p>Pluto's path is special too: stretched and tilted ${Math.round(p.orbit.sheetI)}°. It goes from about 30 to 49 times Earth's distance from the Sun, and from 1979 to 1999 it was closer to the Sun than Neptune!</p>
      <p>Pluto and its big moon Charon, true sizes and true distance:</p>`);
    pairCanvas(b, 'Pluto'); b.insertAdjacentHTML('beforeend', `${Panel.mode() === 'lab' ? '' : `<div class="lp-row"><button class="btn big" id="toCharon">🌙 Meet Charon, Pluto's moon ▶</button></div>`}
      <p class="small">NASA: a dwarf planet is “large enough to pull itself into a nearly round shape but has not been able to clear its orbit of debris.” Found by ${esc(p.discovered.replace(', ', ' on '))}; named by 11-year-old Venetia Burney. New Horizons flew past on 14 July 2015.</p>`);
    const tc = b.querySelector('#toCharon'); if (tc) tc.onclick = () => Panel.open('Charon');
  };

  // ---------- v5: 🌬️ Air, 💍 Rings, ⛰️ Mountains (with ❄️ Ice!), 🌙 Moons ----------
  const GAS_COL = { Hydrogen: '#7fb3ff', Helium: '#ffd23f', Nitrogen: '#8fd694', Oxygen: '#4aa3ff', Argon: '#c38fff', 'Carbon dioxide': '#ff8a5c', Methane: '#56d4c8', 'Carbon monoxide': '#d0d0d0' };
  const pct = v => v >= 10 ? v.toFixed(v % 1 ? 1 : 0).replace(/\.0$/, '') : v >= 1 ? v.toFixed(2).replace(/0$/, '').replace(/\.0$/, '') : String(v);
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const asOf = s => { const [y, m, d] = s.split('-'); return (d ? +d + ' ' : '') + MON[+m - 1] + ' ' + y; };
  const srcLinks = L => (L || []).map(q => `<a href="${esc(q.u)}" target="_blank" rel="noopener">${esc(q.t)}</a>`).join(' · ');
  const iceBlock = (L, title) => !L.length ? '' : `<h3>${title || '❄️ Ice!'}</h3>` + L.map(i => `<div class="lp-ice"><span class="lp-icechip">❄️ Ice!</span> <b>${esc(i.t)}</b><p>${esc(i.s)}</p>${i.src ? `<p class="small">${srcLinks([i.src])}</p>` : ''}</div>`).join('');
  const notesList = L => (L || []).length ? `<ul class="small">${L.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';

  R.air = (p, b) => {
    const A = p.atm, E = EARTH.atm;
    b.insertAdjacentHTML('beforeend', `<h3>🌬️ The air on ${esc(p.name)}</h3><p class="big">${esc(A.kid)}</p>${A.earthKid ? `<p class="big">${esc(A.earthKid)}</p>` : ''}`);
    if (A.gases.length) {
      const sum = A.gases.reduce((t, g) => t + g[1], 0), parts = A.gases.concat(sum < 99.9 ? [['Other', +(100 - sum).toFixed(2)]] : []);
      b.insertAdjacentHTML('beforeend', `<div class="lp-gasbar" role="img" aria-label="What the air is made of">${parts.map(([n, v]) => `<span data-gas="${esc(n)}" style="flex:${v} 0 0;background:${GAS_COL[n] || '#6b76b8'}"></span>`).join('')}</div>
        <div class="lp-chips">${parts.map(([n, v, u], i) => `<button class="lp-chip${i ? '' : ' on'}" data-gas="${esc(n)}"><i style="background:${GAS_COL[n] || '#6b76b8'}"></i>${esc(n)} <b>${pct(v)}%</b></button>`).join('')}</div><p id="gasOut"></p>`);
      const out = b.querySelector('#gasOut'), say = n => { const g = parts.find(q => q[0] === n), v = g[1];
        out.innerHTML = n === 'Other' ? `<b class="y">Other gases</b>: about ${pct(v)}%: ${esc(A.trace || 'small amounts of other gases')}.` :
          `<b class="y">${esc(n)}: ${pct(v)}%</b>${g[2] ? ` (give or take ${esc(g[2].replace('±', ''))}%)` : ''}. ${v >= 1 ? `That is about <b>${Math.round(v)} out of every 100</b> bits of air.` : `Less than 1 out of every 100 bits of air.`}`;
        b.querySelectorAll('[data-gas]').forEach(x => x.classList.toggle('on', x.dataset.gas === n)); };
      b.querySelectorAll('.lp-chip, .lp-gasbar span').forEach(x => x.onclick = () => say(x.dataset.gas)); say(parts[0][0]);
      if (A.trace && sum >= 99.9) b.insertAdjacentHTML('beforeend', `<p class="small">Also a tiny bit of: ${esc(A.trace)}.</p>`);
    } else if (A.chips) b.insertAdjacentHTML('beforeend', `<p>Atoms found floating there:</p><div class="lp-chips">${A.chips.map(n => `<span class="lp-chip">${esc(n)}</span>`).join('')}</div>`);
    const pressV = A.kind === 'giant' ? 'No ground!' : A.kind === 'none' ? 'Zero (almost)' : A.kind === 'exo' ? 'Essentially none' : p.key === 'earth' ? '1 bar — 100%' : p.key === 'venus' ? '92 × Earth\'s air' : p.key === 'mars' ? "Less than 1% of Earth's" : A.pBar >= 1 ? A.pBar + ' bar' : A.pBar >= 0.001 ? (A.pBar * 1000).toFixed(2) + ' millibar' : (A.pBar * 1e6) + ' microbar';
    const pressS = A.kind === 'giant' ? `${esc(A.vsEarth)}. NASA measures at the 1-bar level (as much push as Earth's air). Deeper down, the air keeps getting thicker. (simplification: there is no surface to stand on.)` : p.key === 'venus' ? `${esc(A.vsEarth)} — about 9,200% of Earth's air. (Using Earth's 1.014 bar it is about 91 times; NASA Science says about 93 times.)` : p.key === 'mars' ? `${esc(A.vsEarth)}: about 6.36 millibar, or 0.6% as much push as our air.` : p.key === 'earth' ? `${esc(A.vsEarth)}. This is the measuring stick.` : esc(A.vsEarth);
    const press = `<div class="lp-card"><div class="k">${A.kind === 'giant' || A.kind === 'none' || A.kind === 'exo' ? '🎈 Air pressure' : '🎈 Air pressure at the ground'}</div><div class="v">${pressV}</div><div class="s">${pressS}</div></div>`;
    b.insertAdjacentHTML('beforeend', `<div class="lp-cards">${press}
      ${A.under ? `<div class="lp-card"><div class="k">🤿 Feels like</div><div class="v">~900 m underwater</div><div class="s">Like diving about ${A.under} m deep in the ocean!</div></div>` : ''}
      ${A.pRange ? `<div class="lp-card"><div class="k">🔄 Changes with seasons</div><div class="v">${(A.pRange[0] * 1000).toFixed(1)}–${(A.pRange[1] * 1000).toFixed(1)} mb</div><div class="s">Winter freezes CO₂ onto the poles, so the air gets thinner.</div></div>` : ''}
      ${A.clouds ? `<div class="lp-card"><div class="k">☁️ Clouds</div><div class="v" style="font-size:17px">${esc(A.clouds[0].toUpperCase() + A.clouds.slice(1))}</div></div>` : ''}</div>`);
    if (A.pBar != null && !['giant', 'none'].includes(A.kind)) {
      b.insertAdjacentHTML('beforeend', '<p class="small">How hard the air pushes, compared with Earth (each step is 10 times more):</p>'); const c = cvs(b, 96);
      Panel.setAnim(() => { const f = fit(c), g = f.g; g.clearRect(0, 0, f.w, f.h); const lo = -15, hi = 2.3, x0 = 18, x1 = f.w - 18, X = v => x0 + (x1 - x0) * (Math.log10(v) - lo) / (hi - lo), y = 40;
        g.fillStyle = '#262e63'; g.fillRect(x0, y - 4, x1 - x0, 8);
        [['Venus', 92, '#e0c088'], ['Earth', 1.014, '#4aa3ff'], ['Mars', 0.00636, '#c0643a'], ['Pluto', 13e-6, '#d2b49a'], ['Mercury', 5e-15, '#9a948c']].forEach(([n, v, col], i) => { const x = X(v), me = n === p.name;
          g.fillStyle = col; g.beginPath(); g.arc(x, y, me ? 10 : 6, 0, 7); g.fill(); if (me) { g.strokeStyle = '#ffd23f'; g.lineWidth = 3; g.stroke(); }
          label(g, n, clamp(x, 30, f.w - 30), i % 2 ? y + 34 : y - 16, me ? 15 : 12, me ? '#ffd23f' : '#cfd6ff'); });
        label(g, 'less air ◀', x0, f.h - 6, 11, '#aab3e8', 'left'); label(g, '▶ more air', x1, f.h - 6, 11, '#aab3e8', 'right'); });
    }
    b.insertAdjacentHTML('beforeend', notesList(A.notes) + `<p class="small">📚 ${srcLinks(A.src)}</p>`);
  };

  R.rings = (p, b) => {
    const Rg = p.rings, acrossE = Rg.across / (2 * EARTH.rMean);
    b.insertAdjacentHTML('beforeend', `<h3>💍 ${esc(p.name)}'s rings</h3><p class="big">${esc(Rg.kid)}</p>`); const c = cvs(b, 190);
    b.insertAdjacentHTML('beforeend', `<div class="lp-cards">
      <div class="lp-card"><div class="k">🧱 Made of</div><div class="v">${esc(Rg.made)}${/ice/i.test(Rg.made) ? ' <span class="lp-icechip">❄️</span>' : ''}</div><div class="s">${esc(Rg.madeLong)}</div></div>
      <div class="lp-card"><div class="k">↔️ How wide across</div><div class="v">${nice(Math.round(Rg.across / 1000) * 1000)} km</div><div class="s">About ${Math.round(acrossE)} Earths side by side</div></div>
      <div class="lp-card"><div class="k">📄 How thick</div><div class="v">${p.key === 'saturn' ? '~10 m to 1 km' : p.key === 'jupiter' ? '< ~100 km' : 'Unknown'}</div><div class="s">${esc(Rg.thick)}</div></div></div>
      ${(Rg.uncertain || []).length ? `<p><span class="badge">🤔 Not sure yet</span></p>${notesList(Rg.uncertain)}` : ''}
      ${p.key === 'saturn' ? iceBlock(p.ice) : ''}<p class="small">📚 ${srcLinks(Rg.src)}</p>`);
    let a = 0; Panel.setAnim(dt => { a += dt * spinRate(p); const f = fit(c), g = f.g; g.clearRect(0, 0, f.w, f.h); const out = T.ringOut(p.key), r = Math.min(f.h * 0.4 / (out * 0.5), f.w * 0.45 / out), sq = 0.42, ang = ringAng(p) * 0.6;
      T.drawRings(g, f.w / 2, f.h / 2, r, 0, sq, ang, p.key); T.drawSphere(g, p.key, f.w / 2, f.h / 2, r, { dpr: f.dpr, rot: a, light: Math.PI * 0.85, lz: 0.6, tilt: visTilt(p) * 0.6 }); T.drawRings(g, f.w / 2, f.h / 2, r, 1, sq, ang, p.key);
      const re = r * EARTH.rMean / p.rEq; T.drawSphere(g, 'earth', f.w - 26, f.h - 26, Math.max(re, 2), { dpr: f.dpr, light: Math.PI * 0.85, lz: 0.6 }); label(g, 'Earth (same scale)', f.w - 26 - Math.max(re, 2) - 6, f.h - 22, 12, '#cfd6ff', 'right'); });
  };

  function heightCanvas(b, p, items) {
    const peaks = items.filter(i => i.kind === 'peak'), deeps = items.filter(i => i.kind === 'deep');
    const refs = D.COMPARE.filter(q => !items.some(i => i.name === q.name)), hasDeep = deeps.length > 0;
    const top = Math.max(11000, ...peaks.map(i => i.m)) * 1.12, bot = hasDeep ? Math.max(...deeps.map(i => i.m)) * 1.15 : 0;
    const c = cvs(b, hasDeep ? 260 : 220);
    Panel.setAnim(() => { const f = fit(c), g = f.g; g.clearRect(0, 0, f.w, f.h); const yTop = 26, yBot = f.h - 24, sc = (yBot - yTop) / (top + bot), y0 = yTop + top * sc, Y = m => y0 - m * sc, L = [];
      g.fillStyle = 'rgba(120,90,60,.25)'; g.fillRect(0, y0, f.w, f.h - y0); g.strokeStyle = '#8c6f5a'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, y0); g.lineTo(f.w, y0); g.stroke();
      const colRefs = refs.filter(q => q.icon !== '✈️'), cols = colRefs.length + peaks.length + deeps.length, cw = f.w / cols; let i = 0;
      colRefs.concat(refs.filter(q => q.icon === '✈️')).forEach(q => { const cx = q.icon === '✈️' ? f.w * 0.5 : cw * (i++ + 0.5), y = Y(q.m);
        if (q.icon === '✈️') { g.setLineDash([6, 5]); g.strokeStyle = 'rgba(207,214,255,.55)'; g.beginPath(); g.moveTo(8, y); g.lineTo(f.w - 8, y); g.stroke(); g.setLineDash([]); L.push(['✈️ Jets fly here (~11 km)', cx, y - 6, 12, '#cfd6ff']); }
        else if (q.icon === '🏙️') { const w = Math.max(4, cw * 0.06); g.fillStyle = '#cfd6ff'; g.beginPath(); g.moveTo(cx - w, y0); g.lineTo(cx - w * 0.4, Math.max(y, y0 - 2) - 0); g.lineTo(cx + w * 0.4, Math.max(y, y0 - 2)); g.lineTo(cx + w, y0); g.fill(); g.fillRect(cx - 0.75, Math.min(y, y0 - 3) - 2, 1.5, 4); L.push(['🏙️ Burj Khalifa 828 m', cx, Math.min(y, y0 - 4) - 8, 12, '#cfd6ff']); }
        else { g.fillStyle = '#9aa3c7'; g.beginPath(); g.moveTo(cx - cw * 0.42, y0); g.lineTo(cx, y); g.lineTo(cx + cw * 0.42, y0); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(cx - cw * 0.08, y + (y0 - y) * 0.2); g.lineTo(cx, y); g.lineTo(cx + cw * 0.08, y + (y0 - y) * 0.2); g.fill(); L.push(['🏔️ Everest 8.8 km', cx, y - 6, 12, '#cfd6ff']); } });
      peaks.forEach(q => { const cx = cw * (i++ + 0.5), y = Y(q.m); g.fillStyle = p.key === 'pluto' ? '#dfe9f5' : '#ff9f43'; g.beginPath(); g.moveTo(cx - cw * 0.45, y0); g.lineTo(cx, y); g.lineTo(cx + cw * 0.45, y0); g.fill();
        L.push([`${q.name} ${(q.m / 1000).toFixed(1)} km`, clamp(cx, 70, f.w - 70), y - 6, 13, '#ffd23f']); });
      deeps.forEach(q => { const cx = cw * (i++ + 0.5), y = y0 + q.m * sc; g.fillStyle = '#070b2c'; g.beginPath(); g.moveTo(cx - cw * 0.45, y0); g.lineTo(cx - cw * 0.1, y); g.lineTo(cx + cw * 0.1, y); g.lineTo(cx + cw * 0.45, y0); g.fill(); g.strokeStyle = '#ffd23f'; g.lineWidth = 2; g.stroke();
        L.push([`${q.name.split(' (')[0]} ${(q.m / 1000).toFixed(1)} km deep`, clamp(cx, 80, f.w - 80), Math.min(f.h - 6, y + 16), 13, '#ffd23f']); });
      const boxes = []; L.sort((u, v) => u[0].startsWith('✈️') - v[0].startsWith('✈️')).forEach(([t, x, y, size, col]) => { g.font = `bold ${size}px Trebuchet MS, sans-serif`; const w = g.measureText(t).width; x = clamp(x, w / 2 + 4, f.w - w / 2 - 4);
        const hit = yy => boxes.some(b => x - w / 2 < b[2] && x + w / 2 > b[0] && yy - size < b[3] && yy + 3 > b[1]);
        for (let k = 0; k < 6 && hit(y); k++) y += (y < y0 ? -1 : 1) * (size + 3); boxes.push([x - w / 2 - 3, y - size, x + w / 2 + 3, y + 3]); label(g, t, x, clamp(y, size + 2, f.h - 4), size, col); });
    });
  }
  const compareText = q => q.kind === 'wide' ? `${q.km.toLocaleString('en-US')} km across` : q.m >= 8849 * 1.3 ? `about ${(Math.round(q.m / 8849 * 2) / 2).toString()} Everests` : q.m >= 8849 * 0.75 ? (q.kind === 'deep' ? `about as deep as Everest is tall` : q.m > 8849 ? `taller than Everest` : `almost as tall as Everest`) : `about ${Math.round(q.m / 828)} Burj Khalifas`;
  R.topo = (p, b) => {
    const T0 = p.topo;
    b.insertAdjacentHTML('beforeend', `<h3>⛰️ Mountains & valleys</h3>`);
    if (T0.none) { b.insertAdjacentHTML('beforeend', `<p class="big">${esc(T0.text)}</p><p><span class="lp-tag">Gas giant: no solid surface</span></p>`); }
    else { heightCanvas(b, p, T0.items);
      b.insertAdjacentHTML('beforeend', `<p class="small">Drawn to the same scale as 🏙️ Burj Khalifa (828 m), 🏔️ Everest (8,849 m) and ✈️ a jet cruising (about 11 km). ${T0.items.some(q => q.kind === 'deep') ? 'Holes go down below the ground line.' : ''}</p>
        <div class="lp-cards">${T0.items.map(q => `<div class="lp-card"><div class="k">${q.kind === 'deep' ? '🕳️' : q.kind === 'wide' ? '💥' : '⛰️'} ${esc(q.name)}</div><div class="v">${q.kind === 'wide' ? nice(q.km) + ' km wide' : (q.m / 1000).toFixed(1) + ' km' + (q.kind === 'deep' ? ' deep' : ' tall')}</div><div class="s">${esc(compareText(q))}. ${esc(q.text)}</div></div>`).join('')}</div>`); }
    b.insertAdjacentHTML('beforeend', iceBlock(p.ice) + notesList(T0.notes) + (T0.src ? `<p class="small">📚 ${srcLinks(T0.src)}</p>` : ''));
  };

  R.moons = (p, b) => {
    const M = p.moonInfo, n = M.n;
    b.insertAdjacentHTML('beforeend', `<h3>🌙 Moons</h3><p class="big">${n === 0 ? (p.moon ? esc(M.note) : `${esc(p.name)} has <b class="y">no moons</b>.`) : `${esc(p.name)} has <b class="y">${n}</b> moon${n === 1 ? '' : 's'}!`}</p>
      <div class="lp-cards"><div class="lp-card"><div class="k">🌙 Moons we know</div><div class="v">${n}</div><div class="s">NASA count, as of ${asOf(M.asOf)}</div></div></div>
      ${!p.moon && M.note && !(n === 0 && /^.{0,20}has no moons\.?$/.test(M.note)) ? `<p>${n > 5 ? '🔭 ' : ''}${esc(M.note)}</p>` : ''}`);
    const S = Panel.mode() === 'lab' ? storiesFor(p.name) : [];
    if (S.length) { // Planet Lab only: tap a moon to read its story (one open at a time), inside the panel so the scene stays clear
      b.insertAdjacentHTML('beforeend', `<h3>📖 ${S.length > 1 ? 'Moon stories' : 'Moon story'}</h3><p class="small">${S.length > 1 ? 'Tap a moon to read about its air, and whether anything could live there.' : 'Its air, and whether anything could live there.'}</p>
        <div class="lp-stories">${S.map((c, i) => `<div class="lp-story${i ? '' : ' open'}" data-moon="${esc(c.name)}"><button class="lp-story-h" aria-expanded="${i ? 'false' : 'true'}"><span class="nm">🌙 ${esc(c.name)}</span>${c.icy ? `<span class="lp-icechip">❄️ Ice!${c.note ? ' ' + esc(c.note) : ''}</span>` : `<span class="tagline">${c.name === 'Io' ? '🌋 Volcanoes, not ice' : ''}</span>`}<span class="chev" aria-hidden="true">▾</span></button>
          <div class="lp-story-b"${i ? ' hidden' : ''}><p>${esc(c.text)}</p><p class="small">Source: ${srcLinks(c.src)}</p></div></div>`).join('')}</div>`);
      const items = [...b.querySelectorAll('.lp-story')];
      items.forEach(it => it.querySelector('.lp-story-h').onclick = () => { const was = it.classList.contains('open');
        items.forEach(o => { const on = o === it && !was; o.classList.toggle('open', on); o.querySelector('.lp-story-b').hidden = !on; o.querySelector('.lp-story-h').setAttribute('aria-expanded', on); });
        if (!was) Panel.cue('story:' + it.dataset.moon); // B2: narrate the story just opened
        if (!was) { const top = it.offsetTop - 6, bot = it.offsetTop + it.offsetHeight - b.clientHeight + 6; if (bot > b.scrollTop) b.scrollTop = Math.min(top, bot); else if (top < b.scrollTop) b.scrollTop = top; } });
    } else if (M.famous.length) b.insertAdjacentHTML('beforeend', `<h3>⭐ Famous moons</h3><div class="lp-cards">${M.famous.map(q => `<div class="lp-card lp-moon"><div class="v">${esc(q.name)}</div>${q.icy ? `<span class="lp-icechip">❄️ Ice!${q.note ? ' ' + esc(q.note) : ''}</span>` : `<div class="s">${q.name === 'Io' ? '🌋 Volcanoes, not ice' : q.name === 'The Moon' ? 'Rocky, with ice hiding in dark polar craters' : 'Rocky'}</div>`}</div>`).join('')}</div>`);
    b.insertAdjacentHTML('beforeend', `${M.alt ? `<p class="small">🤔 ${esc(M.alt)} NASA Science's newer count is shown.</p>` : ''}<p class="small">📚 ${srcLinks([M.src])}</p>`);
  };

  R.photos = (p, b) => {
    const L = PH[p.key] || [];
    b.insertAdjacentHTML('beforeend', `<h3>📷 Real photos of ${p.name}</h3><p>Taken by spacecraft, telescopes and astronauts. Tap one to see it big, swipe for more, pinch to zoom.</p><div class="lp-row"><button class="btn big" id="gOpen">📷 Open the photos</button></div><div class="lp-thumbs"></div>`);
    const th = b.querySelector('.lp-thumbs');
    L.forEach((e, i) => { const x = document.createElement('button'); x.setAttribute('aria-label', e.caption); x.innerHTML = `<img loading="lazy" decoding="async" src="${esc(e.src)}" alt="">`; x.onclick = () => Gallery.open(L, i); th.appendChild(x); });
    b.querySelector('#gOpen').onclick = () => Gallery.open(L, 0);
    b.insertAdjacentHTML('beforeend', `<p class="small">Photos from the NASA Image and Video Library. Credits and licences are in 📚 Sources and on each photo.</p>`);
  };

  // ---------- v7: 🧑‍🚀 On the surface (Lab only): what a crewed mission would find. Data + quotes: planet-data.js SURF ----------
  const LIGHT_KMS = 299792.458;
  const delay = km6 => { const m = km6 * 1e6 / LIGHT_KMS / 60; if (m < 59.5) return (m < 9.95 ? m.toFixed(1) : Math.round(m)) + ' min'; const t = Math.round(m), h = Math.floor(t / 60), mm = t % 60; return h + ' h' + (mm ? ' ' + mm + ' min' : ''); };
  function surfTemp(p) { const t = p.temp || {};
    if (isSun(p)) return [`About ${nice(t.effK - 273.15)} °C`, `at the glowing surface (${nice(D.toF(t.effK - 273.15))} °F). Hot enough to melt any spacecraft that stays.`];
    return { mercury: [`${Math.round(t.day)} to ${Math.round(t.night)} °C`, `${deg(t.day)} in the day, ${deg(t.night)} at night.`],
      venus: [`About ${Math.round(t.mean)} °C`, `${deg(t.mean)}, day and night: hot enough to melt lead.`],
      earth: [`About ${Math.round(t.mean)} °C`, `Average ${deg(t.mean)}. Just right for us.`],
      mars: [`${Math.round(t.low)} to ${Math.round(t.high)} °C`, `At noon on the equator: ${deg(t.eqNoonFeet)} at your feet but ${deg(t.eqNoonHead)} at your head! Coldest: ${deg(t.low)}.`],
      pluto: [`${Math.round(t.sheetLow)} to ${Math.round(t.sheetHigh)} °C`, `${deg(t.sheetLow)} to ${deg(t.sheetHigh)}. Cold enough to freeze air into ice.`] }[p.key]
      || [`About ${Math.round(t.bar1)} °C`, `${deg(t.bar1)} at the cloud tops${t.min != null ? `; the air gets as cold as ${deg(t.min)}` : ''}. Deeper down it gets hotter and hotter.`]; }
  R.surf = (p, b) => {
    const S = D.SURF[p.key], j = D.jump(p.g), je = D.jump(EARTH.g), k = gOf(p), ratio = j.height / je.height, pretend = !S.solid;
    const walk = p.key === 'earth' ? ['Normal for us', `A jump goes ${ftOf(je.height)} ft and lasts ${je.hang.toFixed(2)} s. Every other world is compared with this.`]
      : k < 0.87 ? [`Bouncy! ${k.toFixed(2)} × Earth`, `With the ${BASE_JUMP}, you go ${ftOf(j.height)} ft, ${ratio.toFixed(1)} × higher, and stay up ${j.hang.toFixed(2)} s. Steps feel light and floaty.`]
      : k > 1.15 ? [`Heavy! ${k.toFixed(2)} × Earth`, `Everything (you, your suit, your tools) feels ${k.toFixed(1)} × heavier. With the ${BASE_JUMP}, you go only ${ftOf(j.height)} ft and stay up ${j.hang.toFixed(2)} s.`]
      : [`Almost like Earth: ${k.toFixed(2)} × Earth`, `With the ${BASE_JUMP}, you go ${ftOf(j.height)} ft and stay up ${j.hang.toFixed(2)} s, close to Earth's ${ftOf(je.height)} ft.`];
    const tp = surfTemp(p), mini = Panel.voice && Panel.voice.has(p.name, Panel.mode()); // v9: only bodies with narration (Mars) get the mini jump
    const day = isSun(p) ? ['🔄 One spin', hrs(p.rotHours), 'The Sun has no day or night. It just spins.'] : ['🌗 One day', hrs(p.dayHours), 'Sunrise to sunrise.'];
    const talk = p.key === 'earth' ? ['No waiting', 'Mission Control is right here!'] : isSun(p) ? [`${delay(S.au)}`, 'for light or a radio signal from the Sun to reach Earth (worked out).']
      : [`${delay(S.dist[0])} to ${delay(S.dist[1])}`, `for a radio message to reach Earth, one way. A question and its answer: ${delay(2 * S.dist[0])} to ${delay(2 * S.dist[1])}.`];
    b.insertAdjacentHTML('beforeend', `<h3>🧑‍🚀 On the surface of ${p.key === 'sun' ? 'the Sun' : esc(p.name)}${S.baseline ? ' <span class="badge">🌍 what we’re used to</span>' : ''}</h3><p class="big">${esc(S.kid)}</p>
      <div class="lp-cards lp-surfcards">
        <div class="lp-card" data-c="walk"><div class="k">🦘 Walking${pretend ? ' <span class="lp-tag">Pretend floor</span>' : ''}</div><div class="v">${esc(walk[0])}</div><div class="s">${esc(walk[1])}</div></div>
        <div class="lp-card" data-c="temp"><div class="k">🌡️ Temperature</div><div class="v">${esc(tp[0])}</div><div class="s">${esc(tp[1])}</div></div>
        <div class="lp-card" data-c="day"><div class="k">${day[0]}</div><div class="v">${esc(day[1])}</div><div class="s">${esc(day[2])}</div></div>
        <div class="lp-card" data-c="talk"><div class="k">📡 Talk to Earth</div><div class="v">${esc(talk[0])}</div><div class="s">${esc(talk[1])}</div></div>
      </div>
      ${S.items.map(i => `<div class="lp-surf" data-i="${i.k}"><b>${i.icon} ${esc(i.title)}</b><p>${esc(i.text)}</p><p class="small">📚 ${srcLinks(i.src)}</p></div>`).join('')}
      ${(p.ice || []).length ? `<div class="lp-chips lp-surfice">${p.ice.map(i => `<span class="lp-icechip">❄️ ${esc(i.t)}</span>`).join(' ')}</div>` : ''}
      ${mini ? `<div class="lp-minijump"><canvas aria-label="An astronaut jumping on ${esc(p.name)} next to a see-through 1 ft Earth jump"></canvas><button class="btn" id="mjGo">🦘 Jump!</button></div>` : ''}
      <h3>🔎 Good to know</h3>${notesList(S.notes.concat([
        `Walking numbers: the same jump as the 🦘 Jump tab, the ${BASE_JUMP} (take-off speed ≈ ${D.TAKEOFF.toFixed(2)} m/s everywhere).`,
        p.key === 'earth' ? 'Earth is the baseline: every other planet is compared with it.' : isSun(p) ? 'Light time: worked out from the Earth–Sun distance (149.6 million km, NASA fact sheet) at the speed of light.' : `Talk delay: worked out from NASA's closest and farthest distance from Earth (${S.dist[0].toLocaleString('en-US')} to ${S.dist[1].toLocaleString('en-US')} million km) at the speed of light. Real radio links add a little more time.`]))}
      <p class="small">📚 Checked on ${D.FETCHED_V7}. A test checks every quote and number against the saved NASA pages.</p>`);
    if (mini) miniJump(p, b, j, je);
  };
  // v9: small "Jump!" moment on the surface tab: the astronaut on this world next to a see-through Earth ghost doing the 1 ft jump, same push, real time
  function miniJump(p, b, j, je) { const box = b.querySelector('.lp-minijump'), c = box.querySelector('canvas'); let t0 = -1e9;
    const go = () => { t0 = performance.now(); }; Panel.acts.minijump = go; box.querySelector('#mjGo').onclick = () => { go(); Panel.cue('jumpbtn'); };
    Panel.setAnim((dt, now) => { const f = fit(c), g = f.g, t = (now - t0) / 1000; g.clearRect(0, 0, f.w, f.h);
      const ground = f.h - 16, hMax = Math.max(j.height, je.height), sc = (ground - 22) / (1.75 + hMax), yOf = jj => t >= 0 && t < jj.hang ? jj.v * t - 0.5 * (2 * jj.v / jj.hang) * t * t : 0;
      g.fillStyle = '#b5533a'; g.fillRect(0, ground, f.w, f.h - ground);
      const fig = (cx, jj, ghost, txt) => { const y = yOf(jj), s = 1.75 * sc, feet = ground - y * sc, peak = ground - (1.75 + jj.height) * sc;
        g.setLineDash([4, 4]); g.strokeStyle = ghost ? 'rgba(255,255,255,.45)' : '#ffd23f'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx - 30, peak); g.lineTo(cx + 30, peak); g.stroke(); g.setLineDash([]);
        label(g, txt, cx + 34, peak + 4, 12, ghost ? '#cfd6ff' : '#ffd23f', 'left');
        g.globalAlpha = ghost ? 0.4 : 1; g.fillStyle = ghost ? '#9fb4ff' : '#f2f4ff'; g.strokeStyle = ghost ? '#9fb4ff' : '#f2f4ff'; g.lineCap = 'round'; g.lineWidth = Math.max(3, s * 0.12);
        const air = y > 0.001; g.beginPath(); g.moveTo(cx - s * 0.08, feet - s * 0.45); g.lineTo(cx - s * 0.1, feet - (air ? s * 0.06 : 0)); g.moveTo(cx + s * 0.08, feet - s * 0.45); g.lineTo(cx + s * 0.1, feet - (air ? s * 0.06 : 0));
        g.moveTo(cx - s * 0.14, feet - s * 0.72); g.lineTo(cx - s * 0.24, feet - s * (air ? 0.9 : 0.5)); g.moveTo(cx + s * 0.14, feet - s * 0.72); g.lineTo(cx + s * 0.24, feet - s * (air ? 0.9 : 0.5)); g.stroke();
        g.beginPath(); g.roundRect ? g.roundRect(cx - s * 0.16, feet - s * 0.8, s * 0.32, s * 0.38, 6) : g.rect(cx - s * 0.16, feet - s * 0.8, s * 0.32, s * 0.38); g.fill();
        g.beginPath(); g.arc(cx, feet - s * 0.9, s * 0.12, 0, 7); g.fill(); if (!ghost) { g.fillStyle = '#ffb347'; g.beginPath(); g.arc(cx + s * 0.03, feet - s * 0.9, s * 0.07, 0, 7); g.fill(); }
        g.globalAlpha = 1; };
      fig(f.w * 0.3, je, true, `🌍 1 ft`); fig(f.w * 0.62, j, false, `${p.name} ${ftOf(j.height)} ft`); }); }

  R.src = (p, b) => {
    const L = PH[p.key] || [], S = D.SOURCES;
    b.insertAdjacentHTML('beforeend', `<h3>📚 Where the numbers come from</h3><ul class="lp-src">
      <li><a href="${p.src.fact}" target="_blank" rel="noopener">NASA NSSDCA ${p.name} fact sheet</a></li>
      <li><a href="${p.src.sci}" target="_blank" rel="noopener">NASA Science: ${p.name} facts</a></li>
      ${p.src.iau ? `<li><a href="${p.src.iau}" target="_blank" rel="noopener">NASA Science: Eris, and the 2006 IAU decision</a></li>` : ''}
      ${isSmall(p) ? `<li><a href="${D.MOON.src.fact}" target="_blank" rel="noopener">NASA NSSDCA Moon fact sheet</a> (for the Moon size picture)</li>` : ''}
      ${isSun(p) ? '' : `<li><a href="${S.summary.url}" target="_blank" rel="noopener">${esc(S.summary.title)}</a></li>`}
      <li>Checked on ${D.FETCHED}. A test re-reads these NASA pages and compares every number.</li>
      <li>Worked out with physics: jump height h = v²/2g and air time t = 2v/g (v ≈ ${D.TAKEOFF.toFixed(2)} m/s, the push of a 1 ft jump on Earth); “fit inside” = volume ÷ volume.</li>
      <li>${esc(S.texture.title)} <a href="${S.texture.url}" target="_blank" rel="noopener">Blue Marble</a></li></ul>
      ${p.atm ? (() => { const seen = new Set(), L = [].concat(p.atm.src, p.rings ? p.rings.src : [], p.topo.src || [], p.ice.map(i => i.src), [p.moonInfo.src]).filter(q => q && !seen.has(q.u) && seen.add(q.u));
        return `<h3>🌬️💍⛰️🌙 Air, rings, mountains, ice and moons</h3><ul class="lp-src">${L.map(q => `<li><a href="${esc(q.u)}" target="_blank" rel="noopener">${esc(q.t)}</a></li>`).join('')}<li>Checked on ${D.FETCHED_V5}.</li></ul>`; })() : ''}
      ${D.SURF[p.key] && Panel.mode() === 'lab' ? (() => { const seen = new Set(), L = D.SURF[p.key].items.flatMap(i => i.src).filter(q => !seen.has(q.u) && seen.add(q.u));
        return `<h3>🧑‍🚀 On the surface</h3><ul class="lp-src">${L.map(q => `<li><a href="${esc(q.u)}" target="_blank" rel="noopener">${esc(q.t)}</a></li>`).join('')}<li>Checked on ${D.FETCHED_V7}.</li></ul>`; })() : ''}
      ${p.temp && p.temp.seasons ? (() => { const seen = new Set(), L = (p.temp.seasons.src || []).map(k => D.V19_SOURCES[k]).concat(p.atm && p.atm.earthKid ? (p.atm.src || []) : []).filter(q => q && !seen.has(q.u) && seen.add(q.u));
        return `<h3>🌬️🌡️ Air vs Earth, and summer &amp; winter (v19)</h3><ul class="lp-src">${L.map(q => `<li><a href="${esc(q.u)}" target="_blank" rel="noopener">${esc(q.t)}</a></li>`).join('')}<li>Checked on ${D.FETCHED_V19}.</li></ul>`; })() : ''}
      ${(p.disagree || []).length ? `<h3>🤔 Where NASA pages disagree</h3><ul class="lp-src">${p.disagree.map(s => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}
      ${L.length ? `<h3>📷 Photo credits</h3><ul class="lp-src">${L.map(e => `<li><b>${esc(e.title)}</b> (${esc(e.mission)}, ${esc(e.year)}). Credit: ${esc(e.credit)}. ${esc(e.license)} <a href="${esc(e.page)}" target="_blank" rel="noopener">NASA library page</a>${e.photojournal ? ` · <a href="${esc(e.photojournal)}" target="_blank" rel="noopener">Photojournal</a>` : ''}</li>`).join('')}</ul>
      <p class="small"><a href="${S.usage.url}" target="_blank" rel="noopener">NASA media usage guidelines</a> · <a href="https://esahubble.org/copyright/" target="_blank" rel="noopener">ESA/Hubble licence (CC BY 4.0)</a></p>` : ''}`);
  };

  // ---------------- the Lab scene ----------------
  const Lab = { tapped: new Set(), onReveal(p) { if (p.key !== 'earth') mark(C.gravity, 'Gravity decides how high you jump'); } };
  window.SpaceLab = { Panel, Gallery, Speak, LAB_ORDER, ORDER, spinRate, visTilt, label, fadeHint, tapPlanet: null };
  function tapCount(name, mode) { // light the matching Marble chips (existing IDs only)
    if (name === 'Pluto' || name === 'Charon') return; // a dwarf planet and a moon: not part of "all 8 planets"
    if (name === 'Sun') { mark(mode === 'spacetime' ? C.gravity : C.sunstar, mode === 'spacetime' ? 'The Sun pulls hardest' : 'The Sun is a star'); return; }
    Lab.tapped.add(name); const n = Lab.tapped.size; if (n >= 3) mark(C.family, "You met the Sun's family"); if (n >= 8) mark(C.eight, 'You found all 8 planets'); }
  window.SpaceLab.tapCount = tapCount;

  SCENES.lab = () => {
    hint('Tap a planet or the Sun to explore it! 🔬'); T.warm(KEYS);
    const sys = P.init(P.makeSolarSystem(1)), bs = sys.bodies; let dps = 20, paused = false, last = performance.now(), sel = null; const rot = {};
    const view = { cx: 0, cy: 0, R: 0, init: false };
    // Pluto: not in the N-body sim (its mass is too small to matter); it follows its real tilted, stretched Kepler orbit (NSSDCA J2000 elements), starting at perihelion like the planets
    const PLU = D.byName('Pluto'), REACH = 49.5; // squeeze now reaches Pluto's farthest point (49.3 AU)
    const pluPath = Array.from({ length: 241 }, (_, i) => D.keplerPos(PLU.orbit, i / 240 * PLU.orbitDays, PLU.orbitDays));
    slider('⏩ Speed', 1, 400, 1, 20, v => { dps = v; return v + ' days/s'; });
    const pb = btn('⏸ Pause', () => { paused = !paused; pb.textContent = paused ? '▶️ Play' : '⏸ Pause'; });
    btn('🚌 Planet tour', () => { Panel.setSection('weigh'); openP('Mercury'); toast('Tour: use ▶ to visit the next planet'); }, 'big');
    scaleInfo(['Distances are squeezed (√ scale) so faraway worlds fit on the screen.', 'The Sun and planets are drawn much bigger than real.', 'Spinning is slowed down so you can see it.', 'Pluto\'s tilted path: solid = above the planets, dashed = below.', 'Faint rings (Jupiter, Uranus, Neptune) drawn brighter.']);
    const openP = n => { sel = n; Panel.open(n, { mode: 'lab', onClose: () => { sel = null; }, onOpen: nm => { sel = nm; tapCount(nm, 'lab'); } }); };
    const S = { hits: [], draw() {
      const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now;
      if (!paused) { const adv = dps * dt, n = Math.ceil(adv / 0.25); for (let i = 0; i < n; i++) P.verletStep(sys, adv / n); }
      starfield(0.5);
      // where the solar system goes: the part of the stage the panel does not cover
      let ax = 0, ay = 0, aw = W, ah = H; if (Panel.isOpen()) { const land = Panel.el.classList.contains('land'); if (land) aw = W - Panel.el.offsetWidth - 16; else ah = H - Panel.el.offsetHeight - 16; }
      const tcx = ax + aw / 2, tcy = ay + ah / 2 + 10, tR = Math.max(60, Math.min(aw, ah) / 2 - 30);
      if (!view.init) { Object.assign(view, { cx: tcx, cy: tcy, R: tR, init: true }); } const k = Math.min(1, dt * 6); view.cx += (tcx - view.cx) * k; view.cy += (tcy - view.cy) * k; view.R += (tR - view.R) * k;
      const sc = clamp(view.R / 300, 0.55, 1.4), rSun = 20 * sc, inner = rSun + 12 * sc;
      const map = (x, y) => { const r = Math.hypot(x, y); if (!r) return [view.cx, view.cy]; const a = Math.atan2(y, x), s = inner + (view.R - inner) * Math.sqrt(r / REACH); return [view.cx + s * Math.cos(a), view.cy + s * Math.sin(a)]; };
      bs.slice(1).forEach(b => { const pl = P.PLANETS.find(q => q.name === b.name); ctx.beginPath(); for (let i = 0; i <= 90; i++) { const th = i / 90 * 2 * Math.PI, rr = b.a * (1 - b.e * b.e) / (1 + b.e * Math.cos(th)), w = pl.w * P.DEG; const [x, y] = map(rr * Math.cos(th + w), rr * Math.sin(th + w)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.strokeStyle = b.name === sel ? 'rgba(255,210,63,.6)' : 'rgba(150,170,255,.22)'; ctx.lineWidth = b.name === sel ? 2 : 1.2; ctx.stroke(); });
      const pSel = sel === 'Pluto'; // Pluto's path seen from above: solid where it is above the planets' plane, dashed below
      for (let i = 0; i < pluPath.length - 1; i++) { const a = pluPath[i], c = pluPath[i + 1], [x0, y0] = map(a[0], a[1]), [x1, y1] = map(c[0], c[1]); ctx.setLineDash(a[2] + c[2] >= 0 ? [] : [4, 5]); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
        ctx.strokeStyle = pSel ? 'rgba(255,210,63,.6)' : a[2] + c[2] >= 0 ? 'rgba(225,170,255,.42)' : 'rgba(225,170,255,.3)'; ctx.lineWidth = pSel ? 2 : 1.2; ctx.stroke(); } ctx.setLineDash([]);
      this.hits = []; const labs = []; const [sx, sy] = map(0, 0);
      bs.forEach((b, i) => { const p = D.byName(b.name); rot[b.name] = (rot[b.name] || 0) + (paused ? 0 : dt * spinRate(p));
        const [x, y] = i === 0 ? [sx, sy] : map(b.x - bs[0].x, b.y - bs[0].y);
        const r = i === 0 ? rSun : clamp(5.2 * sc * Math.pow(p.rMean / 6371, 0.45), 3.5, 22);
        if (i === 0) { const gl = ctx.createRadialGradient(x, y, r * 0.8, x, y, r * 2.6); gl.addColorStop(0, 'rgba(255,190,60,.5)'); gl.addColorStop(1, 'rgba(255,150,40,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y, r * 2.6, 0, 7); ctx.fill(); }
        const light = i === 0 ? null : Math.atan2(sy - y, sx - x);
        if (p.key === 'saturn') T.drawRings(ctx, x, y, r, 0, 0.38, -0.45); else ringsBack(ctx, p, x, y, r, 0.38);
        T.drawSphere(ctx, p.key, x, y, r, { dpr: Math.min(DPR, 2), rot: rot[b.name], light, lz: 0.15, tilt: visTilt(p) });
        if (p.key === 'saturn') T.drawRings(ctx, x, y, r, 1, 0.38, -0.45); else ringsFront(ctx, p, x, y, r, 0.38);
        if (b.name === sel) { ctx.beginPath(); ctx.arc(x, y, r + 7 + Math.sin(now / 200) * 2, 0, 7); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; ctx.stroke(); }
        if (i > 0 || sc > 0.7) labs.push({ s: b.name, x, y, r, size: sc < 0.8 ? 13 : 15, col: b.name === sel ? '#ffd23f' : '#fff', sel: b.name === sel });
        this.hits.push({ name: b.name, x, y, r: Math.max(22, r + 10) }); });
      { const q = D.keplerPos(PLU.orbit, sys.t, PLU.orbitDays), [x, y] = map(q[0], q[1]), r = clamp(5.2 * sc * Math.pow(PLU.rMean / 6371, 0.45), 3.5, 22);
        rot.Pluto = (rot.Pluto || 0) + (paused ? 0 : dt * spinRate(PLU)); const light = Math.atan2(sy - y, sx - x);
        T.drawSphere(ctx, 'pluto', x, y, r, { dpr: Math.min(DPR, 2), rot: rot.Pluto, light, lz: 0.15 });
        // v6: no Charon on the Lab map (no other planet shows its moons here); Charon lives in Pluto's panel and in Spacetime
        if (pSel) { ctx.beginPath(); ctx.arc(x, y, r + 11 + Math.sin(now / 200) * 2, 0, 7); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; ctx.stroke(); }
        labs.push({ s: 'Pluto (dwarf planet)', x, y, r: r + 4, size: sc < 0.8 ? 13 : 15, col: pSel ? '#ffd23f' : '#e9d3ff', sel: pSel });
        this.hits.push({ name: 'Pluto', x, y, r: Math.max(22, r + 10) }); }
      window.__labHits = this.hits;
      window.__labLabels = placeLabels(ctx, labs, this.hits, domBoxes(['tag', 'hint'])); fadeHint(window.__labLabels);
      label(ctx, 'Pluto\'s tilted path, seen from above: solid = above the planets, dashed = below', 12, H - 36, 12, '#d9b8ff', 'left');
      label(ctx, `Day ${Math.floor(sys.t).toLocaleString('en-US')} · ${(sys.t / 365.256).toFixed(1)} Earth years`, 12, H - 14, 15, '#cfd6ff', 'left');
    }, down(p) { let best = null, bd = 1e9; this.hits.forEach(h => { const d = Math.hypot(p.x - h.x, p.y - h.y); if (d < h.r && d < bd) { bd = d; best = h; } }); if (best) openP(best.name); },
    leave() { Panel.close(true); document.getElementById('hint').style.opacity = ''; } };
    return S;
  };
})();
