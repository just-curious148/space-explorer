/* v13 shared 3D kit for module 11 "🌙 Moon" (moon3d.js) and module 12 "🍂 Seasons" (seasons3d.js).
   M3D.module(cfg) builds one SCENES entry: one three.js canvas, sub-view buttons, an orbit camera with touch gestures
   (1 finger turns, 2 fingers pinch, wheel zooms, tap picks a label), DOM labels, a readout (top left), an inset (top right),
   an optional chart strip (bottom), and the notes panel beside the picture (never over it). Text lives in m3d-notes.js.
   A view is a plain object returned by make(K): { scene, home, lim, cam, tools(), update(dt), labels(), read(), inset, strip, scale, hint, onTap, enter, exit, dispose }. */
(function () {
  'use strict';
  const L = () => window.SpaceLab;
  let threeP = null; const loadThree = () => threeP || (threeP = import('./vendor/three.module.min.js'));
  function webgl() { if (/[?&]no3d\b/.test(location.search)) return false; try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; } }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), D2R = Math.PI / 180;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const rng = seed => { let s = (seed >>> 0) || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };
  const SECS = [['look', '👀 Look'], ['why', '🤔 Why'], ['src', '📚 Sources']];
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  // ---- helpers every view can use (K) ----
  function makeKit(THREE, renderer) {
    const loader = new THREE.TextureLoader(), cache = {}, owned = [];
    const tex = (url, srgb = true) => { const k = url + (srgb ? '' : '#lin'); if (cache[k]) return cache[k]; const t = loader.load(url); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); cache[k] = t; owned.push(t); return t; };
    const canvasTex = (w, h, draw, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h, c); const t = new THREE.CanvasTexture(c); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; owned.push(t); return t; };
    const glowTex = (stops) => canvasTex(128, 128, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
    const glow = (stops, size, add = true) => { const m = new THREE.SpriteMaterial({ map: glowTex(stops), transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }); const s = new THREE.Sprite(m); s.scale.set(size, size, 1); return s; };
    const dot = glowTex([[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,.85)'], [1, 'rgba(255,255,255,0)']]);
    function stars(n, r, seed) { const R = rng(seed || 7), p = new Float32Array(n * 3), c = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { const u = R() * 2 - 1, a = R() * Math.PI * 2, s = Math.sqrt(1 - u * u); p.set([r * s * Math.cos(a), r * u, r * s * Math.sin(a)], i * 3); const b = 0.35 + 0.65 * Math.pow(R(), 3), t = R(); c.set([b * (t < 0.2 ? 0.8 : 1), b * (t < 0.2 ? 0.88 : t > 0.85 ? 0.85 : 1), b * (t > 0.85 ? 0.7 : 1)], i * 3); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
      return new THREE.Points(g, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true, map: dot, transparent: true, depthWrite: false })); }
    const lineMat = (color, opacity = 1, dashed) => dashed ? new THREE.LineDashedMaterial({ color, transparent: opacity < 1, opacity, dashSize: dashed[0], gapSize: dashed[1] }) : new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity });
    function line(pts, color, opacity, dashed, loop) { const g = new THREE.BufferGeometry().setFromPoints(pts.map(p => Array.isArray(p) ? new THREE.Vector3(...p) : p)); const l = new (loop ? THREE.LineLoop : THREE.Line)(g, lineMat(color, opacity, dashed)); if (dashed) l.computeLineDistances(); return l; }
    function circle(r, color, opacity, n = 160, dashed) { const pts = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; pts.push(new THREE.Vector3(r * Math.cos(a), 0, -r * Math.sin(a))); } return line(pts, color, opacity, dashed, true); }
    function setLine(l, pts) { const a = l.geometry.attributes.position; if (!a || a.count !== pts.length) { l.geometry.dispose(); l.geometry = new THREE.BufferGeometry().setFromPoints(pts); } else { pts.forEach((p, i) => a.setXYZ(i, p.x, p.y, p.z)); a.needsUpdate = true; l.geometry.computeBoundingSphere(); } if (l.material.isLineDashedMaterial) l.computeLineDistances(); }
    function arrow(from, to, color, head = 0.3) { const d = new THREE.Vector3().subVectors(to, from), len = d.length(); const a = new THREE.ArrowHelper(d.normalize(), from, len, color, head, head * 0.6); return a; }
    /* Sphere lit by one sun direction with exact soft shadows from one other sphere (umbra + penumbra cones, analytic).
       Used for eclipses (Moon in Earth's shadow, Moon's shadow spot on Earth). */
    function shadowSphereMat(map, o) { o = o || {};
      return new THREE.ShaderMaterial({ uniforms: { map: { value: map }, sunDir: { value: new THREE.Vector3(-1, 0, 0) }, occ: { value: new THREE.Vector3(1e9, 0, 0) }, occR: { value: 1 }, sunR: { value: 109.1 }, sunD: { value: 23455 }, amb: { value: o.amb || 0.02 }, red: { value: o.red ? 1 : 0 }, tint: { value: new THREE.Color(1, 1, 1) } },
        vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vW; void main(){ vUv=uv; vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
        fragmentShader: `uniform sampler2D map; uniform vec3 sunDir; uniform vec3 occ; uniform float occR, sunR, sunD, amb, red; uniform vec3 tint; varying vec2 vUv; varying vec3 vN; varying vec3 vW;
          void main(){ vec3 base=texture2D(map,vUv).rgb*tint; float lam=max(dot(normalize(vN),sunDir),0.);
            vec3 rel=vW-occ; float x=dot(rel,-sunDir); float f=1.; float inU=0.;
            if(x>0.){ float r=length(rel+sunDir*x); float u=occR-x*(sunR-occR)/sunD; float p=occR+x*(sunR+occR)/sunD; f=clamp((r-u)/max(p-u,1e-4),0.,1.); f=f*f*(3.-2.*f); inU=1.-smoothstep(u-0.02,u+0.02,r); }
            vec3 c=base*(lam*f+amb); c+=red*inU*base*vec3(0.42,0.12,0.05)*(0.35+0.65*lam);
            gl_FragColor=vec4(c,1.);
            #include <colorspace_fragment>
          }` }); }
    function disposeTree(o) { o.traverse(n => { if (n.geometry) n.geometry.dispose(); const m = n.material; (Array.isArray(m) ? m : m ? [m] : []).forEach(mm => { for (const k in mm) { const v = mm[k]; if (v && v.isTexture && !owned.includes(v)) v.dispose(); } if (mm.uniforms) for (const k in mm.uniforms) { const v = mm.uniforms[k].value; if (v && v.isTexture && !owned.includes(v)) v.dispose(); } mm.dispose(); }); }); }
    return { THREE, renderer, tex, canvasTex, glowTex, glow, dot, stars, line, circle, setLine, arrow, shadowSphereMat, disposeTree, rng, clamp, D2R, esc, rr, disposeOwned: () => owned.forEach(t => t.dispose()) };
  }

  // ---- one module (Moon or Seasons) ----
  function module(cfg) {
    const wrap = document.getElementById('stageWrap'), hintEl = document.getElementById('hint'), tagEl = document.getElementById('tag');
    document.body.classList.add('m3-on');
    const fresh = !window.SE_RETURN, q = new URLSearchParams(fresh ? location.search : '');
    let vk = cfg.views[q.get('view')] ? q.get('view') : cfg.order[0];
    const st = { dead: false, hidden: document.hidden, fps: 0, frames: 0, ft: [], dragging: false };
    let THREE = null, R3 = null, K = null, err = null, ready = false, panelOpen = q.get('notes') !== '0', panelSec = 'look', view = null, last = performance.now();
    const built = {}, cam = {}, goal = {};
    const el = (tag, cls, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; (parent || wrap).appendChild(e); return e; };

    // toolbar: row of sub-view buttons, then the view's own controls, then Reset / Notes / Scale
    const viewRow = document.createElement('div'); viewRow.className = 'm3-views'; viewRow.setAttribute('role', 'group'); viewRow.setAttribute('aria-label', cfg.title + ' parts'); ctr.appendChild(viewRow);
    const vBtns = cfg.order.map(k => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn m3-v'; b.dataset.v = k; b.textContent = cfg.views[k].b; b.setAttribute('aria-label', cfg.views[k].name); b.onclick = () => setView(k); viewRow.appendChild(b); return b; });
    const bar = document.createElement('span'); bar.className = 'm3-bar'; ctr.appendChild(bar);
    const resetB = btn('↺ Reset view', () => { if (view) Object.assign(goal, view.home); }, 'm3-reset');
    const notesB = btn('📖 Notes', () => { panelOpen = !panelOpen; if (!panelOpen && window.M3DSay) M3DSay.stop(); panel.show(); layout(); }, 'm3-notes');
    const ui = {
      btn(txt, fn, cls) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ' + (cls || ''); b.textContent = txt; b.onclick = fn; bar.appendChild(b); return b; },
      slider(lbl, min, max, step, val, fn, aria) { const w = document.createElement('label'); w.className = 'ctl m3-ctl'; w.innerHTML = `<span>${lbl}</span>`; const i = document.createElement('input'); i.type = 'range'; Object.assign(i, { min, max, step, value: val }); if (aria) i.setAttribute('aria-label', aria); const o = document.createElement('output'); w.append(i, o); i.oninput = () => { const r = fn(+i.value); if (r != null) o.textContent = r; }; i.oninput(); bar.appendChild(w); w.input = i; w.set = v => { i.value = v; const r = fn(+i.value); if (r != null) o.textContent = r; }; return w; },
      toggle(b, on) { b.classList.toggle('on', !!on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); },
      toast: s => toast(s), notes: () => panel.render(true) };

    // overlays
    const canvas = document.createElement('canvas'); canvas.id = 'm3Canvas'; canvas.setAttribute('aria-label', 'Moving 3D picture: drag to turn, pinch to zoom, tap a label'); wrap.insertBefore(canvas, wrap.children[1]);
    const labBox = el('div', 'm3-labels'); labBox.setAttribute('aria-hidden', 'true');
    const readEl = el('div', 'm3-read'); readEl.setAttribute('aria-live', 'off');
    const insetEl = el('div', 'm3-inset'), insetC = el('canvas', '', insetEl), insetCap = el('div', 'm3-inset-cap', insetEl); insetEl.setAttribute('aria-hidden', 'true');
    const stripEl = el('div', 'm3-strip'), stripC = el('canvas', '', stripEl); stripEl.hidden = true;
    const hud = el('div', 'm3-hud'); // view-owned touch controls (joystick, jump) live here
    const fallback = el('div', 'm3-fallback'); fallback.hidden = true;

    // notes panel
    const panel = (() => { const p = el('div', 'lp m3-panel'); p.setAttribute('role', 'region'); p.setAttribute('aria-label', 'Notes');
      p.innerHTML = '<div class="lp-head"><div class="lp-title"><h2></h2><p></p></div><button class="lp-x" data-a="close" aria-label="Close notes">✕</button></div><div class="lp-tabs"></div><div class="lp-body"></div>';
      const h2 = p.querySelector('h2'), sub = p.querySelector('.lp-title p'), tabs = p.querySelector('.lp-tabs'), body = p.querySelector('.lp-body');
      p.querySelector('[data-a=close]').onclick = () => { panelOpen = false; if (window.M3DSay) M3DSay.stop(); show(); layout(); };
      p.addEventListener('pointerdown', e => e.stopPropagation());
      SECS.forEach(([k, nm]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.s = k; b.textContent = nm; b.onclick = () => { panelSec = k; render(true); body.scrollTop = 0; }; tabs.appendChild(b); });
      body.addEventListener('click', e => { const a = e.target.closest('[data-go]'); if (a) { e.preventDefault(); const [v, act] = a.dataset.go.split(':'); if (v && v !== vk) setView(v); if (act && view && view.act) view.act(act); } });
      let shown = '';
      function render(force) { const key = vk + panelSec; if (!force && key === shown) return; shown = key; const N = window.M3DNotes[cfg.key][vk] || {};
        h2.textContent = '📖 ' + cfg.views[vk].name; sub.textContent = cfg.title + ' · notes for grown-ups and kids'; if (window.M3DSay) M3DSay.mount(p.querySelector('.lp-title'), cfg.key, vk);
        [...tabs.querySelectorAll('button')].forEach(b => { b.classList.toggle('on', b.dataset.s === panelSec); b.setAttribute('aria-pressed', b.dataset.s === panelSec ? 'true' : 'false'); });
        body.innerHTML = (N[panelSec] || '') + (panelSec === 'src' && view && view.scale ? '<h3>✂️ What this picture simplifies</h3><ul class="m3-ln">' + view.scale.map(s => '<li>' + s + '</li>').join('') + '</ul>' : ''); }
      function show() { p.hidden = !panelOpen; ui.toggle(notesB, panelOpen); if (panelOpen) render(true); }
      function mode() { const r = wrap.getBoundingClientRect(), land = r.width > r.height * 1.05 && r.width > 760; p.classList.toggle('land', land); p.classList.toggle('port', !land); return land; }
      return { el: p, render, show, mode, open: () => !p.hidden };
    })();

    // layout: the free rectangle (left/top part of the stage the panel leaves open)
    const free = { w: 0, h: 0, right: 0, bottom: 0, strip: 0, land: true, inset: 0 };
    function layout() { const r = wrap.getBoundingClientRect(), land = panel.mode(), open = panel.open();
      const pw = open && land ? panel.el.offsetWidth + 16 : 0, ph = open && !land ? panel.el.offsetHeight + 16 : 0;
      const sh = view && view.strip && !stripEl.hidden ? (view.strip.h || 96) : 0;
      Object.assign(free, { w: r.width, h: r.height, right: pw, bottom: ph, strip: sh, land });
      Object.assign(stripEl.style, { right: (8 + pw) + 'px', bottom: (8 + ph) + 'px', height: sh + 'px' });
      const fw = r.width - pw, fh = r.height - ph, isz = Math.round(clamp(Math.min(fw, fh) * 0.24, 120, 190)); free.inset = isz;
      Object.assign(insetEl.style, { right: (8 + pw) + 'px', width: isz + 'px', height: (isz + 22) + 'px' }); insetEl.hidden = !(view && view.inset);
      readEl.style.maxWidth = Math.max(170, fw - (insetEl.hidden ? 0 : isz) - 36) + 'px';
      Object.assign(hud.style, { right: pw + 'px', bottom: (ph + sh) + 'px' });
      Object.assign(hintEl.style, { top: 'auto', bottom: (8 + ph + sh + 6) + 'px', right: (pw + 16) + 'px' });
      const d = Math.min(2, window.devicePixelRatio || 1);
      if (sh) { const cw = Math.round(stripEl.clientWidth), chh = Math.round(stripEl.clientHeight); if (stripC.width !== cw * d || stripC.height !== chh * d) { stripC.width = cw * d; stripC.height = chh * d; stripC.style.width = cw + 'px'; stripC.style.height = chh + 'px'; } }
      if (insetC.width !== isz * d) { insetC.width = insetC.height = isz * d; insetC.style.width = insetC.style.height = isz + 'px'; }
      if (R3) { const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height)); if (R3.renderer._w !== w || R3.renderer._h !== h) { R3.renderer.setSize(w, h, false); R3.renderer._w = w; R3.renderer._h = h; } } }

    // camera
    function placeCamera(camera, c, w, h) { const t = new THREE.Vector3(c.tx, c.ty, c.tz); const cp = Math.cos(c.ph);
      camera.position.set(t.x + c.d * cp * Math.sin(c.th), t.y + c.d * Math.sin(c.ph), t.z + c.d * cp * Math.cos(c.th)); camera.up.set(0, 1, 0); camera.lookAt(t);
      camera.aspect = w / h; // centre the picture in the free rectangle: shift the view instead of squeezing it
      camera.setViewOffset(w, h, free.right / 2, free.bottom / 2 + free.strip / 2, w, h); camera.updateProjectionMatrix(); }

    // gestures (same feel as Spacetime / Ice Age Clock)
    const ptrs = new Map(); let g2 = null, tapStart = null;
    const local = e => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); const p = local(e); ptrs.set(e.pointerId, p); st.dragging = true;
      if (ptrs.size === 1) tapStart = { ...p, t: performance.now(), moved: false }; else { tapStart = null; const [a, b] = [...ptrs.values()]; g2 = { d: Math.hypot(a.x - b.x, a.y - b.y), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, d0: goal.d }; }
      if (view && view.down) view.down(p); });
    canvas.addEventListener('pointermove', e => { if (!ptrs.has(e.pointerId)) return; const p = local(e), o = ptrs.get(e.pointerId); ptrs.set(e.pointerId, p); if (!view) return;
      if (ptrs.size === 1) { const dx = p.x - o.x, dy = p.y - o.y; if (tapStart && Math.hypot(p.x - tapStart.x, p.y - tapStart.y) > 8) tapStart.moved = true; if (view.drag && view.drag(dx, dy) === true) return; const s = 0.006 * (view.turn || 1); goal.th -= dx * s; goal.ph = clamp(goal.ph + dy * s, view.lim.phMin, view.lim.phMax); }
      else if (ptrs.size === 2 && g2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y), cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
        goal.d = clamp(g2.d0 * g2.d / Math.max(20, d), view.lim.dMin, view.lim.dMax); goal.ph = clamp(goal.ph + (cy - g2.cy) * 0.004, view.lim.phMin, view.lim.phMax); goal.th -= (cx - g2.cx) * 0.004; g2.cx = cx; g2.cy = cy; } });
    const end = e => { if (!ptrs.has(e.pointerId)) return; ptrs.delete(e.pointerId); if (ptrs.size < 2) g2 = null; if (ptrs.size === 0) st.dragging = false;
      if (e.type === 'pointerup' && tapStart && !tapStart.moved && performance.now() - tapStart.t < 400 && ptrs.size === 0) tap(local(e)); if (ptrs.size === 0) tapStart = null; if (view && view.up) view.up(); };
    canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('wheel', e => { e.preventDefault(); if (!view) return; goal.d = clamp(goal.d * Math.exp(e.deltaY * 0.0012), view.lim.dMin, view.lim.dMax); }, { passive: false });
    const onKey = e => { if (view && view.key && !e.target.closest('input,textarea')) { if (view.key(e, true)) e.preventDefault(); } }, onKeyUp = e => { if (view && view.key) view.key(e, false); };
    window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKeyUp);
    const onVis = () => { st.hidden = document.hidden; }; document.addEventListener('visibilitychange', onVis);

    // labels
    const pool = []; let labBoxes = [];
    function tap(p) { // nearest label within 34 px, else the view's own tap (raycast)
      let best = null, bd = 34; labBoxes.forEach(b => { const d = Math.hypot(clamp(p.x, b.x0, b.x1) - p.x, clamp(p.y, b.y0, b.y1) - p.y); if (d < bd) { bd = d; best = b; } });
      if (best && best.l.msg) { toast(best.l.msg); if (best.l.go && view.act) view.act(best.l.go); return; } if (best && best.l.go && view.act) { view.act(best.l.go); return; }
      if (view && view.onTap && R3) { const ndc = new THREE.Vector2((p.x / free.w) * 2 - 1, -(p.y / free.h) * 2 + 1); const rc = new THREE.Raycaster(); rc.setFromCamera(ndc, R3.camera); view.onTap(rc, p); } }
    const tmpV = () => new THREE.Vector3();
    let _v = null, _o = null;
    function labels() { if (!view || !view.labels) { pool.forEach(d => d.style.display = 'none'); labBoxes = []; return; }
      const list = view.labels(), camera = R3.camera; if (!_v) { _v = tmpV(); _o = tmpV(); } labBoxes = []; const placed = [];
      const fw = free.w - free.right, fh = free.h - free.bottom - free.strip; let i = 0;
      list.forEach(l => { if (l.hide) return; _v.copy(l.pos).project(camera); if (_v.z > 1 || _v.z < -1) return; const x = (_v.x + 1) / 2 * free.w, y = (1 - _v.y) / 2 * free.h;
        if (x < -40 || y < -20 || x > fw + 40 || y > fh + 20) return;
        if (l.occ) { const cp = camera.position, dir = _o.copy(l.pos).sub(cp), dl = dir.length(); dir.divideScalar(dl); let hid = false; for (const s of l.occ) { const oc = s.c.clone().sub(cp), tca = oc.dot(dir); if (tca < 0 || tca > dl) continue; const d2 = oc.lengthSq() - tca * tca; if (d2 < s.r * s.r * 0.98) { hid = true; break; } } if (hid) return; }
        const d = pool[i] || (pool[i] = el('div', 'st-label m3-lab', labBox)); i++; if (d._t !== l.txt) { d._t = l.txt; d.textContent = l.txt; } d.className = 'st-label m3-lab ' + (l.cls || ''); d.style.display = '';
        const w = d.offsetWidth || 60, h = d.offsetHeight || 20; let yy = y + (l.dy == null ? 10 : l.dy);
        for (let k = 0; k < 6; k++) { const hit = placed.find(b => Math.abs(b.x - x) < (b.w + w) / 2 && Math.abs(b.y - yy) < (b.h + h) / 2 - 2); if (!hit) break; yy = hit.y + (hit.h + h) / 2 + 1; }
        let xx = clamp(x, w / 2 + 4, fw - w / 2 - 4); placed.push({ x: xx, y: yy + h / 2, w, h });
        d.style.transform = `translate(${Math.round(xx - w / 2)}px,${Math.round(yy)}px)`; labBoxes.push({ x0: xx - w / 2, x1: xx + w / 2, y0: yy, y1: yy + h, l }); });
      for (; i < pool.length; i++) pool[i].style.display = 'none';
      if (L() && L().fadeHint) L().fadeHint(labBoxes); }

    // view switching
    function setView(k) { if (!cfg.views[k]) return; if (window.M3DSay) M3DSay.stop(); if (view && view.exit) view.exit(); vk = k; bar.innerHTML = ''; hud.innerHTML = '';
      vBtns.forEach(b => ui.toggle(b, b.dataset.v === k)); panelSec = 'look';
      const oldS = ctr.querySelector('.scale-wrap'); if (oldS) oldS.remove();
      if (cfg.views[k].legacy) { setLegacy(true); const before = new Set(ctr.children), lg = SCENES[cfg.views[k].legacy]();
        [...ctr.children].filter(n => !before.has(n)).forEach(n => bar.appendChild(n)); view = { legacy: lg, scale: cfg.views[k].scale };
        resetB.hidden = true; ctr.appendChild(resetB); ctr.appendChild(notesB); if (view.scale) scaleInfo(view.scale); layout(); panel.render(true); window.__m3.view = k; return; }
      setLegacy(false); resetB.hidden = false;
      if (!R3) { showFallback(); panel.render(true); return; }
      view = built[k] || (built[k] = cfg.views[k].make(K, ui, { hud, free, st, goal, cam, stripEl, stripC, insetC, insetCap, layout }));
      Object.assign(goal, view.home); Object.assign(cam, view.home);
      const cc = view.cam || {}; R3.camera.fov = cc.fov || 45; R3.camera.near = cc.near || 0.05; R3.camera.far = cc.far || 4000; R3.camera.updateProjectionMatrix();
      R3.renderer.shadowMap.enabled = !!view.shadows; if (view.tools) view.tools(); ctr.appendChild(resetB); ctr.appendChild(notesB);
      if (view.scale) scaleInfo(view.scale); tag('');
      hint(view.hint || 'Drag to turn · pinch to zoom · tap a label'); stripEl.hidden = !view.strip; insetCap.textContent = view.inset ? view.inset.cap || '' : ''; insetCap._t = null; { const g = insetC.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, insetC.width, insetC.height); }
      if (view.enter) view.enter(); layout(); panel.render(true); window.__m3.view = k; }

    // legacy views: an old 2D scene from index.html (SCENES[name]) drawn on #stage, sized to the space the notes panel leaves free
    const stage = document.getElementById('stage');
    function setLegacy(on) { canvas.style.display = on ? 'none' : ''; [labBox, readEl, hud].forEach(n => n.hidden = on); if (on) { stripEl.hidden = true; fallback.hidden = true; } else if (stage.style.width) { stage.style.width = stage.style.height = ''; window.resize && resize(); } }
    function fitStage() { const w = Math.round(free.w - free.right), h = Math.round(free.h - free.bottom); if (stage.style.width !== w + 'px' || stage.style.height !== h + 'px') { stage.style.width = w + 'px'; stage.style.height = h + 'px'; resize(); } }
    function showFallback() { fallback.hidden = false; canvas.style.display = 'none'; fallback.innerHTML = '<div class="m3-fb-card"><h3>' + cfg.views[vk].name + '</h3><p>' + esc(err ? 'The 3D picture could not start here (' + err + ').' : 'This device can’t show 3D pictures.') + ' The notes still work: tap 📖 Notes.</p></div>'; hint(''); }

    // test hook
    window.__m3 = { key: cfg.key, view: vk, setView: k => setView(k), st, cam, goal, ready: () => ready, err: () => err, fps: () => st.fps, views: cfg.order.slice(), V: () => view, info: () => R3 && R3.renderer.info.render };

    // start three
    if (webgl()) loadThree().then(T => { if (st.dead) return; THREE = T;
      try { const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75)); renderer.setClearColor(0x02030c, 1); renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.autoClear = false;
        const camera = new T.PerspectiveCamera(45, 1, 0.05, 4000); camera.layers.enableAll(); R3 = { renderer, camera }; K = makeKit(T, renderer); K.free = free; K.camera = camera; ready = true; layout(); setView(vk); }
      catch (e) { err = String(e && e.message || e); R3 = null; showFallback(); } }).catch(e => { err = String(e && e.message || e); showFallback(); });
    else showFallback();
    panel.show(); vBtns.forEach(b => ui.toggle(b, b.dataset.v === vk)); ctr.appendChild(resetB); ctr.appendChild(notesB);

    let readKey = '';
    return {
      draw() { if (st.dead) return; const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now;
        st.ft.push(dt); if (st.ft.length > 60) st.ft.shift(); st.fps = st.ft.length / st.ft.reduce((a, b) => a + b, 0.0001);
        layout(); if (view && view.legacy) { insetEl.hidden = true; fitStage(); if (!st.hidden) view.legacy.draw(); tagEl.style.display = 'none'; /* its scale note lives in the ⓘ Scale chip */ return; }
        if (!R3 || !view || st.hidden) return;
        const k = 1 - Math.pow(0.0005, dt); for (const n of ['th', 'ph', 'd', 'tx', 'ty', 'tz']) cam[n] += (goal[n] - cam[n]) * k;
        view.update(dt, cam);
        const r = R3.renderer, w = free.w, h = free.h; placeCamera(R3.camera, cam, w, h); if (view.preRender) view.preRender(R3.camera);
        r.setScissorTest(false); r.setViewport(0, 0, w, h); r.clear(); r.render(view.scene, R3.camera);
        if (view.inset && view.inset.render && !insetEl.hidden) { const s = free.inset, x = w - free.right - 8 - s, y = h - 12 - s; r.setScissorTest(true); r.setScissor(x, y, s, s); r.setViewport(x, y, s, s); r.clear(); view.inset.render(r, s); r.setScissorTest(false); r.setViewport(0, 0, w, h); }
        if (view.inset && view.inset.draw && !insetEl.hidden) { const d = Math.min(2, window.devicePixelRatio || 1), s = free.inset, g = insetC.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, s, s); view.inset.draw(g, s); }
        if (view.inset && view.inset.cap && typeof view.inset.cap === 'function') { const c = view.inset.cap(); if (insetCap._t !== c) { insetCap._t = c; insetCap.textContent = c; } }
        if (view.strip && !stripEl.hidden) { const d = Math.min(2, window.devicePixelRatio || 1), g = stripC.getContext('2d'), sw = stripC.width / d, shh = stripC.height / d; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, sw, shh); view.strip.draw(g, sw, shh); }
        labels(); const html = view.read ? view.read() : ''; if (html !== readKey) { readKey = html; readEl.innerHTML = html; } },
      down(p) { const l = view && view.legacy; if (l && l.down) l.down(p); }, drag(p, d) { const l = view && view.legacy; if (l && l.drag) l.drag(p, d); }, up(p) { const l = view && view.legacy; if (l && l.up) l.up(p); },
      leave() { st.dead = true; if (window.M3DSay) M3DSay.stop(); stage.style.width = stage.style.height = ''; resize(); if (view && view.exit) view.exit(); document.body.classList.remove('m3-on'); window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKeyUp); document.removeEventListener('visibilitychange', onVis);
        Object.assign(hintEl.style, { right: '', top: '', bottom: '', opacity: '' }); tagEl.style.right = ''; tagEl.style.bottom = '';
        Object.values(built).forEach(v => { try { if (v.dispose) v.dispose(); K.disposeTree(v.scene); if (v.inset && v.inset.scene) K.disposeTree(v.inset.scene); } catch (e) {} });
        if (K) K.disposeOwned(); if (R3) { R3.renderer.dispose(); try { R3.renderer.forceContextLoss(); } catch (e) {} }
        [canvas, labBox, readEl, insetEl, stripEl, hud, fallback, panel.el].forEach(n => n.remove()); window.__m3 = null; }
    };
  }

  /* lat/lon (degrees, east +) to a point on a three.js SphereGeometry of radius r (texture u = 0.5 at lon 0 faces +x, east is -z) */
  const ll = (lat, lon, r = 1) => { const u = (lon + 180) / 360 * Math.PI * 2, c = Math.cos(lat * D2R); return [-Math.cos(u) * c * r, Math.sin(lat * D2R) * r, Math.sin(u) * c * r]; };
  window.M3D = { ll, module, clamp, D2R, esc, rng, rr, webgl };
})();
