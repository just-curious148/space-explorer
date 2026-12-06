/* Module 9 tab "❄️ Ice Age Clock" (SCENES.ice): toolbar, the time strip, readout, corner gauge, the notes panel, touch/mouse camera
   (same gestures as Spacetime), the 2D fallback, and the window.__mk test hook. Uses MKV (settings), MKNotes (text), MKScene (3D). */
(function () {
  'use strict';
  const V = window.MKV, MK = V.MK, L = () => window.SpaceLab, T = () => window.Tex, { CYC, ORDER, TMIN, TMAX, when, bigWhen, fmtN } = V;
  let threeP = null; const loadThree = () => threeP || (threeP = import('./vendor/three.module.min.js'));
  function webgl() { if (/[?&]no3d\b/.test(location.search)) return false; try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; } }
  const KEY = 'spaceExplorer.ice.cycle';
  const SECS = [['len', '📏 How long'], ['now', '📍 Now & next'], ['ice', '❄️ Ice ages'], ['src', '📚 Sources']];
  const SCALE = {
    prec: ['The star map shows the real directions of real stars (SIMBAD), seen on a flat “ceiling” above Earth.', 'The gold path is where the axis points over one full wobble, at today’s speed (simplified).', 'Earth and the ring around it are not to scale.'],
    obl: ['Earth’s tilt and the circles on it are true to the angle (from La2004).', 'The Sun goes round once a “year” every 8 seconds, and is drawn much smaller and closer than it really is.', '🔍 makes the change in tilt 5 times bigger so it is easier to see.'],
    ecc: ['🔍 Stretch ×5 draws the oval 5 times more stretched than real (the real one looks like a circle). Tap 🔍 for real size.', 'Venus’s path is to scale with Earth’s. Jupiter is squeezed in: it is really 5.2 times farther from the Sun than Earth.', 'Planet places are made up; their pulls on Earth use real masses and distances (simplified).', 'Balls are drawn much bigger than real.'],
    all: ['The ice sheet is a simple model driven only by 65°N summer sunshine (Imbrie & Imbrie 1980), not a real map of past ice.', 'Dashed line on the timeline: the real LR04 ice record from sea-floor shells.'] };
  const TAGS = { prec: 'Star map: real star directions', obl: 'Tilt: true angle', ecc: 'Oval stretched ×5 (🔍)', all: 'Ice: simplified model' };

  SCENES.ice = () => {
    const wrap = document.getElementById('stageWrap'), hintEl = document.getElementById('hint'), tagEl = document.getElementById('tag');
    document.body.classList.add('mk-on');
    const fresh = !window.SE_RETURN, q = new URLSearchParams(fresh ? location.search : ''); /* v12: back from another module = default cycle and time */ let cyc = q.get('cycle'); if (!CYC[cyc] && fresh) { try { cyc = localStorage.getItem(KEY); } catch (e) {} } if (!CYC[cyc]) cyc = 'prec';
    const st = { t: 0, playing: false, speed: CYC[cyc].sp0, year: 0.25, yearRun: true, exag: true, oblX: false, dragging: false, hidden: document.hidden, dead: false };
    if (q.get('t') != null && isFinite(+q.get('t'))) st.t = MK.clamp(+q.get('t'), TMIN, TMAX);
    const cam = { ...CYC[cyc].home }, goal = { ...CYC[cyc].home };
    let last = performance.now(), R3 = null, err = null, ready = false, panelOpen = q.get('notes') !== '0', panelSec = 'len';
    const el = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; (parent || wrap).appendChild(e); return e; };

    // ---- toolbar ----
    const cycBtns = ORDER.map(k => { const b = btn(CYC[k].b, () => setCycle(k), 'mk-cyc'); b.dataset.c = k; b.setAttribute('aria-label', CYC[k].name); return b; });
    const playB = btn('▶️ Play', () => { setPlaying(!st.playing); if (st.playing && panel.voice()) panel.voice().emit('play'); }, 'mk-play');
    const spd = slider('⏩', 0, 100, 1, 50, v => { const [a, b] = CYC[cyc].sp; st.speed = Math.round(a * Math.pow(b / a, v / 100)); return fmtN(st.speed) + ' yr/s'; }); spd.classList.add('mk-speed'); spd.setAttribute('aria-label', 'Speed in years per second');
    btn('📍 Today', () => { setPlaying(false); setT(0); }, 'mk-today');
    btn('↺ Reset view', () => Object.assign(goal, CYC[cyc].home), 'mk-reset');
    const zoomB = btn('🔍', () => { if (cyc === 'ecc') st.exag = !st.exag; else if (cyc === 'obl') st.oblX = !st.oblX; syncZoom(); }, 'mk-zoom');
    const notesB = btn('📖 Notes', () => { panelOpen = !panelOpen; panel.show(); }, 'mk-notes');
    function syncZoom() { zoomB.hidden = !(cyc === 'ecc' || cyc === 'obl');
      zoomB.textContent = cyc === 'ecc' ? (st.exag ? '🔍 Real size' : '🔍 Stretch ×5') : (st.oblX ? '🔍 Real tilt' : '🔍 Tilt change ×5');
      zoomB.setAttribute('aria-label', cyc === 'ecc' ? (st.exag ? 'Show the oval at its real stretch' : 'Draw the oval 5 times more stretched') : (st.oblX ? 'Show the real tilt' : 'Make tilt changes 5 times bigger'));
      tag(cyc === 'ecc' ? (st.exag ? 'Oval stretched ×5 (🔍)' : 'Real stretch: looks like a circle!') : cyc === 'obl' && st.oblX ? 'Tilt change ×5 (🔍)' : TAGS[cyc]); }
    function setPlaying(p) { st.playing = p; playB.textContent = p ? '⏸️ Pause' : '▶️ Play'; playB.setAttribute('aria-pressed', p ? 'true' : 'false'); if (p && st.t >= TMAX - 0.01) setT(TMIN); }
    function setT(t) { st.t = MK.clamp(t, TMIN, TMAX); }
    function setCycle(k) { if (!CYC[k]) return; const vWas = panel.voice() && panel.voice().isOn(); cyc = k; try { localStorage.setItem(KEY, k); } catch (e) {} L().Speak.stop();
      cycBtns.forEach(b => { b.classList.toggle('on', b.dataset.c === k); b.setAttribute('aria-pressed', b.dataset.c === k ? 'true' : 'false'); });
      spd.value = 100 * Math.log(CYC[k].sp0 / CYC[k].sp[0]) / Math.log(CYC[k].sp[1] / CYC[k].sp[0]); spd.oninput();
      Object.assign(goal, CYC[k].home); Object.assign(cam, CYC[k].home);
      const old = ctr.querySelector('.scale-wrap'); if (old) old.remove(); scaleInfo(SCALE[k]); syncZoom();
      hint(R3 || !webgl() ? (err || !webgl() ? 'Flat drawing (no 3D here) · drag the timeline' : 'Drag to turn · pinch to zoom · tap a label') : 'Drag to turn · pinch to zoom · tap a label');
      panel.render(true); const Vo = panel.voice(); if (vWas && Vo && !Vo.isOn() && Vo.has('ice:' + k, 'lab')) Vo.start(); }

    // ---- overlays ----
    const canvas = document.createElement('canvas'); canvas.id = 'mkCanvas'; canvas.setAttribute('aria-label', 'Moving 3D picture: drag to turn, pinch to zoom'); wrap.insertBefore(canvas, wrap.children[1]);
    const labBox = el('div', 'mk-labels'); labBox.setAttribute('aria-hidden', 'true');
    const readEl = el('div', 'mk-read'); readEl.setAttribute('aria-live', 'off');
    const inset = el('canvas', 'mk-inset'); inset.setAttribute('aria-hidden', 'true');
    const strip = el('div', 'mk-strip'), stripC = el('canvas', '', strip);
    strip.tabIndex = 0; strip.setAttribute('role', 'slider'); strip.setAttribute('aria-label', 'Time: drag to go to the past or future');
    strip.setAttribute('aria-valuemin', TMIN * 1000); strip.setAttribute('aria-valuemax', TMAX * 1000);

    // ---- notes panel (Lab panel look, never over the picture: the camera, timeline and labels move out of its way) ----
    const panel = (() => { const p = el('div', 'lp mk-panel'); p.setAttribute('role', 'region'); p.setAttribute('aria-label', 'Notes');
      p.innerHTML = '<div class="lp-head"><div class="lp-title"><h2></h2><p></p></div><button class="lp-x" data-a="close" aria-label="Close notes">✕</button></div><div class="lp-tabs"></div><div class="lp-body"></div>';
      const h2 = p.querySelector('h2'), sub = p.querySelector('.lp-title p'), tabs = p.querySelector('.lp-tabs'), body = p.querySelector('.lp-body');
      p.querySelector('[data-a=close]').onclick = () => { panelOpen = false; show(); };
      p.addEventListener('pointerdown', e => e.stopPropagation());
      SECS.forEach(([k, nm]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.s = k; b.textContent = nm; b.onclick = () => { panelSec = k; render(true); body.scrollTop = 0; }; tabs.appendChild(b); });
      const say = L().Speak.button(() => L().Speak.textOf(p.querySelector('.lp-title')) + ' ' + L().Speak.textOf(body)); say.id = 'mkSay';
      tabs.appendChild(L().Speak.controls ? L().Speak.controls(say, { pause: () => (Voice && Voice.isOn() ? Voice.pauseToggle() : L().Speak.pauseToggle()), restart: () => (Voice && Voice.isOn() ? Voice.restart() : L().Speak.restart()) }) : say); // v10: ⏸/▶ and ⏮ drive the narration when it is on
      let Voice = null; // narration (voice.js): keyed 'ice:<cycle>', tab = notes section
      const setVBtn = s => { s = s === true ? 'play' : s === false ? 'idle' : s; const on = s !== 'idle'; say.textContent = on ? '⏹ Stop' : '🔊 Read to me'; say.classList.toggle('on', on); say.setAttribute('aria-pressed', on ? 'true' : 'false'); say.setAttribute('aria-label', on ? 'Stop reading' : 'Read this out loud'); say._ctl && say._ctl(s); };
      const vNow = document.createElement('div'); vNow.className = 'lp-now'; vNow.hidden = true; p.insertBefore(vNow, body);
      Voice = window.SpaceVoice ? SpaceVoice.create({ now: vNow, body: () => body, planet: () => 'ice:' + cyc, tab: () => panelSec, mode: () => 'lab', guessed: () => false, act: () => {}, setBtn: setVBtn, say: L().Speak.sayLine }) : null;
      if (Voice && window.VOICE_DATA) say.hidden = false;
      say.onclick = e => { e.stopPropagation(); const k = (() => 'ice:' + cyc)(); if (Voice && Voice.has(k, 'lab')) { L().Speak.stop(); setVBtn(false); Voice.toggle(); } else { if (Voice) Voice.off(); L().Speak.toggle(say, () => L().Speak.textOf(p.querySelector('.lp-title')) + ' ' + L().Speak.textOf(body)); } };
      let shownT = null, shownKey = '', lastR = 0;
      function render(force) { const key = cyc + panelSec; if (!force && key === shownKey && shownT === st.t) return; if ((L().Speak.speaking() || (Voice && Voice.current())) && !force) return; if (force) L().Speak.stop();
        shownKey = key; shownT = st.t; lastR = performance.now(); h2.innerHTML = '📖 ' + V.esc(CYC[cyc].name) + (cyc === 'all' ? '' : ' <span class="mk-mc">· ' + CYC[cyc].mk + '</span>'); sub.textContent = '❄️ Ice Age Clock · the Milankovitch cycles · notes for grown-ups and kids · ' + (Math.abs(st.t) < 0.05 ? 'today' : when(st.t));
        [...tabs.querySelectorAll('button[data-s]')].forEach(b => { b.classList.toggle('on', b.dataset.s === panelSec); b.setAttribute('aria-pressed', b.dataset.s === panelSec ? 'true' : 'false'); });
        body.innerHTML = window.MKNotes.html(cyc, panelSec, st.t); if (Voice) Voice.onRender(); }
      function show() { p.hidden = !panelOpen; notesB.classList.toggle('on', panelOpen); notesB.setAttribute('aria-pressed', panelOpen ? 'true' : 'false'); if (!panelOpen) { L().Speak.stop(); if (Voice) Voice.off(); } else render(true); }
      function refresh() { if (p.hidden) return; if (st.playing) { if (performance.now() - lastR > 1500 && panelSec !== 'ice' && panelSec !== 'src') render(); } else render(); }
      function mode() { const r = wrap.getBoundingClientRect(), land = r.width > r.height * 1.05 && r.width > 760; p.classList.toggle('land', land); p.classList.toggle('port', !land); return land; }
      return { el: p, render, show, refresh, mode, open: () => !p.hidden, voice: () => Voice };
    })();

    // ---- layout: keep the timeline, gauge and labels in the space the notes panel leaves free ----
    let free = { right: 0, bottom: 0, strip: 104, w: 0, h: 0 };
    function layout() { const r = wrap.getBoundingClientRect(), land = panel.mode(), open = panel.open(), pw = open && land ? panel.el.offsetWidth + 16 : 0, ph = open && !land ? panel.el.offsetHeight + 16 : 0;
      const sh = cyc === 'all' ? 116 : 104; free = { right: pw, bottom: ph, strip: sh, w: r.width, h: r.height };
      Object.assign(strip.style, { right: (8 + pw) + 'px', bottom: (8 + ph) + 'px', height: sh + 'px' });
      const isz = Math.round(MK.clamp(Math.min(r.width - pw, r.height - ph) * 0.2, 118, land ? 172 : 150)); if (inset._s !== isz) { inset._s = isz; inset.style.width = inset.style.height = isz + 'px'; }
      inset.style.right = (8 + pw) + 'px'; readEl.style.maxWidth = Math.max(160, r.width - pw - isz - 40) + 'px';
      Object.assign(tagEl.style, { right: (10 + pw) + 'px', bottom: (8 + ph + sh + 8) + 'px' });
      // the gesture hint sits at the bottom left, just above the timeline, so planets near the top (Jupiter) are never under it
      Object.assign(hintEl.style, { top: 'auto', bottom: (8 + ph + sh + 10) + 'px', right: (pw + 26 + (tagEl.offsetWidth || 0)) + 'px' });
      const cw = Math.round(strip.clientWidth), chh = Math.round(strip.clientHeight), d = Math.min(2, window.devicePixelRatio || 1);
      if (stripC.width !== cw * d || stripC.height !== chh * d) { stripC.width = cw * d; stripC.height = chh * d; stripC.style.width = cw + 'px'; stripC.style.height = chh + 'px'; } }

    // ---- readout (top left) ----
    let readKey = '';
    function readout() { const o = MK.orbit(st.t), pe = MK.perihelion(st.t); let line2;
      if (cyc === 'prec') line2 = `Pole star: <b>${MK.poleStar(st.t).name}</b> · closest to Sun: <b>${pe.label}</b>`;
      else if (cyc === 'obl') { const dec = Math.asin(Math.sin(o.eps * V.R) * Math.sin(st.year * 2 * Math.PI)) / V.R; line2 = `Tilt <b>${o.eps.toFixed(2)}°</b> · Arctic Circle <b>${(90 - o.eps).toFixed(1)}°N</b><br>North Pole: <b>${dec > 0.5 ? '☀️ polar day (no sunset)' : dec < -0.5 ? '🌙 polar night (no sunrise)' : '🌅 sunrise / sunset'}</b>`; }
      else if (cyc === 'ecc') { const d = MK.distances(o.e); line2 = `Stretch <b>${o.e.toFixed(4)}</b> · sunlight at closest <b>+${(d.sunMore * 100).toFixed(1)}%</b>`; }
      else line2 = `65°N July sunshine <b>${Math.round(MK.summer65(st.t))} W/m²</b> · ice (model) <b>${Math.round(MK.iceDraw(st.t) * 100)}%</b>`;
      const html = `<div class="mk-mod">❄️ Ice Age Clock · the Milankovitch cycles</div><div class="mk-when">${bigWhen(st.t)}</div><div>${line2}</div>`; if (html !== readKey) { readKey = html; readEl.innerHTML = html; } }

    // ---- corner gauge (2D) ----
    function insetDraw() { const s = inset._s || 140, d = Math.min(2, window.devicePixelRatio || 1); if (inset.width !== s * d) { inset.width = inset.height = s * d; }
      const g = inset.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, s, s); g.fillStyle = 'rgba(14,20,64,.82)'; g.strokeStyle = '#2b357a'; g.lineWidth = 2; rr(g, 1, 1, s - 2, s - 2, 14); g.fill(); g.stroke();
      const c = s / 2, o = MK.orbit(st.t), f = (z, col, al) => { g.font = `bold ${z}px Trebuchet MS, sans-serif`; g.fillStyle = col || '#fff'; g.textAlign = al || 'center'; };
      if (cyc === 'prec') { const r = s * 0.29, cy = c + 3, pe = MK.perihelion(st.t), pos = lam => [c + r * Math.cos(lam * V.R), cy - r * Math.sin(lam * V.R)];
        g.strokeStyle = '#4d5aa8'; g.beginPath(); g.arc(c, cy, r, 0, 7); g.stroke(); f(10, '#cfd6ff');
        [[0, 'Mar'], [90, 'Jun'], [180, 'Sep'], [270, 'Dec']].forEach(([l, n]) => { const [x, y] = pos(l), [x2, y2] = [c + (x - c) * 0.66, cy + (y - cy) * 0.66]; g.fillText(n, x2, y2 + 4); g.fillStyle = '#7f88c4'; g.beginPath(); g.arc(x, y, 2.5, 0, 7); g.fill(); g.fillStyle = '#cfd6ff'; });
        const [px, py] = pos(pe.lam); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(px, py, 6, 0, 7); g.fill(); g.font = '13px sans-serif'; g.fillText('☀️', c, cy + 5);
        f(11, '#ffd23f'); g.fillText('Closest: ' + pe.label, c, 15); f(10, '#cfd6ff'); g.fillText('northern ' + pe.season, c, s - 7); }
      else if (cyc === 'obl') { const lo = 21.5, hi = 25, x0 = 14, x1 = s - 14, X = v => x0 + (x1 - x0) * (v - lo) / (hi - lo), y = s * 0.42, F = V.facts();
        f(11, '#fff'); g.fillText('Tilt meter', c, 15); g.fillStyle = 'rgba(127,211,255,.3)'; g.fillRect(X(F.oR[0]), y - 8, X(F.oR[1]) - X(F.oR[0]), 16); g.strokeStyle = '#7f88c4'; g.strokeRect(x0, y - 8, x1 - x0, 16);
        f(10, '#cfd6ff'); [22, 23, 24, 25].forEach(v => g.fillText(v + '°', X(v), y + 20)); const xv = X(o.eps); g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(xv, y - 10); g.lineTo(xv - 6, y - 20); g.lineTo(xv + 6, y - 20); g.fill();
        const down = MK.orbit(st.t + 0.5).eps < o.eps; f(13, '#ffd23f'); g.fillText(o.eps.toFixed(2) + '° ' + (down ? '⬇' : '⬆'), c, s - 22); f(10, '#cfd6ff'); g.fillText(down ? 'getting smaller' : 'getting bigger', c, s - 8); }
      else if (cyc === 'ecc') { const a = MK.tugArrows(st.t), r = s * 0.24, cy = c - 1, arrow = (deg, col) => { const q = -deg * V.R, x = c + r * Math.cos(q), y = cy + r * Math.sin(q); g.strokeStyle = col; g.lineWidth = 4; g.beginPath(); g.moveTo(c, cy); g.lineTo(x, y); g.stroke(); g.fillStyle = col; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); };
        g.strokeStyle = '#3a4380'; g.lineWidth = 1.5; g.beginPath(); g.arc(c, cy, r, 0, 7); g.stroke(); arrow(a.venus, '#ffe08a'); arrow(a.jupiter, '#ff9f43');
        // key below the circle instead of labels at the arrow tips, so names never touch the circle
        f(10, '#ffe08a', 'right'); g.fillText('● Venus', c - 4, s - 21); f(10, '#ff9f43', 'left'); g.fillText('● Jupiter', c + 4, s - 21);
        const diff = Math.abs(((a.venus - a.jupiter + 540) % 360) - 180); f(11, '#fff'); g.fillText('405,000-yr beat', c, 14); f(10, diff < 30 ? '#ffd23f' : '#cfd6ff'); g.fillText(diff < 30 ? 'lined up: stretchy!' : diff > 150 ? 'opposite: rounder' : 'turning…', c, s - 7); }
      else { const pe = MK.perihelion(st.t), rows = [['☀️ Closest', pe.label], ['📐 Tilt', o.eps.toFixed(2) + '°'], ['🥚 Stretch', o.e.toFixed(4)], ['☀️ 65°N July', Math.round(MK.summer65(st.t)) + ' W/m²']];
        f(11, '#fff'); g.fillText('All three today', c, 16); if (Math.abs(st.t) >= 0.05) { g.fillStyle = 'rgba(14,20,64,1)'; g.fillRect(6, 4, s - 12, 16); f(11, '#fff'); g.fillText('All three then', c, 16); }
        rows.forEach(([k, v], i) => { const y = 38 + i * ((s - 46) / 4); f(10, '#cfd6ff', 'left'); g.fillText(k, 10, y); f(12, i === 3 ? '#ffd23f' : '#fff', 'right'); g.fillText(v, s - 10, y + 13); }); } }
    function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

    // ---- time strip: overview bar (whole million years) + a tape that slides under a fixed playhead ----
    const OV = 26;
    const curve = { prec: t => MK.orbit(t).prec, obl: t => MK.orbit(t).eps, ecc: t => MK.orbit(t).e, all: t => MK.summer65(t) };
    const extList = () => ({ prec: V.facts().E.prec, obl: V.facts().E.obl, ecc: V.facts().E.ecc, all: V.facts().E.s65 })[cyc];
    function stripDraw() { const d = Math.min(2, window.devicePixelRatio || 1), w = stripC.width / d, h = stripC.height / d, g = stripC.getContext('2d'); if (!w || !h) return; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
      const win = CYC[cyc].win, a = st.t - win, b = st.t + win, X = t => (t - a) / (b - a) * w, OX = t => 8 + (w - 16) * (t - TMIN) / (TMAX - TMIN), f = curve[cyc];
      g.fillStyle = '#0b1140'; g.fillRect(0, 0, w, OV); g.fillStyle = 'rgba(255,210,63,.18)'; g.fillRect(OX(Math.max(TMIN, a)), 2, Math.max(3, OX(Math.min(TMAX, b)) - OX(Math.max(TMIN, a))), OV - 4);
      g.font = 'bold 10px Trebuchet MS, sans-serif'; g.fillStyle = '#9aa3d8'; g.textAlign = 'center'; [[-1000, '1 million yrs ago'], [-500, '500,000'], [0, 'today'], [200, '+200,000']].forEach(([t, s], i) => { g.textAlign = i === 0 ? 'left' : i === 3 ? 'right' : 'center'; g.fillText(s, OX(t), 17); });
      g.fillStyle = '#ffd23f'; g.fillRect(OX(st.t) - 1.5, 2, 3, OV - 4); g.fillStyle = '#ffd23f'; g.fillRect(OX(0) - 0.5, OV - 6, 1, 4);
      const y0 = OV + 6, y1 = h - 18, lo = [], NP = Math.max(60, Math.round(w / 3)); let mn = Infinity, mx = -Infinity;
      for (let i = 0; i <= NP; i++) { const t = a + (b - a) * i / NP; const v = t < MK.T0 || t > MK.T1 ? null : f(t); lo.push([t, v]); if (v != null) { mn = Math.min(mn, v); mx = Math.max(mx, v); } }
      const rng = { prec: [-0.06, 0.06], obl: [22, 24.6], ecc: [0, 0.06], all: [380, 560] }[cyc]; mn = rng[0]; mx = rng[1]; const Y = v => y1 - (y1 - y0) * (v - mn) / (mx - mn);
      if (cyc === 'all') { g.fillStyle = 'rgba(230,245,255,.22)'; g.beginPath(); g.moveTo(0, y1); lo.forEach(([t]) => g.lineTo(X(t), y1 - (y1 - y0) * MK.iceDraw(MK.clamp(t, MK.T0, MK.T1)))); g.lineTo(w, y1); g.closePath(); g.fill();
        g.setLineDash([4, 3]); g.strokeStyle = '#7fd3ff'; g.lineWidth = 1.5; g.beginPath(); let pen = false; lo.forEach(([t]) => { const v = MK.lr04(t); if (v == null) { pen = false; return; } const y = y1 - (y1 - y0) * MK.clamp((v - 3.0) / 2.2, 0, 1); pen ? g.lineTo(X(t), y) : g.moveTo(X(t), y); pen = true; }); g.stroke(); g.setLineDash([]); }
      if (cyc === 'ecc') { const F = V.facts().f405; g.setLineDash([5, 4]); g.strokeStyle = '#ff9f43'; g.lineWidth = 1.5; g.beginPath(); lo.forEach(([t], i) => { const y = Y(F.value(t)); i ? g.lineTo(X(t), y) : g.moveTo(X(t), y); }); g.stroke(); g.setLineDash([]); }
      g.strokeStyle = { prec: '#ffd23f', obl: '#ffb070', ecc: '#7fd3ff', all: '#ffd23f' }[cyc]; g.lineWidth = 2.5; g.beginPath(); let pen = false; lo.forEach(([t, v]) => { if (v == null) { pen = false; return; } pen ? g.lineTo(X(t), Y(v)) : g.moveTo(X(t), Y(v)); pen = true; }); g.stroke();
      extList().forEach(p => { if (p.t < a || p.t > b) return; g.fillStyle = p.kind === 'max' ? '#fff' : '#9aa3d8'; g.beginPath(); g.arc(X(p.t), Y(p.v), 3.5, 0, 7); g.fill(); });
      g.textAlign = 'center'; g.fillStyle = '#9aa3d8'; g.font = 'bold 10px Trebuchet MS, sans-serif'; const stp = win >= 300 ? 100 : win >= 100 ? 50 : win >= 50 ? 20 : 10;
      for (let t = Math.ceil(a / stp) * stp; t <= b; t += stp) { g.fillRect(X(t) - 0.5, y1 + 1, 1, 4); if (X(t) > 18 && X(t) < w - 18) g.fillText(t === 0 ? 'today' : t < 0 ? fmtN(-t) + 'k ago' : '+' + fmtN(t) + 'k', X(t), h - 4); }
      if (0 > a && 0 < b) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(X(0) - 0.5, y0, 1, y1 - y0); }
      g.fillStyle = '#ffd23f'; g.fillRect(w / 2 - 1, OV + 2, 2, h - OV - 4); g.beginPath(); g.moveTo(w / 2 - 6, OV + 2); g.lineTo(w / 2 + 6, OV + 2); g.lineTo(w / 2, OV + 9); g.fill();
      g.textAlign = 'left'; g.font = 'bold 11px Trebuchet MS, sans-serif'; const leg = { prec: [['#ffd23f', 'wobble: low = closest in June']], obl: [['#ffb070', 'tilt']], ecc: [['#7fd3ff', 'stretch'], ['#ff9f43', '405,000-yr beat (dashed)']], all: [['#ffd23f', '65°N summer sun'], ['#e6f5ff', 'model ice'], ['#7fd3ff', 'real ice (dashed)']] }[cyc];
      let lx = 8; leg.forEach(([c, s]) => { g.fillStyle = c; g.fillRect(lx, OV + 6, 10, 3); g.fillStyle = '#dfe4ff'; g.fillText(s, lx + 14, OV + 12); lx += g.measureText(s).width + 26; });
      strip.setAttribute('aria-valuenow', Math.round(st.t * 1000)); strip.setAttribute('aria-valuetext', bigWhen(st.t).replace(/^\S+\s/, '')); }
    { let sd = null; const P_ = e => { const r = strip.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width }; };
      const jump = p => setT(TMIN + (TMAX - TMIN) * (p.x - 8) / (p.w - 16));
      strip.addEventListener('pointerdown', e => { e.stopPropagation(); strip.setPointerCapture(e.pointerId); const p = P_(e); sd = { ...p, ov: p.y < OV + 4, t0: st.t }; st.dragging = true; if (sd.ov) jump(p); });
      strip.addEventListener('pointermove', e => { if (!sd) return; const p = P_(e); if (sd.ov) jump(p); else setT(sd.t0 - (p.x - sd.x) / p.w * 2 * CYC[cyc].win); });
      const up = () => { const moved = sd && st.t !== sd.t0; sd = null; st.dragging = false; if (moved && panel.voice()) panel.voice().emit('scrub'); }; strip.addEventListener('pointerup', up); strip.addEventListener('pointercancel', up);
      strip.addEventListener('keydown', e => { const k = CYC[cyc].win / 20; if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') setT(st.t - k); else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') setT(st.t + k); else if (e.key === 'Home') setT(0); else if (e.key === 'PageUp') setT(st.t + 10 * k); else if (e.key === 'PageDown') setT(st.t - 10 * k); else return; e.preventDefault(); }); }

    // ---- camera gestures on the 3D canvas (same mapping as Spacetime) ----
    const ptrs = new Map(); let g1 = null, g2 = null;
    const lim = () => CYC[cyc].lim, clampD = v => MK.clamp(v, lim()[0], lim()[1]), clampPh = v => MK.clamp(v, 0.05, 3.09);
    const P_ = e => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    function pan(dx, dy) { const s = goal.d * 0.0016, c = Math.cos(cam.th), sn = Math.sin(cam.th); goal.tx = MK.clamp(goal.tx - (dx * c + dy * sn) * s, -60, 60); goal.tz = MK.clamp(goal.tz - (-dx * sn + dy * c) * s, -60, 60); }
    const onDown = e => { canvas.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, P_(e));
      if (ptrs.size === 1) g1 = { ...P_(e), t: performance.now(), moved: false, btn: e.button, shift: e.shiftKey };
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; g2 = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, mode: null, spreadX: Math.abs(a.x - b.x) > Math.abs(a.y - b.y), d0: goal.d }; if (g1) g1.moved = true; } };
    const onMove = e => { if (!ptrs.has(e.pointerId)) return; const prev = ptrs.get(e.pointerId), p = P_(e); ptrs.set(e.pointerId, p);
      if (ptrs.size >= 2 && g2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = mx - g2.mx, dy = my - g2.my;
        goal.d = clampD(g2.d0 * g2.d / Math.max(d, 1));
        if (!g2.mode && Math.hypot(dx, dy) > 10) g2.mode = (g2.spreadX && Math.abs(dy) > Math.abs(dx) * 1.5) ? 'tilt' : 'pan';
        if (!g2.mode) return; // keep the start point until we know if this is a tilt or a pan
        if (g2.mode === 'tilt') goal.ph = clampPh(goal.ph - dy * 0.006); if (g2.mode === 'pan') pan(dx, dy); g2.mx = mx; g2.my = my; return; }
      if (!g1) return; const dx = p.x - prev.x, dy = p.y - prev.y; if (Math.hypot(p.x - g1.x, p.y - g1.y) > 8) g1.moved = true;
      if (g1.btn === 2 || g1.shift) pan(dx, dy); else { goal.th -= dx * 0.008; goal.ph = clampPh(goal.ph - dy * 0.006); } };
    const onEnd = e => { if (!ptrs.has(e.pointerId)) return; ptrs.delete(e.pointerId); if (ptrs.size < 2) g2 = null;
      if (ptrs.size === 0 && g1) { if (!g1.moved && performance.now() - g1.t < 400 && e.type === 'pointerup') pick(P_(e)); g1 = null; } };
    const onWheel = e => { e.preventDefault(); goal.d = clampD(goal.d * Math.exp(e.deltaY * 0.0012)); };
    const noMenu = e => e.preventDefault();
    canvas.addEventListener('pointerdown', onDown); canvas.addEventListener('pointermove', onMove); canvas.addEventListener('pointerup', onEnd); canvas.addEventListener('pointercancel', onEnd);
    canvas.addEventListener('wheel', onWheel, { passive: false }); canvas.addEventListener('contextmenu', noMenu);
    let hits = [];
    function pick(p) { let best = null, bd = 30; hits.forEach(h => { const d = Math.hypot(p.x - h.x, p.y - h.y); if (d < bd) { bd = d; best = h; } }); if (best) toast(best.msg || best.txt); }

    // ---- DOM labels for the 3D view: stacked so they never overlap, hidden under the panel and timeline ----
    const pool = new Map();
    function placeLabels(list) { const seen = new Set(), wr = { w: free.w, h: free.h }, boxes = [], stripTop = free.h - free.bottom - free.strip - 8, rightEdge = free.w - free.right, wr0 = wrap.getBoundingClientRect(), obs = [readEl, inset].filter(e => e && e.offsetParent).map(e => { const q = e.getBoundingClientRect(); return { l: q.left - wr0.left - 4, r: q.right - wr0.left + 4, t: q.top - wr0.top - 4, b: q.bottom - wr0.top + 4 }; });
      list.forEach(l => { let d = pool.get(l.key); if (!d) { d = document.createElement('div'); labBox.appendChild(d); pool.set(l.key, d); } seen.add(l.key);
        d.className = 'st-label mk-lab' + (l.cls ? ' ' + l.cls : ''); if (d.textContent !== l.txt) d.textContent = l.txt; l.el = d; });
      list.filter(l => l.vis).sort((a, b) => a.y - b.y).forEach(l => { const d = l.el, w = d.offsetWidth || 80, h = d.offsetHeight || 18; let x = MK.clamp(l.x, w / 2 + 4, rightEdge - w / 2 - 4), y = l.y + l.dy;
        for (let k = 0; k < 6; k++) { const hit = boxes.find(b => Math.abs(b.x - x) < (b.w + w) / 2 + 4 && y < b.top + b.h + 2 && y + h > b.top - 2); if (!hit) break; y = hit.top + hit.h + 3; }
        for (const o of obs) if (x + w / 2 > o.l && x - w / 2 < o.r && y + h > o.t && y < o.b) { const dl = o.l - (x + w / 2), dr = o.r - (x - w / 2); if (o.b + h < stripTop && Math.abs(dr) > 60 && Math.abs(dl) > 60) y = o.b + 2; else x = Math.abs(dl) < Math.abs(dr) ? o.l - w / 2 : o.r + w / 2; }
        const ok = y > 34 && y + h < stripTop && x + w / 2 <= rightEdge; d.style.display = ok ? '' : 'none'; if (!ok) return; d.style.left = x + 'px'; d.style.top = y + 'px'; boxes.push({ x, top: y, y: y + h / 2, w, h, l }); });
      list.filter(l => !l.vis).forEach(l => l.el.style.display = 'none'); pool.forEach((d, k) => { if (!seen.has(k)) d.style.display = 'none'; });
      hits = boxes.map(b => ({ x: b.x, y: b.y, txt: b.l.txt, msg: b.l.msg }));
      L().fadeHint(boxes.map(b => ({ x0: b.x - b.w / 2, x1: b.x + b.w / 2, y0: b.y - b.h / 2, y1: b.y + b.h / 2 }))); }

    // ---- 3D setup ----
    const off = { x: 0, y: 0 };
    if (webgl()) loadThree().then(THREE => { if (st.dead) return; try { R3 = window.MKScene.create(THREE, canvas); ready = true; setCycle(cyc); } catch (e) { err = String(e); console.warn('Ice Age Clock 3D failed:', e); fallbackOn(); } })
      .catch(e => { err = String(e); fallbackOn(); });
    else fallbackOn();
    function fallbackOn() { canvas.style.display = 'none'; labBox.innerHTML = ''; pool.clear(); if (!fallbackOn.done) { fallbackOn.done = true; toast('No 3D on this device: showing a flat drawing instead'); } hint('Flat drawing (no 3D here) · drag the timeline'); }
    function render3(dt) { const w = Math.round(free.w), h = Math.round(free.h), k = Math.min(1, dt * 5), ko = Math.min(1, dt * 6);
      off.x += (free.right / 2 - off.x) * ko; off.y += ((free.bottom + free.strip + 8) / 2 - off.y) * ko; ['th', 'ph', 'd', 'tx', 'ty', 'tz'].forEach(c => cam[c] += (goal[c] - cam[c]) * k);
      placeLabels(R3.render({ cyc, st }, cam, dt, w, h, off)); }

    // ---- 2D fallback drawings (main canvas) ----
    function fallback() { starfield(0.5); const cx = (W - free.right) / 2, cy = (H - free.bottom - free.strip) / 2 + 20, s = Math.min(W - free.right, H - free.bottom - free.strip - 80) / 2.4, o = MK.orbit(st.t);
      if (cyc === 'prec') { ctx.strokeStyle = '#3a4380'; ctx.beginPath(); ctx.arc(cx, cy, s, 0, 7); ctx.stroke(); const pr = v => [cx + v[0] / Math.tan(42 * V.R) * s / v[2] * 1, cy - v[1] / Math.tan(42 * V.R) * s / v[2]];
        ctx.strokeStyle = 'rgba(255,210,63,.6)'; ctx.beginPath(); for (let i = 0; i <= 120; i++) { const p = pr(MK.poleVec(st.t - 12.9 + 25.8 * i / 120)); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } ctx.stroke();
        const ps = MK.poleStar(st.t); MK.STARS.forEach(sObj => { const v = MK.starVec(sObj, st.t); if (v[2] < Math.cos(42 * V.R)) return; const p = pr(v); circle(p[0], p[1], Math.max(1.2, 3.5 - 0.6 * sObj.v), sObj.name === ps.name ? '#ffe066' : '#fff'); if (/^(Polaris|Vega|Thuban|Deneb|Kochab)$/.test(sObj.name)) text(sObj.name, p[0], p[1] - 8, 13, '#cfd6ff'); });
        const pp = pr(MK.poleVec(st.t)); circle(pp[0], pp[1], 6, '#ffd23f'); text('Earth’s axis points here', pp[0], pp[1] + 22, 14, '#ffd23f'); }
      else if (cyc === 'ecc') { const eV = st.exag ? Math.min(0.35, o.e * 5) : o.e, a = s, b = a * Math.sqrt(1 - eV * eV), Lp = MK.mod(o.w, 360) * V.R; ctx.save(); ctx.translate(cx, cy); ctx.rotate(-Lp); ctx.strokeStyle = '#7fd3ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(-a * eV, 0, a, b, 0, 0, 7); ctx.stroke(); ctx.restore();
        circle(cx, cy, 12, '#ffd27a'); const d = MK.distances(o.e); text(`Closest ${(d.peri / 1e6).toFixed(1)} M km · farthest ${(d.aph / 1e6).toFixed(1)} M km`, cx, cy + s + 30, 14, '#cfd6ff'); }
      else { const r = s * 0.8; T().drawSphere(ctx, 'earth', cx, cy, r, { dpr: Math.min(DPR, 2), light: Math.PI * 0.85, lz: 0.6, tilt: o.eps * V.R });
        const capR = r * Math.cos(MK.iceEdge(st.t) * V.R); ctx.fillStyle = 'rgba(236,246,255,.85)'; ctx.beginPath(); ctx.ellipse(cx + r * Math.sin(o.eps * V.R) * 0.95, cy - r * Math.cos(o.eps * V.R) * 0.95, Math.max(4, capR), Math.max(2, capR * 0.35), o.eps * V.R, 0, 7); ctx.fill();
        text(cyc === 'obl' ? `Tilt ${o.eps.toFixed(2)}°` : `Ice reaches ${MK.iceEdge(st.t).toFixed(0)}°N (model)`, cx, cy + r + 28, 16, '#ffd23f'); } }

    // ---- clock + frame ----
    const onVis = () => { st.hidden = document.hidden; last = performance.now(); }; document.addEventListener('visibilitychange', onVis);
    function step(dt) { if (st.yearRun) st.year = (st.year + dt / 8) % 1;
      if (st.playing && !st.hidden && !st.dragging) { st.t += st.speed * dt / 1000; if (st.t >= TMAX) { st.t = TMAX; setPlaying(false); toast('That is as far as the data goes: 200,000 years from now'); } } }
    const S = {
      draw() { const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now; step(dt); layout();
        if (R3 && !err) render3(dt); else if (err || !webgl()) fallback(); else { starfield(0.5); text('Loading the 3D view…', W / 2, H / 2, 20, '#cfd6ff'); }
        readout(); insetDraw(); stripDraw(); panel.refresh(); },
      down() {}, drag() {}, up() {},
      leave() { st.dead = true; L().Speak.stop(); if (panel.voice()) panel.voice().off(); document.body.classList.remove('mk-on'); hintEl.style.right = ''; hintEl.style.top = ''; hintEl.style.bottom = ''; hintEl.style.opacity = ''; tagEl.style.right = ''; tagEl.style.bottom = '';
        document.removeEventListener('visibilitychange', onVis); [canvas, labBox, readEl, inset, strip, panel.el].forEach(e => e.remove()); const sw = ctr.querySelector('.scale-wrap'); if (sw) sw.remove();
        if (R3) { R3.dispose(); R3 = null; } delete window.__mk; } };
    window.__mk = { st, cam, goal, panel, setT, setPlaying, setYear: y => { st.year = y; st.yearRun = false; }, cycle: () => cyc, setCycle, ready: () => ready, R3: () => R3, pulls: () => R3 && R3.pulls, hits: () => hits, err: () => err };
    setCycle(cyc); panel.show();
    return S;
  };
})();
