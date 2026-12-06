/* Module 10 tab "💧 Goldilocks Lab" (SCENES.water): toolbar, the room strip (drag: distance / size / air), readout + water badge,
   corner gauge, the notes panel, Spacetime-style camera gestures, 2D fallback (?no3d) and the window.__gw test hook. */
(function () {
  'use strict';
  const V = window.GWV, GW = V.GW, L = () => window.SpaceLab, T = () => window.Tex, { ROOMS, ORDER, clamp } = V;
  let threeP = null; const loadThree = () => threeP || (threeP = import('./vendor/three.module.min.js'));
  function webgl() { if (/[?&]no3d\b/.test(location.search)) return false; try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; } }
  const KEY = 'spaceExplorer.water.room';
  const SECS = [['now', '💡 Now'], ['map', '💧 Water map'], ['shore', '🏖️ Shoreline'], ['worlds', '🪐 Worlds'], ['src', '📚 Sources']];
  const SCALE = {
    star: ['Distances are squeezed so the Goldilocks zone always sits in the middle: equal steps on the strip are equal multiplications of distance (like 1, 2, 4, 8).', 'The star and planet are drawn hundreds of times bigger than real.', 'Grey balls (Sun only) show where the real Venus, Earth and Mars are.', 'The zone edges are from Kopparapu et al. 2014; temperatures use a toy greenhouse (see 📚).'],
    size: ['The balls are to scale with each other (true widths).', 'The super-Earth is an example size (1.6 × Earth), not a real planet.', 'Mass comes from a rocky-planet formula (Zeng et al. 2016), not from a measurement, unless the Worlds tab says “measured”.'],
    air: ['The planet and its air are not to scale: real air is a thin skin, about 1% of Earth’s radius.', 'Molecules are drawn huge and slow. Lighter ones move faster, in the right order.', 'The air amount is a “what if” knob.'],
    shield: ['A cartoon: the Sun is much farther away and much bigger; the bubble and particles are not to scale.', 'Real escape rates are in the strip (MAVEN measurement, Gunell 2018 model).'],
    icy: ['Cut-away drawing: the ice shell and ocean are drawn much thicker than real so you can see them.', 'Jupiter and Saturn are drawn much closer and smaller than real.', 'The surface patterns are drawings, not real maps.'] };
  const TAGS = { star: 'Distances squeezed · sizes not to scale', size: 'Widths to scale', air: 'Air & molecules not to scale', shield: 'Cartoon: not to scale', icy: 'Layers drawn thicker' };

  SCENES.water = () => {
    const wrap = document.getElementById('stageWrap'), hintEl = document.getElementById('hint'), tagEl = document.getElementById('tag');
    document.body.classList.add('mk-on', 'gw-on');
    const fresh = !window.SE_RETURN, q = new URLSearchParams(fresh ? location.search : ''); /* v12: back from another module = default room, Earth, ☀️ G */ let room = q.get('room'); if (!ROOMS[room] && fresh) { try { room = localStorage.getItem(KEY); } catch (e) {} } if (!ROOMS[room]) room = 'star';
    const wk = GW.WORLDS[q.get('world')] ? q.get('world') : 'earth';
    const st = { room, w: V.world(wk), field: !!GW.WORLDS[wk].field, icy: 'europa', grown: false, dragging: false, dead: false, orbitA: 2.6 };
    const cam = { ...ROOMS[room].home }, goal = { ...ROOMS[room].home };
    let last = performance.now(), R3 = null, err = null, ready = false, panelOpen = q.get('notes') !== '0', panelSec = 'now', ev = GW.evaluate(st.w);
    const el = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; (parent || wrap).appendChild(e); return e; };
    const evaluate = () => { ev = GW.evaluate(st.w); return ev; };

    // ---- toolbar ----
    const roomBtns = ORDER.map(k => { const b = btn(ROOMS[k].b, () => setRoom(k), 'mk-cyc gw-room'); b.dataset.r = k; b.setAttribute('aria-label', ROOMS[k].name); return b; });
    const starBtns = ['G', 'K', 'M'].map(k => { const b = btn({ G: '☀️ G', K: '🟠 K', M: '🔴 M' }[k], () => setStar(k), 'gw-star'); b.dataset.k = k; b.setAttribute('aria-label', GW.STARS[k].n); return b; });
    const fieldB = btn('🧲 Field ON', () => setField(!st.field), 'gw-field');
    const icyBtns = ['europa', 'enceladus'].map(k => { const b = btn(k === 'europa' ? '🟤 Europa' : '⚪ Enceladus', () => setIcy(k), 'gw-icy'); b.dataset.k = k; return b; });
    const storyB = btn('📖 Moon story', () => openStory(), 'gw-story');
    const worldsB = btn('🪐 Worlds', () => { panelOpen = true; panelSec = 'worlds'; panel.show(); }, 'gw-worlds'); worldsB.setAttribute('aria-label', 'Pick a world: Earth, Mars, Venus, Moon, TRAPPIST-1e, Proxima b, Kepler-452b');
    const grownB = btn('🔢 Grown-up', () => setGrown(!st.grown), 'gw-grown'); grownB.setAttribute('aria-label', 'Grown-up numbers');
    btn('↺ Reset view', () => Object.assign(goal, ROOMS[st.room].home), 'mk-reset');
    const notesB = btn('📖 Notes', () => { panelOpen = !panelOpen; panel.show(); }, 'mk-notes');
    const press = (b, on) => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); };
    function syncBar() { roomBtns.forEach(b => press(b, b.dataset.r === st.room)); const sk = window.GWScene ? window.GWScene.starKind(st.w.star) : 'G';
      starBtns.forEach(b => { b.hidden = st.room !== 'star'; press(b, b.dataset.k === sk); }); fieldB.hidden = st.room !== 'shield'; fieldB.textContent = st.field ? '🧲 Field ON' : '🧲 Field OFF'; press(fieldB, st.field);
      icyBtns.forEach(b => { b.hidden = st.room !== 'icy'; press(b, b.dataset.k === st.icy); }); storyB.hidden = st.room !== 'icy'; storyB.textContent = `📖 ${GW.ICY[st.icy].n} story`; press(grownB, st.grown); }
    function changed() { evaluate(); panel.render(); zoneCue(); kindCue(); }
    // v12: narration key: grown-up keys ('…:g') when 🔢 Grown-up is on and such narration exists
    function vkey() { const k = st.room === 'icy' ? 'water:icy:' + st.icy : 'water:' + st.room; return st.grown && window.VOICE_DATA && window.VOICE_DATA[k + ':g'] ? k + ':g' : k; }
    // v12: Size room: say when the size slider crosses into rocky / gap / puffy
    let kindK = ev.kind; function kindCue() { const k = ev.kind; if (k === kindK) return; kindK = k; const Vo = panel.voice(); if (!Vo || !Vo.isOn() || st.room !== 'size') return; panel.render(true); Vo.emit('kind-' + k); }
    // narration: when the water badge flips in the Star room (drag the planet or the strip, or a star button), say which zone it is; waits until the badge has stayed put for a moment while dragging
    let zoneK = ev.badge.k, zoneT = 0;
    function zoneCue() { const k = ev.badge.k; if (k === zoneK) return; zoneK = k; clearTimeout(zoneT); const Vo = panel.voice(); if (!Vo || !Vo.isOn() || (st.room !== 'star' && st.room !== 'air')) return; /* v12: the Air room says its zone too */
      zoneT = setTimeout(() => { if (ev.badge.k !== k || !Vo.isOn()) return; panel.render(true); Vo.emit('zone-' + k); }, st.dragging ? 450 : 0); }
    function setRoom(k) { if (!ROOMS[k]) return; const vWas = panel.voice() && panel.voice().isOn(); st.room = k; try { localStorage.setItem(KEY, k); } catch (e) {} L().Speak.stop(); Object.assign(goal, ROOMS[k].home); Object.assign(cam, ROOMS[k].home);
      const old = ctr.querySelector('.scale-wrap'); if (old) old.remove(); scaleInfo(SCALE[k]); tag(TAGS[k]); syncBar();
      hint(!R3 && (err || !webgl()) ? 'Flat drawing (no 3D here) · drag the strip' : k === 'star' ? 'Drag the planet or the strip · drag to turn · pinch to zoom' : k === 'shield' || k === 'icy' ? 'Drag to turn · pinch to zoom · tap a label' : 'Drag the strip · drag to turn · pinch to zoom');
      panelSec = 'now'; evaluate(); zoneK = ev.badge.k; kindK = ev.kind; panel.render(true); const Vo = panel.voice(); if (vWas && Vo && !Vo.isOn() && Vo.has(vkey(), 'lab')) Vo.start(); }
    function setStar(k) { const s = GW.STARS[k], m0 = V.dMid(st.w); V.customise(st.w, 'd'); st.w.star = { teff: s.teff, L: s.L, col: s.col, n: s.n }; st.w.d = st.w.d * V.dMid(st.w) / m0; syncBar(); evaluate(); zoneK = ev.badge.k; const Vo = panel.voice(); if (Vo && Vo.isOn()) { panel.render(true); Vo.emit('star-' + k); } else panel.render(); }
    function setD(d) { const mid = V.dMid(st.w), [a, b] = V.dRange(mid), nd = clamp(d, a, b); if (Math.abs(nd - st.w.d) < 1e-9) return; V.customise(st.w, 'd'); st.w.d = nd; changed(); }
    function setR(r) { r = clamp(r, V.R_RANGE[0], V.R_RANGE[1]); if (Math.abs(r - st.w.R) < 1e-9) return; V.customise(st.w, 'R'); st.w.R = r; st.w.M = GW.massFromR(r); st.w.how.M = 'c'; changed(); }
    function setF(f) { f = clamp(f, V.F_RANGE[0] / 10, V.F_RANGE[1]); if (Math.abs(Math.log10(f) - Math.log10(st.w.frac)) < 1e-6) return; V.customise(st.w, 'frac'); st.w.frac = f; changed(); }
    function setField(on) { st.field = on; syncBar(); panel.render(true); const Vo = panel.voice(); if (Vo && Vo.isOn()) Vo.emit(on ? 'field-on' : 'field-off'); }
    function setIcy(k) { const Vo = panel.voice(), vWas = Vo && Vo.isOn(); st.icy = k; syncBar(); panel.render(true); if (vWas && !Vo.isOn() && Vo.has(vkey(), 'lab')) Vo.start(); }
    function setGrown(on) { const Vo = panel.voice(), vWas = Vo && Vo.isOn(); st.grown = on; V.grown = on; document.body.classList.toggle('gw-g', on); syncBar(); readKey = ''; panel.render(true); if (vWas && !Vo.isOn() && Vo.has(vkey(), 'lab')) Vo.start(); } // v12: switches between kid and grown-up narration
    function preset(k) { if (!GW.WORLDS[k]) return; st.w = V.world(k); st.field = !!GW.WORLDS[k].field; syncBar(); evaluate(); zoneK = ev.badge.k; kindK = ev.kind; panel.render(true); toast(`${st.w.e} ${st.w.n} loaded`); const Vo = panel.voice(); if (Vo && Vo.isOn()) Vo.emit('world'); }
    function openStory() { const m = GW.ICY[st.icy], name = m.n; go('lab'); setTimeout(() => { const P = L().Panel; P.setSection('moons'); P.open(m.parent, { mode: 'lab' });
      setTimeout(() => { const h = document.querySelector(`.lp-story[data-moon="${name}"] .lp-story-h`); if (h) { if (!h.parentElement.classList.contains('open')) h.click(); h.scrollIntoView({ block: 'nearest' }); } }, 250); }, 150); }

    // ---- overlays ----
    const canvas = document.createElement('canvas'); canvas.id = 'mkCanvas'; canvas.setAttribute('aria-label', 'Moving 3D picture: drag to turn, pinch to zoom'); wrap.insertBefore(canvas, wrap.children[1]);
    const labBox = el('div', 'mk-labels'); labBox.setAttribute('aria-hidden', 'true');
    const readEl = el('div', 'mk-read gw-read'); readEl.setAttribute('aria-live', 'polite');
    const inset = el('canvas', 'mk-inset'); inset.setAttribute('aria-hidden', 'true');
    const strip = el('div', 'mk-strip gw-strip'), stripC = el('canvas', '', strip); strip.tabIndex = 0;

    // ---- notes panel ----
    const panel = (() => { const p = el('div', 'lp mk-panel gw-panel'); p.setAttribute('role', 'region'); p.setAttribute('aria-label', 'Notes');
      p.innerHTML = '<div class="lp-head"><div class="lp-title"><h2></h2><p></p></div><button class="lp-x" data-a="close" aria-label="Close notes">✕</button></div><div class="lp-tabs"></div><div class="lp-body"></div>';
      const h2 = p.querySelector('h2'), sub = p.querySelector('.lp-title p'), tabs = p.querySelector('.lp-tabs'), body = p.querySelector('.lp-body');
      p.querySelector('[data-a=close]').onclick = () => { panelOpen = false; show(); };
      p.addEventListener('pointerdown', e => e.stopPropagation());
      SECS.forEach(([k, nm]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.s = k; b.textContent = nm; b.onclick = () => { panelSec = k; render(true); body.scrollTop = 0; }; tabs.appendChild(b); });
      const say = L().Speak.button(() => L().Speak.textOf(p.querySelector('.lp-title')) + ' ' + L().Speak.textOf(body)); say.id = 'gwSay';
      tabs.appendChild(L().Speak.controls ? L().Speak.controls(say, { pause: () => (Voice && Voice.isOn() ? Voice.pauseToggle() : L().Speak.pauseToggle()), restart: () => (Voice && Voice.isOn() ? Voice.restart() : L().Speak.restart()) }) : say); // v10: ⏸/▶ and ⏮ drive the narration when it is on
      let Voice = null; // narration (voice.js): keyed 'water:<room>' or 'water:icy:<moon>', tab = notes section
      const setVBtn = s => { s = s === true ? 'play' : s === false ? 'idle' : s; const on = s !== 'idle'; say.textContent = on ? '⏹ Stop' : '🔊 Read to me'; say.classList.toggle('on', on); say.setAttribute('aria-pressed', on ? 'true' : 'false'); say.setAttribute('aria-label', on ? 'Stop reading' : 'Read this out loud'); say._ctl && say._ctl(s); };
      const vNow = document.createElement('div'); vNow.className = 'lp-now'; vNow.hidden = true; p.insertBefore(vNow, body);
      Voice = window.SpaceVoice ? SpaceVoice.create({ now: vNow, body: () => body, planet: vkey, tab: () => panelSec, mode: () => 'lab', guessed: () => false, act: () => {}, setBtn: setVBtn, say: L().Speak.sayLine }) : null;
      if (Voice && window.VOICE_DATA) say.hidden = false;
      say.onclick = e => { e.stopPropagation(); const k = vkey(); if (Voice && Voice.has(k, 'lab')) { L().Speak.stop(); setVBtn(false); Voice.toggle(); } else { if (Voice) Voice.off(); L().Speak.toggle(say, () => L().Speak.textOf(p.querySelector('.lp-title')) + ' ' + L().Speak.textOf(body)); } };
      body.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) preset(b.dataset.p); });
      let shownKey = '', lastR = 0, pend = false;
      const stateKey = () => [st.room, panelSec, st.grown, st.icy, st.field, JSON.stringify(st.w)].join('|');
      function render(force) { const key = stateKey(); if (!force && key === shownKey) return; if (!force && (L().Speak.speaking() || (Voice && Voice.current()) || performance.now() - lastR < 250)) { pend = true; return; } if (force) L().Speak.stop();
        pend = false; shownKey = key; lastR = performance.now(); const R = ROOMS[st.room]; h2.innerHTML = '📖 ' + V.esc(R.name); sub.textContent = `💧 Goldilocks Lab · could water stay liquid here? · ${st.room === 'icy' ? GW.ICY[st.icy].n : st.w.n}`;
        [...tabs.querySelectorAll('button[data-s]')].forEach(b => press(b, b.dataset.s === panelSec)); const top = body.scrollTop; body.innerHTML = window.GWNotes.html(st.room, panelSec, Object.assign(st.w, { icy: st.icy }), ev); body.scrollTop = force ? 0 : top; charts(); if (Voice) Voice.onRender(); }
      function charts() { body.querySelectorAll('canvas[data-chart]').forEach(c => { const w = Math.max(240, Math.round(c.clientWidth || body.clientWidth - 24)), h = Math.round(w * 0.66), d = Math.min(2, window.devicePixelRatio || 1); c.width = w * d; c.height = h * d; c.style.height = h + 'px'; const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
        if (c.dataset.chart === 'phase') window.GWNotes.phase(g, w, h, pts(true), false); else window.GWNotes.shore(g, w, h, { v: ev.vesc, I: ev.sRel }); }); }
      function show() { p.hidden = !panelOpen; press(notesB, panelOpen); if (!panelOpen) { L().Speak.stop(); if (Voice) Voice.off(); } else render(true); }
      function refresh() { if (p.hidden) return; if (pend || stateKey() !== shownKey) render(); }
      function mode() { const r = wrap.getBoundingClientRect(), land = r.width > r.height * 1.05 && r.width > 760; p.classList.toggle('land', land); p.classList.toggle('port', !land); return land; }
      return { el: p, render, show, refresh, mode, open: () => !p.hidden, sec: () => panelSec, voice: () => Voice };
    })();
    function pts(all) { const me = { n: '★ ' + st.w.n, T: ev.T, P: ev.P, me: true }; if (!all) return [me]; return ['earth', 'mars', 'venus'].filter(k => st.w.custom || st.w.base !== k).map(k => { const e = GW.evaluate(GW.WORLDS[k]); return { n: GW.WORLDS[k].n, T: e.T, P: e.P }; }).concat([me]); }

    // ---- layout ----
    let free = { right: 0, bottom: 0, strip: 92, w: 0, h: 0 };
    function layout() { const r = wrap.getBoundingClientRect(), land = panel.mode(), open = panel.open(), pw = open && land ? panel.el.offsetWidth + 16 : 0, ph = open && !land ? panel.el.offsetHeight + 16 : 0;
      const sh = 92; free = { right: pw, bottom: ph, strip: sh, w: r.width, h: r.height };
      Object.assign(strip.style, { right: (8 + pw) + 'px', bottom: (8 + ph) + 'px', height: sh + 'px' });
      const noInset = st.room === 'shield' || st.room === 'icy'; inset.style.display = noInset ? 'none' : '';
      const isz = Math.round(clamp(Math.min(r.width - pw, r.height - ph) * 0.2, 118, land ? 172 : 150)); if (inset._s !== isz) { inset._s = isz; inset.style.width = inset.style.height = isz + 'px'; }
      inset.style.right = (8 + pw) + 'px'; readEl.style.maxWidth = Math.max(170, r.width - pw - (noInset ? 0 : isz) - 40) + 'px';
      Object.assign(tagEl.style, { right: (10 + pw) + 'px', bottom: (8 + ph + sh + 8) + 'px' });
      Object.assign(hintEl.style, { top: 'auto', bottom: (8 + ph + sh + 10) + 'px', right: (pw + 26 + (tagEl.offsetWidth || 0)) + 'px' });
      const cw = Math.round(strip.clientWidth), chh = Math.round(strip.clientHeight), d = Math.min(2, window.devicePixelRatio || 1);
      if (stripC.width !== cw * d || stripC.height !== chh * d) { stripC.width = cw * d; stripC.height = chh * d; stripC.style.width = cw + 'px'; stripC.style.height = chh + 'px'; } }

    // ---- readout + water badge (top left) ----
    let readKey = '';
    function readout() { const w = st.w, e = ev, b = e.badge, C = V.C; let k = b.k, why = b.why, line2, g2 = '';
      if (st.room === 'star') { line2 = `${w.e} <b>${V.esc(w.n)}</b> · ${w.d < 0.1 ? w.d.toFixed(3) : w.d.toFixed(2)} AU from ${V.esc(w.star.n.replace(/ \(.*\)/, ''))} · sunlight <b>${V.sig(e.sRel, 2)}×</b> Earth’s · about <b>${C(e.T)} °C</b>`; g2 = `T<sub>eq</sub> ${e.T0.toFixed(0)} K (albedo ${w.A}) + toy greenhouse ${e.dT.toFixed(0)} K = ${e.T.toFixed(0)} K · zone ${e.hz.rg.toPrecision(3)}–${e.hz.mg.toPrecision(3)} AU`; }
      else if (st.room === 'size') { line2 = `${w.e} <b>${V.esc(w.n)}</b> · <b>${w.R.toFixed(2)}×</b> Earth’s width · gravity <b>${(e.g / GW.GE).toFixed(2)}×</b> · 🦘 jump <b>${GW.fmtFt(e.jump.ft)}</b>${e.kind === 'puffy' ? '<br>🎈 <b>Probably a puffy mini-Neptune</b>, not rocky' : e.kind === 'gap' ? '<br>🤔 Rocky or puffy? In the “gap”' : ''}`; g2 = `M ${e.M.toPrecision(3)} M⊕ (${V.HOW[w.how.M]}) · g ${e.g.toFixed(2)} m/s² · v<sub>esc</sub> ${e.vesc.toFixed(2)} km/s · jump ${e.jump.h.toFixed(2)} m, ${e.jump.t.toFixed(2)} s`; }
      else if (st.room === 'air') { const kept = e.gases.filter(g => g.keep).map(g => g.f); const dot = g => `<span class="gw-dot" style="background:${g.col}"></span>${g.f}`, lost = e.gases.filter(g => !g.keep); line2 = `${w.e} <b>${V.esc(w.n)}</b> · air (what if): <b>${V.sig(w.frac, 2)}</b> of its mass · pressure <b>${GW.fmtP(e.P)}</b><br>stay: <b>${kept.length ? e.gases.filter(g => g.keep).map(dot).join(' ') : 'nothing'}</b>${lost.length ? ` · fly away ↗ <b>${lost.map(dot).join(' ')}</b>` : ''}`; g2 = `P = M<sub>air</sub>g/4πR² · v<sub>esc</sub> ${e.vesc.toFixed(1)} km/s vs 6 v<sub>rms</sub> at ${w.tx} K · boils at ${e.tboil.toFixed(0)} K`; }
      else if (st.room === 'shield') { line2 = `${w.e} <b>${V.esc(w.n)}</b> · magnetic field <b>${st.field ? 'ON 🧲' : 'OFF'}</b>${w.field == null && !w.custom ? ' (real one unknown)' : ''}<br>${st.field ? 'Most of the solar wind goes around' : 'The solar wind hits the air directly'}`; g2 = 'Measured: Mars loses ~0.1 kg/s to the solar wind (MAVEN); a field is not a perfect shield (Gunell 2018)'; }
      else { const m = GW.ICY[st.icy]; k = 'ice'; why = 'Frozen on top, but a liquid ocean hides underneath, kept warm by ' + m.parent + '’s squeezing.'; line2 = `🧊 <b>${m.n}</b>, moon of ${m.parent} · ice on top, <b>💧 ocean below</b>`; g2 = `Radius ${V.fmt(m.R, 1)} km · shell ${m.shell.join('–')} km${m.ocean ? ' · ocean ' + m.ocean.join('–') + ' km' : ''}`; }
      const badge = st.room === 'icy' ? `<span class="gw-badge gw-b-ice">❄️ ICE</span><span class="gw-plus">+</span><span class="gw-badge gw-b-liquid">💧 LIQUID below</span>` : `<span class="gw-badge gw-b-${k}">${V.BADGE[k]}</span>`;
      const html = `<div class="mk-mod">💧 Goldilocks Lab · could water stay liquid here?</div><div class="gw-brow">${badge}</div><div class="gw-why">${V.esc(why)}</div><div>${line2}</div>${st.grown ? `<div class="gw-gl">🔢 ${g2}</div>` : ''}`;
      if (html !== readKey) { readKey = html; readEl.innerHTML = html; } }

    // ---- corner gauge ----
    function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
    let jumpT = 0;
    function insetDraw(dt) { if (inset.style.display === 'none') return; const s = inset._s || 140, d = Math.min(2, window.devicePixelRatio || 1); if (inset.width !== s * d) { inset.width = inset.height = s * d; }
      const g = inset.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, s, s); g.fillStyle = 'rgba(14,20,64,.86)'; g.strokeStyle = '#2b357a'; g.lineWidth = 2; rr(g, 1, 1, s - 2, s - 2, 14); g.fill(); g.stroke();
      const f = (z, col, al) => { g.font = `bold ${z}px Trebuchet MS, sans-serif`; g.fillStyle = col || '#fff'; g.textAlign = al || 'center'; };
      if (st.room === 'size') { jumpT += dt; const lanes = [['Earth', 1, 0.5], [st.w.n, ev.jump.ft, ev.jump.t]], top = 30, bot = s - 30, maxFt = Math.max(1.2, ev.jump.ft * 1.1), Y = ft => bot - (bot - top) * Math.min(1, ft / maxFt);
        f(11, '#fff'); g.fillText('🦘 Jump height', s / 2, 16); lanes.forEach(([n, ft, t], i) => { const x = s * (i ? 0.7 : 0.3), per = Math.max(t, 0.25) * 1.6, ph = (jumpT % per) / Math.max(t, 0.25), u = ph <= 1 ? 4 * ph * (1 - ph) : 0;
          g.strokeStyle = '#4d5aa8'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 20, bot); g.lineTo(x + 20, bot); g.stroke(); g.setLineDash([3, 3]); g.strokeStyle = i ? '#ffd23f' : '#7fd3ff'; g.beginPath(); g.moveTo(x - 16, Y(ft)); g.lineTo(x + 16, Y(ft)); g.stroke(); g.setLineDash([]);
          g.fillStyle = i ? '#ffd23f' : '#7fd3ff'; g.beginPath(); g.arc(x, Y(ft * u) - 6, 6, 0, 7); g.fill(); f(12, i ? '#ffd23f' : '#7fd3ff'); g.fillText(GW.fmtFt(ft), x, bot + 14); f(9, '#cfd6ff'); g.fillText(n.length > 12 ? n.slice(0, 11) + '…' : n, x, bot + 25); }); }
      else { window.GWNotes.phase(g, s, s, pts(false), true); } }

    // ---- room strip: a drag ruler (distance / size / air), or a comparison (shields, icy moons) ----
    const ax = () => { const mid = V.dMid(st.w); return st.room === 'star' ? { lo: Math.log10(V.dRange(mid)[0]), hi: Math.log10(V.dRange(mid)[1]), v: Math.log10(st.w.d), log: true }
      : st.room === 'size' ? { lo: V.R_RANGE[0], hi: V.R_RANGE[1], v: st.w.R } : st.room === 'air' ? { lo: Math.log10(V.F_RANGE[0]), hi: Math.log10(V.F_RANGE[1]), v: Math.log10(Math.max(st.w.frac, 1e-13)), log: true } : null; };
    const PADX = 18;
    function stripDraw() { const d = Math.min(2, window.devicePixelRatio || 1), w = stripC.width / d, h = stripC.height / d, g = stripC.getContext('2d'); if (!w || !h) return; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
      const f = (z, col, al) => { g.font = `bold ${z}px Trebuchet MS, sans-serif`; g.fillStyle = col; g.textAlign = al || 'center'; }, A = ax(), y0 = 30, y1 = h - 26;
      if (A) { strip.setAttribute('role', 'slider'); strip.style.cursor = 'ew-resize'; const X = v => PADX + (w - 2 * PADX) * (v - A.lo) / (A.hi - A.lo), zone = (a, b, col) => { g.fillStyle = col; g.fillRect(X(a), y0, Math.max(0, X(b) - X(a)), y1 - y0); };
        g.fillStyle = '#0b1140'; g.fillRect(PADX, y0, w - 2 * PADX, y1 - y0);
        if (st.room === 'star') { const hz = ev.hz, l = Math.log10; zone(A.lo, l(hz.rg), 'rgba(255,122,60,.35)'); zone(l(hz.rg), l(hz.mg), 'rgba(62,224,122,.45)'); zone(l(hz.mg), A.hi, 'rgba(127,191,255,.25)'); zone(l(hz.rv), l(hz.rg), 'rgba(62,224,122,.15)'); zone(l(hz.mg), l(hz.em), 'rgba(62,224,122,.15)');
          f(11, '#ffd0b0'); g.fillText('🔥 too hot', (X(A.lo) + X(l(hz.rg))) / 2, y0 + 14); f(11, '#c8ffd8'); g.fillText('💧 just right', (X(l(hz.rg)) + X(l(hz.mg))) / 2, y0 + 14); f(11, '#cfe6ff'); g.fillText('🧊 too cold', (X(l(hz.mg)) + X(A.hi)) / 2, y0 + 14);
          f(10, '#9aa3d8'); const span = A.hi - A.lo; for (let e = Math.floor(A.lo); e <= A.hi; e++) [1, 2, 5].forEach(m => { const v = l(m) + e; if (v < A.lo || v > A.hi) return; g.fillRect(X(v) - 0.5, y1, 1, 4); g.fillText(String(+(m * Math.pow(10, e)).toPrecision(2)) + (e === 0 && m === 1 ? ' AU' : ''), X(v), h - 13); });
          if (window.GWScene && window.GWScene.starKind(st.w.star) === 'G' && Math.abs(st.w.star.L - 1) < 0.05) [['Venus', 0.723], ['Earth', 1], ['Mars', 1.524]].forEach(([n, dd]) => { const x = X(l(dd)); g.fillStyle = '#fff'; g.fillRect(x - 1, y1 - 8, 2, 8); f(10, '#fff'); g.fillText(n, x, y1 - 11); }); }
        else if (st.room === 'size') { zone(A.lo, 1.5, 'rgba(201,162,126,.35)'); zone(1.5, 2, 'rgba(255,210,63,.22)'); zone(2, A.hi, 'rgba(127,200,255,.3)'); f(11, '#ffe0c0'); g.fillText('🪨 rocky', X(0.9), y0 + 14); f(11, '#ffe58a'); g.fillText('🤔 gap', X(1.75), y0 + 14); f(11, '#cfe6ff'); g.fillText('🎈 puffy', X(2.25), y0 + 14);
          [['Moon', 0.273], ['Mars', 0.532], ['Earth', 1], ['Kepler-452b', 1.63]].forEach(([n, r]) => { const x = X(r); g.fillStyle = '#fff'; g.fillRect(x - 1, y1 - 8, 2, 8); f(10, '#fff'); g.fillText(n, x, y1 - 11); }); f(10, '#9aa3d8'); [0.5, 1, 1.5, 2, 2.5].forEach(v => { g.fillRect(X(v) - 0.5, y1, 1, 4); g.fillText(v + '×', X(v), h - 13); }); }
        else { f(10, '#9aa3d8'); for (let e = -12; e <= -3; e += 3) { g.fillRect(X(e) - 0.5, y1, 1, 4); g.fillText(V.pow10(e), X(e), h - 13); }
          [['Mars', 'mars'], ['Earth', 'earth'], ['Venus', 'venus']].forEach(([n, k]) => { const x = X(Math.log10(GW.WORLDS[k].frac)); g.fillStyle = '#fff'; g.fillRect(x - 1, y1 - 8, 2, 8); f(10, '#fff'); g.fillText(n, x, y1 - 11); });
          f(11, '#cfe6ff', 'left'); g.fillText('less air ←', PADX + 6, y0 + 14); f(11, '#cfe6ff', 'right'); g.fillText('→ more air (what if)', w - PADX - 6, y0 + 14); }
        const xm = X(clamp(A.v, A.lo, A.hi)); g.fillStyle = '#ffd23f'; g.fillRect(xm - 2, y0 - 4, 4, y1 - y0 + 8); g.beginPath(); g.arc(xm, y0 + (y1 - y0) / 2, 11, 0, 7); g.fill(); g.strokeStyle = '#111'; g.lineWidth = 2; g.stroke();
        f(12, '#111'); g.fillText('⇔', xm, y0 + (y1 - y0) / 2 + 4);
        f(12, '#fff', 'left'); g.fillText({ star: 'Distance from the star (squeezed: ×2 steps)', size: 'Size: how many Earths wide', air: 'Air amount: fraction of the planet’s mass (what if)' }[st.room], PADX, 18);
        f(12, '#ffd23f', 'right'); g.fillText(st.room === 'star' ? `${st.w.d.toPrecision(3)} AU` : st.room === 'size' ? `${st.w.R.toFixed(2)} × Earth` : `${V.sig(st.w.frac, 2)} → ${GW.fmtP(ev.P)}`, w - PADX, 18);
        strip.setAttribute('aria-label', { star: 'Distance from the star', size: 'Planet size in Earth widths', air: 'Amount of air (what if)' }[st.room]); strip.setAttribute('aria-valuemin', A.lo); strip.setAttribute('aria-valuemax', A.hi); strip.setAttribute('aria-valuenow', A.v.toFixed(3));
        strip.setAttribute('aria-valuetext', st.room === 'star' ? `${st.w.d.toPrecision(3)} AU` : st.room === 'size' ? `${st.w.R.toFixed(2)} times Earth` : GW.fmtP(ev.P)); }
      else if (st.room === 'shield') { strip.setAttribute('role', 'img'); strip.style.cursor = 'default'; strip.setAttribute('aria-label', 'Air leaking to space: Venus 0.5, Earth 1.4, Mars 0.7 to 2.1 kilograms per second (model)');
        f(12, '#fff', 'left'); g.fillText('Air leaking to space today, kg every second (Gunell 2018 model)', PADX, 18); const bars = [['Venus (no field)', 0.5, 0.5, '#ffe08a'], ['Earth (field)', 1.4, 1.4, '#7fd3ff'], ['Mars (no field)', 0.7, 2.1, '#ff9f6a']], X = v => 150 + (w - 190) * v / 2.4;
        bars.forEach(([n, a, b, c], i) => { const y = 23 + i * 16; f(11, '#dfe4ff', 'right'); g.fillText(n, 142, y + 11); g.fillStyle = c; g.fillRect(X(0), y + 2, X(a) - X(0), 12); if (b > a) { g.globalAlpha = 0.4; g.fillRect(X(a), y + 2, X(b) - X(a), 12); g.globalAlpha = 1; } f(11, c, 'left'); g.fillText(b > a ? `${a}–${b}` : String(a), X(b) + 6, y + 12); });
        f(10, '#9aa3d8', 'left'); g.fillText('MAVEN measured Mars losing ~0.1 kg/s to the solar wind alone. Scientists still argue how much fields help.', PADX, h - 6); }
      else { strip.setAttribute('role', 'img'); strip.style.cursor = 'default'; const m = GW.ICY[st.icy], enc = m.n === 'Enceladus', tot = enc ? 60 : 200, X = km => PADX + (w - 2 * PADX) * km / tot;
        strip.setAttribute('aria-label', enc ? 'Enceladus: ice 1 to 5 km thick at the south pole, then a global ocean' : 'Europa: ice 15 to 25 km thick, then an ocean 60 to 150 km deep, then rock');
        f(12, '#fff', 'left'); g.fillText(`${m.n}: going down from the surface (to scale, ${tot} km)`, PADX, 18);
        const sh = m.shell, oc = m.ocean || [sh[1] + 10, sh[1] + 40]; g.fillStyle = '#dff0ff'; g.fillRect(X(0), y0, X(sh[1]) - X(0), y1 - y0); g.fillStyle = '#2a7fe0'; g.fillRect(X(sh[1]), y0, X(sh[1] + oc[1]) - X(sh[1]), y1 - y0); g.fillStyle = '#8a6a4a'; g.fillRect(X(sh[1] + oc[1]), y0, w - PADX - X(sh[1] + oc[1]), y1 - y0);
        const hatch = (a, b) => { g.save(); g.beginPath(); g.rect(X(a), y0, X(b) - X(a), y1 - y0); g.clip(); g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 2; for (let x = X(a) - 40; x < X(b) + 40; x += 9) { g.beginPath(); g.moveTo(x, y1); g.lineTo(x + 30, y0); g.stroke(); } g.restore(); };
        hatch(sh[0], sh[1]); if (m.ocean) hatch(sh[1] + oc[0], sh[1] + oc[1]);
        f(11, '#123'); g.fillText('❄️', (X(0) + X(sh[1])) / 2, y0 + 20); f(12, '#fff'); g.fillText(enc ? '💧 global ocean (depth: still being measured)' : '💧 salty ocean', (X(sh[1]) + X(sh[1] + oc[0])) / 2 + 20, y0 + 20); f(12, '#fff'); g.fillText('🪨 rock', (X(sh[1] + oc[1]) + w - PADX) / 2, y0 + 20);
        f(10, '#9aa3d8', 'left'); g.fillText(`ice ${sh[0]}–${sh[1]} km${enc ? ' (south pole)' : ''}${m.ocean ? ` · ocean ${oc[0]}–${oc[1]} km` : ''} · stripes = not sure yet`, PADX, h - 6); } }
    { let sd = null; const P_ = e => { const r = strip.getBoundingClientRect(); return { x: e.clientX - r.left, w: r.width }; };
      const put = p => { const A = ax(); if (!A) return; const v = A.lo + (A.hi - A.lo) * clamp((p.x - PADX) / (p.w - 2 * PADX), 0, 1); if (st.room === 'star') setD(Math.pow(10, v)); else if (st.room === 'size') setR(Math.round(v * 100) / 100); else setF(Math.pow(10, v)); };
      strip.addEventListener('pointerdown', e => { e.stopPropagation(); if (!ax()) return; strip.setPointerCapture(e.pointerId); sd = true; st.dragging = true; put(P_(e)); });
      strip.addEventListener('pointermove', e => { if (sd) put(P_(e)); });
      const up = () => { sd = null; st.dragging = false; }; strip.addEventListener('pointerup', up); strip.addEventListener('pointercancel', up);
      strip.addEventListener('keydown', e => { const A = ax(); if (!A) return; const k = (A.hi - A.lo) / 40 * (e.key === 'PageUp' || e.key === 'PageDown' ? 5 : 1), dir = /Right|Up/.test(e.key) ? 1 : /Left|Down/.test(e.key) ? -1 : 0; if (!dir) return; e.preventDefault();
        const v = A.v + dir * k; if (st.room === 'star') setD(Math.pow(10, v)); else if (st.room === 'size') setR(v); else setF(Math.pow(10, v)); }); }

    // ---- camera gestures (same mapping as Spacetime) + drag the planet in room 1 ----
    const ptrs = new Map(); let g1 = null, g2 = null;
    const lim = () => ROOMS[st.room].lim, clampD = v => clamp(v, lim()[0], lim()[1]), clampPh = v => clamp(v, 0.05, 3.09);
    const P_ = e => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    function pan(dx, dy) { const s = goal.d * 0.0016, c = Math.cos(cam.th), sn = Math.sin(cam.th); goal.tx = clamp(goal.tx - (dx * c + dy * sn) * s, -60, 60); goal.tz = clamp(goal.tz - (-dx * sn + dy * c) * s, -60, 60); }
    function dragPlanet(p) { const hit = R3 && R3.onPlane(p.x, p.y); if (!hit) return; const r = Math.hypot(hit.x, hit.z); setD(V.dOf(Math.max(1, r), V.dMid(st.w))); st.orbitA = Math.atan2(hit.z, hit.x); }
    const onDown = e => { canvas.setPointerCapture(e.pointerId); const p = P_(e); ptrs.set(e.pointerId, p);
      if (ptrs.size === 1) { const pp = R3 && R3.planetXY, grab = st.room === 'star' && pp && Math.hypot(p.x - pp.x, p.y - pp.y) < 48; g1 = { ...p, t: performance.now(), moved: false, btn: e.button, shift: e.shiftKey, grab }; if (grab) st.dragging = true; }
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; g2 = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, mode: null, spreadX: Math.abs(a.x - b.x) > Math.abs(a.y - b.y), d0: goal.d }; if (g1) { g1.moved = true; g1.grab = false; } } };
    const onMove = e => { if (!ptrs.has(e.pointerId)) return; const prev = ptrs.get(e.pointerId), p = P_(e); ptrs.set(e.pointerId, p);
      if (ptrs.size >= 2 && g2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = mx - g2.mx, dy = my - g2.my;
        goal.d = clampD(g2.d0 * g2.d / Math.max(d, 1));
        if (!g2.mode && Math.hypot(dx, dy) > 10) g2.mode = (g2.spreadX && Math.abs(dy) > Math.abs(dx) * 1.5) ? 'tilt' : 'pan';
        if (!g2.mode) return;
        if (g2.mode === 'tilt') goal.ph = clampPh(goal.ph - dy * 0.006); if (g2.mode === 'pan') pan(dx, dy); g2.mx = mx; g2.my = my; return; }
      if (!g1) return; const dx = p.x - prev.x, dy = p.y - prev.y; if (Math.hypot(p.x - g1.x, p.y - g1.y) > 8) g1.moved = true;
      if (g1.grab) { dragPlanet(p); return; }
      if (g1.btn === 2 || g1.shift) pan(dx, dy); else { goal.th -= dx * 0.008; goal.ph = clampPh(goal.ph - dy * 0.006); } };
    const onEnd = e => { if (!ptrs.has(e.pointerId)) return; ptrs.delete(e.pointerId); if (ptrs.size < 2) g2 = null;
      if (ptrs.size === 0 && g1) { if (!g1.moved && performance.now() - g1.t < 400 && e.type === 'pointerup') pick(P_(e)); g1 = null; st.dragging = false; } };
    const onWheel = e => { e.preventDefault(); goal.d = clampD(goal.d * Math.exp(e.deltaY * 0.0012)); };
    const noMenu = e => e.preventDefault();
    canvas.addEventListener('pointerdown', onDown); canvas.addEventListener('pointermove', onMove); canvas.addEventListener('pointerup', onEnd); canvas.addEventListener('pointercancel', onEnd);
    canvas.addEventListener('wheel', onWheel, { passive: false }); canvas.addEventListener('contextmenu', noMenu);
    let hits = [];
    function pick(p) { let best = null, bd = 30; hits.forEach(h => { const d = Math.hypot(p.x - h.x, p.y - h.y); if (d < bd) { bd = d; best = h; } }); if (best) toast(best.msg || best.txt); }

    // ---- DOM labels (stacked; kept off the readout, gauge, strip and notes) ----
    const pool = new Map();
    function placeLabels(list) { const seen = new Set(), boxes = [], stripTop = free.h - free.bottom - free.strip - 8, rightEdge = free.w - free.right, wr0 = wrap.getBoundingClientRect(), obs = [readEl, inset].filter(e => e && e.offsetParent && e.style.display !== 'none').map(e => { const q = e.getBoundingClientRect(); return { l: q.left - wr0.left - 4, r: q.right - wr0.left + 4, t: q.top - wr0.top - 4, b: q.bottom - wr0.top + 4 }; });
      list.forEach(l => { let d = pool.get(l.key); if (!d) { d = document.createElement('div'); labBox.appendChild(d); pool.set(l.key, d); } seen.add(l.key);
        d.className = 'st-label mk-lab' + (l.cls ? ' ' + l.cls : ''); if (d.textContent !== l.txt) d.textContent = l.txt; if (l.vis) d.style.display = ''; l.el = d; });
      list.filter(l => l.vis).sort((a, b) => a.y - b.y).forEach(l => { const d = l.el, w = d.offsetWidth || 80, h = d.offsetHeight || 18; let x = clamp(l.x, w / 2 + 4, rightEdge - w / 2 - 4), y = l.y + (l.dy || 0);
        for (let k = 0; k < 6; k++) { const hit = boxes.find(b => Math.abs(b.x - x) < (b.w + w) / 2 + 4 && y < b.top + b.h + 2 && y + h > b.top - 2); if (!hit) break; y = hit.top + hit.h + 3; }
        for (const o of obs) if (x + w / 2 > o.l && x - w / 2 < o.r && y + h > o.t && y < o.b) { const dl = o.l - (x + w / 2), dr = o.r - (x - w / 2); if (o.b + h < stripTop && Math.abs(dr) > 60 && Math.abs(dl) > 60) y = o.b + 2; else x = Math.abs(dl) < Math.abs(dr) ? o.l - w / 2 : o.r + w / 2; }
        const ok = !boxes.some(b => Math.abs(b.x - x) < (b.w + w) / 2 + 2 && y < b.top + b.h && y + h > b.top) && y > 4 && y + h < stripTop && x + w / 2 <= rightEdge && x - w / 2 >= 0 && !obs.some(o => x + w / 2 > o.l && x - w / 2 < o.r && y + h > o.t && y < o.b); d.style.display = ok ? '' : 'none'; if (!ok) return; d.style.left = x + 'px'; d.style.top = y + 'px'; boxes.push({ x, top: y, y: y + h / 2, w, h, l }); });
      list.filter(l => !l.vis).forEach(l => l.el.style.display = 'none'); pool.forEach((d, k) => { if (!seen.has(k)) d.style.display = 'none'; });
      hits = boxes.map(b => ({ x: b.x, y: b.y, txt: b.l.txt, msg: b.l.msg }));
      L().fadeHint(boxes.map(b => ({ x0: b.x - b.w / 2, x1: b.x + b.w / 2, y0: b.y - b.h / 2, y1: b.y + b.h / 2 }))); }

    // ---- 3D ----
    const off = { x: 0, y: 0 };
    if (webgl()) loadThree().then(THREE => { if (st.dead) return; try { R3 = window.GWScene.create(THREE, canvas); ready = true; setRoom(st.room); } catch (e) { err = String(e); console.warn('Goldilocks Lab 3D failed:', e); fallbackOn(); } }).catch(e => { err = String(e); fallbackOn(); });
    else fallbackOn();
    function fallbackOn() { canvas.style.display = 'none'; labBox.innerHTML = ''; pool.clear(); if (!fallbackOn.done) { fallbackOn.done = true; toast('No 3D on this device: showing a flat drawing instead'); } hint('Flat drawing (no 3D here) · drag the strip'); ready = true; }
    function render3(dt) { const w = Math.round(free.w), h = Math.round(free.h), k = Math.min(1, dt * 5), ko = Math.min(1, dt * 6);
      off.x += (free.right / 2 - off.x) * ko; off.y += ((free.bottom + free.strip + 8) / 2 - off.y) * ko; ['th', 'ph', 'd', 'tx', 'ty', 'tz'].forEach(c => cam[c] += (goal[c] - cam[c]) * k);
      placeLabels(R3.render({ room: st.room, w: st.w, e: ev, st }, cam, dt, w, h, off)); }

    // ---- 2D fallback: one flat drawing per room ----
    function fallback() { starfield(0.5); const cx = (W - free.right) / 2, cy = (H - free.bottom - free.strip) / 2 + 30, s = Math.min(W - free.right, H - free.bottom - free.strip - 120) / 2.3, look = { liquid: 'earth', ice: 'moon', steam: 'venus', gone: 'mercury' }[ev.badge.k], key = !st.w.custom && st.w.tex !== 'rock' ? st.w.tex : look, dpr = Math.min(DPR, 2);
      if (st.room === 'star') { const mid = V.dMid(st.w), sc = s / V.rOf(V.dRange(mid)[1], mid), r = v => V.rOf(v, mid) * sc; ctx.lineWidth = Math.max(4, r(ev.hz.mg) - r(ev.hz.rg)); ctx.strokeStyle = 'rgba(62,224,122,.35)'; ctx.beginPath(); ctx.arc(cx, cy, (r(ev.hz.rg) + r(ev.hz.mg)) / 2, 0, 7); ctx.stroke(); ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(cx, cy, r(st.w.d), 0, 7); ctx.stroke(); circle(cx, cy, 16, st.w.star.col || '#fff1c4'); T().drawSphere(ctx, key, cx + r(st.w.d) * Math.cos(-0.7), cy + r(st.w.d) * Math.sin(-0.7), 14, { dpr, light: Math.PI, lz: 0.4 }); text('💧 Goldilocks zone', cx, cy - (r(ev.hz.rg) + r(ev.hz.mg)) / 2 - 10, 14, '#c8ffd8'); }
      else if (st.room === 'size') { const U = s / 3.2; let x = cx - s; [['Moon', 0.273, 'moon'], ['Mars', 0.532, 'mars'], ['Earth', 1, 'earth'], [st.w.n, st.w.R, key]].forEach(([n, rr, k]) => { x += rr * U; T().drawSphere(ctx, k, x, cy + s * 0.4 - rr * U, rr * U, { dpr, light: Math.PI * 0.8, lz: 0.5 }); text(n, x, cy + s * 0.4 + 18, 13, '#dfe4ff'); x += rr * U + 14; }); }
      else if (st.room === 'icy') { const R = s * 0.8; circle(cx, cy, R, '#dff0ff'); circle(cx, cy, R * 0.86, '#2a7fe0'); circle(cx, cy, R * 0.6, '#8a6a4a'); text('❄️ ice (drawn thicker)', cx, cy - R - 10, 14, '#dff0ff'); text('💧 ocean', cx, cy - R * 0.72, 14, '#fff'); text('🪨 rock', cx, cy, 14, '#fff'); }
      else { T().drawSphere(ctx, key, cx, cy, s * 0.45, { dpr, light: Math.PI * 0.8, lz: 0.5 }); if (st.room === 'shield' && st.field) { ctx.strokeStyle = 'rgba(159,123,255,.7)'; [1.3, 1.7, 2.1].forEach(k => { ctx.beginPath(); ctx.ellipse(cx, cy, s * 0.45 * k * 1.2, s * 0.45 * k * 0.8, 0, 0, 7); ctx.stroke(); }); }
        if (st.room === 'air') ev.gases.forEach((gs, i) => text(gs.f + (gs.keep ? ' stays' : ' escapes ↗'), cx + s * 0.75, cy - s * 0.3 + i * 22, 14, gs.keep ? '#c8ffd8' : '#ffb3a0')); } }

    const onVis = () => { last = performance.now(); }; document.addEventListener('visibilitychange', onVis);
    const S = {
      draw() { const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now; layout();
        if (R3 && !err) render3(dt); else if (err || !webgl()) fallback(); else { starfield(0.5); text('Loading the 3D view…', W / 2, H / 2, 20, '#cfd6ff'); }
        readout(); insetDraw(dt); stripDraw(); panel.refresh(); },
      down() {}, drag() {}, up() {},
      leave() { st.dead = true; L().Speak.stop(); if (panel.voice()) panel.voice().off(); document.body.classList.remove('mk-on', 'gw-on', 'gw-g'); V.grown = false; hintEl.style.right = ''; hintEl.style.top = ''; hintEl.style.bottom = ''; hintEl.style.opacity = ''; tagEl.style.right = ''; tagEl.style.bottom = '';
        document.removeEventListener('visibilitychange', onVis); [canvas, labBox, readEl, inset, strip, panel.el].forEach(e => e.remove()); const sw = ctr.querySelector('.scale-wrap'); if (sw) sw.remove();
        if (R3) { R3.dispose(); R3 = null; } delete window.__gw; } };
    window.__gw = { st, cam, goal, panel, setRoom, setD, setR, setF, setField, setStar, setIcy, setGrown, preset, world: () => st.w, ev: () => ev, badge: () => ev.badge, ready: () => ready, R3: () => R3, hits: () => hits, err: () => err, openStory };
    setRoom(st.room); panel.show();
    return S;
  };
})();
