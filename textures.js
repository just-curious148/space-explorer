/* Planet pictures for Planet Lab + Spacetime.
   Earth: NASA Blue Marble (public domain, NASA Visible Earth / Goddard); Jupiter: Hubble OPAL 2015 global map (NASA/ESA, images.nasa.gov GSFC_20171208_Archive_e000537). Both shrunk to 512x256 in textures/.
   Everything else: drawn by this code at load time (procedural noise), colours picked to look like NASA spacecraft photos.
   They are artist-style maps, not real maps. Tex.get(key) -> equirectangular canvas; Tex.drawSphere() -> lit, spinning ball. */
(function (root) {
  'use strict';
  const TW = 512, TH = 256;
  // ---------- seeded Perlin noise (3D, so maps wrap around the sphere with no seam) ----------
  function makeNoise(seed) {
    const p = new Uint8Array(512); let s = seed >>> 0 || 1; const r = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
    const a = []; for (let i = 0; i < 256; i++) a[i] = i; for (let i = 255; i > 0; i--) { const j = (r() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; }
    for (let i = 0; i < 512; i++) p[i] = a[i & 255];
    const fade = t => t * t * t * (t * (t * 6 - 15) + 10), lerp = (t, a, b) => a + t * (b - a);
    const grad = (h, x, y, z) => { h &= 15; const u = h < 8 ? x : y, v = h < 4 ? y : (h === 12 || h === 14 ? x : z); return ((h & 1) ? -u : u) + ((h & 2) ? -v : v); };
    function n(x, y, z) {
      const X = Math.floor(x) & 255, Y = Math.floor(y) & 255, Z = Math.floor(z) & 255; x -= Math.floor(x); y -= Math.floor(y); z -= Math.floor(z);
      const u = fade(x), v = fade(y), w = fade(z), A = p[X] + Y, AA = p[A] + Z, AB = p[A + 1] + Z, B = p[X + 1] + Y, BA = p[B] + Z, BB = p[B + 1] + Z;
      return lerp(w, lerp(v, lerp(u, grad(p[AA], x, y, z), grad(p[BA], x - 1, y, z)), lerp(u, grad(p[AB], x, y - 1, z), grad(p[BB], x - 1, y - 1, z))),
        lerp(v, lerp(u, grad(p[AA + 1], x, y, z - 1), grad(p[BA + 1], x - 1, y, z - 1)), lerp(u, grad(p[AB + 1], x, y - 1, z - 1), grad(p[BB + 1], x - 1, y - 1, z - 1))));
    }
    n.fbm = (x, y, z, oct) => { let t = 0, a = 0.5, f = 1; for (let i = 0; i < oct; i++) { t += a * n(x * f, y * f, z * f); a *= 0.5; f *= 2.03; } return t; };
    n.rand = r; return n;
  }
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t;
  const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
  function mixC(c1, c2, t) { return [mix(c1[0], c2[0], t), mix(c1[1], c2[1], t), mix(c1[2], c2[2], t)]; }
  function palette(stops, t) { t = clamp(t, 0, 0.9999) * (stops.length - 1); const i = Math.floor(t); return mixC(stops[i], stops[i + 1], t - i); }
  // angular distance between two points on a unit sphere given as [x,y,z]
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  function sphPt(latDeg, lonDeg) { const la = latDeg * Math.PI / 180, lo = lonDeg * Math.PI / 180; return [Math.cos(la) * Math.cos(lo), Math.sin(la), Math.cos(la) * Math.sin(lo)]; }

  function craters(nz, count, minR, maxR) { const out = []; for (let i = 0; i < count; i++) { const z = nz.rand() * 2 - 1, th = nz.rand() * Math.PI * 2, rr = Math.sqrt(1 - z * z); out.push({ c: [rr * Math.cos(th), z, rr * Math.sin(th)], r: mix(minR, maxR, Math.pow(nz.rand(), 3)) }); } return out; }
  function craterShade(P, list) { let k = 0; for (const cr of list) { const d = Math.acos(clamp(dot3(P, cr.c), -1, 1)) / cr.r; if (d < 1.25) { if (d < 0.85) k -= 0.16 * (1 - d * 0.5); else if (d < 1.05) k += 0.14; else k += 0.05 * (1.25 - d) / 0.2; } } return k; }

  const STYLE = {
    sun(P, n) { const g = n.fbm(P[0] * 9, P[1] * 9, P[2] * 9, 4), h = n.fbm(P[0] * 2.5 + 7, P[1] * 2.5, P[2] * 2.5, 3);
      return palette([[255, 120, 20], [255, 170, 40], [255, 214, 90], [255, 240, 170]], 0.5 + g * 1.3 + h * 0.5); },
    mercury(P, n, ex) { const g = n.fbm(P[0] * 3, P[1] * 3, P[2] * 3, 5), f = n.fbm(P[0] * 12, P[1] * 12, P[2] * 12, 3);
      const b = clamp(0.52 + g * 0.35 + f * 0.12 + craterShade(P, ex.cr), 0.1, 1); return [b * 178, b * 168, b * 156]; },
    venus(P, n) { const w = n.fbm(P[0] * 2, P[1] * 2, P[2] * 2, 3); const t = n.fbm(P[0] * 1.5 + w * 1.8, P[1] * 6 + w * 2, P[2] * 1.5, 5);
      return palette([[176, 120, 62], [214, 166, 98], [236, 204, 142], [248, 232, 190]], 0.52 + t * 1.2); },
    earth(P, n) { // fallback only (used until the NASA picture loads)
      const h = n.fbm(P[0] * 1.6, P[1] * 1.6, P[2] * 1.6, 6); if (Math.abs(P[1]) > 0.93) return [240, 245, 250];
      return h > 0.06 ? palette([[86, 120, 60], [140, 130, 80], [190, 170, 120]], (h - 0.06) * 4) : mixC([12, 40, 110], [30, 90, 160], clamp(1 + h * 4, 0, 1)); },
    mars(P, n) { const lat = Math.asin(P[1]) * 180 / Math.PI, g = n.fbm(P[0] * 2.2, P[1] * 2.2, P[2] * 2.2, 6), f = n.fbm(P[0] * 9, P[1] * 9, P[2] * 9, 3);
      let c = palette([[96, 52, 34], [150, 72, 40], [196, 104, 58], [222, 150, 100]], 0.62 + g * 1.4 + f * 0.25);
      const dark = smooth(0.05, 0.2, n.fbm(P[0] * 1.3 + 3, P[1] * 1.3, P[2] * 1.3, 4)) * smooth(55, 20, Math.abs(lat)); c = mixC(c, [88, 56, 42], dark * 0.6);
      const capEdge = (lat > 0 ? 78 : -80) + f * 10; const cap = lat > 0 ? smooth(capEdge - 3, capEdge + 3, lat) : smooth(-capEdge - 3, -capEdge + 3, -lat);
      return mixC(c, [244, 240, 236], cap); },
    jupiter(P, n, ex) { const lat = Math.asin(P[1]); const warp = n.fbm(P[0] * 4, P[1] * 4, P[2] * 4, 4) * 0.12 + n.fbm(P[0] * 14, P[1] * 3, P[2] * 14, 3) * 0.03;
      const L = lat + warp; const band = Math.sin(L * 15) * 0.5 + Math.sin(L * 7 + 1) * 0.35 + Math.sin(L * 31) * 0.15;
      let c = palette([[150, 100, 72], [196, 150, 112], [226, 204, 172], [246, 238, 222]], 0.5 + band * 0.55);
      c = mixC(c, [180, 168, 160], smooth(0.85, 1.3, Math.abs(lat)) * 0.7);
      const d = Math.acos(clamp(dot3(P, ex.grs), -1, 1)); const e = ex.grsShape(P); // Great Red Spot
      if (e < 1.4) { const sw = n(P[0] * 30, P[1] * 30, P[2] * 30) * 0.15; c = mixC(c, e < 1 ? [196, 98, 66] : [240, 220, 196], (e < 1 ? smooth(1, 0.55, e + sw) : smooth(1.4, 1.05, e) * 0.6)); }
      return c; },
    saturn(P, n) { const lat = Math.asin(P[1]); const w = n.fbm(P[0] * 3, P[1] * 3, P[2] * 3, 3) * 0.05; const L = lat + w;
      const band = Math.sin(L * 18) * 0.4 + Math.sin(L * 7 + 0.5) * 0.4 + Math.sin(L * 41) * 0.2;
      let c = palette([[190, 156, 104], [216, 188, 136], [234, 214, 166], [246, 232, 196]], 0.55 + band * 0.4);
      return mixC(c, [170, 168, 150], smooth(1.0, 1.45, Math.abs(lat)) * 0.7); },
    uranus(P, n) { const lat = Math.asin(P[1]); const b = Math.sin(lat * 12 + n.fbm(P[0] * 3, P[1] * 3, P[2] * 3, 3)) * 0.03 + n.fbm(P[0] * 5, P[1] * 5, P[2] * 5, 3) * 0.04;
      return mixC(mixC([150, 210, 220], [196, 236, 238], 0.5 + b * 4), [214, 242, 244], smooth(0.9, 1.4, lat) * 0.6); },
    // fallbacks only (used until the New Horizons maps load): Pluto tan with a pale heart, Charon grey with a reddish cap
    pluto(P, n, ex) { const g = n.fbm(P[0] * 3, P[1] * 3, P[2] * 3, 5), heart = ex.heart(P) < 1 ? 1 : 0;
      const c = palette([[120, 82, 60], [176, 132, 100], [214, 186, 156], [236, 222, 204]], 0.5 + g * 1.1); return heart ? [242, 232, 220] : c; },
    charon(P, n, ex) { const g = n.fbm(P[0] * 3, P[1] * 3, P[2] * 3, 5), b = clamp(0.58 + g * 0.3 + craterShade(P, ex.cr), 0.15, 1), cap = P[1] > 0.88 ? 1 : 0;
      return cap ? [b * 150, b * 96, b * 80] : [b * 178, b * 172, b * 166]; },
    moon(P, n, ex) { const g = n.fbm(P[0] * 2.2, P[1] * 2.2, P[2] * 2.2, 4), f = n.fbm(P[0] * 12, P[1] * 12, P[2] * 12, 3), mare = g > 0.12 ? 0.62 : 1;
      const b = clamp((0.62 + f * 0.12 + craterShade(P, ex.cr)) * mare, 0.12, 1); return [b * 196, b * 194, b * 190]; },
    neptune(P, n, ex) { const lat = Math.asin(P[1]); const w = n.fbm(P[0] * 3, P[1] * 3, P[2] * 3, 4);
      const band = Math.sin((lat + w * 0.08) * 14) * 0.5; let c = palette([[34, 62, 160], [50, 92, 200], [80, 130, 226]], 0.5 + band * 0.5 + w * 0.6);
      const ds = ex.gdsShape(P); if (ds < 1) c = mixC(c, [22, 36, 110], smooth(1, 0.5, ds));
      const streak = smooth(0.32, 0.45, n.fbm(P[0] * 6, P[1] * 22, P[2] * 6, 3)) * smooth(0.35, 0.2, Math.abs(Math.abs(lat) - 0.45)); c = mixC(c, [235, 242, 255], streak * 0.8);
      return c; }
  };
  const SEEDS = { sun: 3, mercury: 11, venus: 7, earth: 5, mars: 19, jupiter: 23, saturn: 29, uranus: 31, neptune: 37, pluto: 41, charon: 43, moon: 47 };
  function ellipseShape(lat, lon, dLat, dLon) { const c = sphPt(lat, lon); return P => { const la = Math.asin(P[1]) * 180 / Math.PI, lo = Math.atan2(P[2], P[0]) * 180 / Math.PI; let dl = lo - lon; dl = ((dl + 540) % 360) - 180; return Math.sqrt(Math.pow((la - lat) / dLat, 2) + Math.pow(dl / dLon, 2)); }; }

  const cache = {}, version = {}, pixels = {};
  function build(key) {
    const n = makeNoise(SEEDS[key] || 1), ex = {};
    if (key === 'mercury') ex.cr = craters(n, 140, 0.02, 0.22);
    if (key === 'charon' || key === 'moon') ex.cr = craters(n, 90, 0.02, 0.18);
    if (key === 'pluto') ex.heart = ellipseShape(5, 175, 22, 20);
    if (key === 'jupiter') { ex.grs = sphPt(-22, 60); ex.grsShape = ellipseShape(-22, 60, 7, 14); }
    if (key === 'neptune') ex.gdsShape = ellipseShape(-20, -40, 6, 11);
    const cv = document.createElement('canvas'); cv.width = TW; cv.height = TH; const g = cv.getContext('2d'), im = g.createImageData(TW, TH), d = im.data, fn = STYLE[key];
    for (let y = 0; y < TH; y++) { const lat = (0.5 - (y + 0.5) / TH) * Math.PI, cl = Math.cos(lat), sl = Math.sin(lat);
      for (let x = 0; x < TW; x++) { const lon = ((x + 0.5) / TW) * Math.PI * 2 - Math.PI; const P = [cl * Math.cos(lon), sl, cl * Math.sin(lon)]; const c = fn(P, n, ex), o = (y * TW + x) * 4;
        d[o] = clamp(c[0], 0, 255); d[o + 1] = clamp(c[1], 0, 255); d[o + 2] = clamp(c[2], 0, 255); d[o + 3] = 255; } }
    g.putImageData(im, 0, 0); return cv;
  }
  const IMAGES = { earth: 'textures/earth-bluemarble-512.jpg', jupiter: 'textures/jupiter-hubble-512.jpg', pluto: 'textures/pluto-newhorizons-512.jpg', charon: 'textures/charon-newhorizons-512.jpg' };
  function get(key) {
    if (!cache[key]) { cache[key] = build(key); version[key] = 1;
      if (IMAGES[key] && typeof Image !== 'undefined') { const img = new Image(); img.onload = () => { const cv = document.createElement('canvas'); cv.width = TW; cv.height = TH; cv.getContext('2d').drawImage(img, 0, 0, TW, TH); cache[key] = cv; delete pixels[key]; version[key]++; listeners.forEach(f => f(key)); }; img.src = IMAGES[key]; } }
    return cache[key];
  }
  const listeners = []; function onUpdate(f) { listeners.push(f); }
  function px(key) { if (!pixels[key] || pixels[key].v !== version[key]) { const cv = get(key); pixels[key] = { v: version[key], d: cv.getContext('2d').getImageData(0, 0, TW, TH).data }; } return pixels[key].d; }

  // ---------- lit spinning ball on a 2D canvas ----------
  const ATMO = { earth: [120, 180, 255, 0.55], venus: [255, 230, 170, 0.45], uranus: [170, 240, 245, 0.4], neptune: [110, 150, 255, 0.45], mars: [255, 170, 130, 0.18], jupiter: [255, 240, 220, 0.12], saturn: [255, 240, 210, 0.12] };
  const LIMB = { jupiter: 0.35, saturn: 0.35, uranus: 0.3, neptune: 0.3, venus: 0.25, sun: 0.55 };
  const scratch = {};
  const FLAT = { sun: '#ffb030', mercury: '#9a948c', venus: '#e0c088', earth: '#3a70c0', mars: '#c0643a', jupiter: '#d8b890', saturn: '#e0c890', uranus: '#a8dce4', neptune: '#3c64c8', pluto: '#d2b49a', charon: '#a39c96', moon: '#a8a6a2' };
  let warmQ = []; function warm(keys) { warmQ = warmQ.concat(keys.filter(k => !cache[k] && warmQ.indexOf(k) < 0)); const step = () => { const k = warmQ.shift(); if (!k) return; if (!cache[k]) get(k); setTimeout(step, 16); }; setTimeout(step, 0); }
  function drawSphere(ctx, key, x, y, r, o) {
    if (!cache[key]) { if (warmQ.indexOf(key) < 0) warm([key]); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = FLAT[key] || '#888'; ctx.fill(); return; }
    o = o || {}; const dpr = o.dpr || 1, R = Math.max(2, Math.round(r * dpr)), D = R * 2 + 2;
    let s = scratch[D]; if (!s) { const cv = document.createElement('canvas'); cv.width = cv.height = D; const g = cv.getContext('2d'); s = scratch[D] = { cv, g, im: g.createImageData(D, D) }; }
    const T = px(key), d = s.im.data, rot = o.rot || 0, emissive = key === 'sun';
    let lx = 0, ly = 0, lz = 1; if (o.light != null) { lx = Math.cos(o.light); ly = Math.sin(o.light); lz = o.lz != null ? o.lz : 0.3; const m = Math.hypot(lx, ly, lz); lx /= m; ly /= m; lz /= m; }
    const amb = o.ambient != null ? o.ambient : 0.07, atmo = ATMO[key], limb = LIMB[key] || 0.15, tilt = o.tilt || 0, ct = Math.cos(tilt), st = Math.sin(tilt);
    for (let j = 0; j < D; j++) for (let i = 0; i < D; i++) {
      const o4 = (j * D + i) * 4, dx = (i + 0.5 - R - 1) / R, dy = (j + 0.5 - R - 1) / R, rr = dx * dx + dy * dy;
      if (rr > 1 + 2.2 / R) { d[o4 + 3] = 0; continue; }
      const edge = clamp((1 - Math.sqrt(rr)) * R + 0.5, 0, 1), q = Math.min(rr, 1), nz = Math.sqrt(1 - q);
      // tilt the spin axis in the picture plane
      const tx = dx * ct + dy * st, ty = -dx * st + dy * ct;
      const lon = Math.atan2(tx, nz) + rot, lat = Math.asin(clamp(-ty, -1, 1));
      let u = (lon / (2 * Math.PI) + 0.5) % 1; if (u < 0) u += 1; const v = clamp(0.5 - lat / Math.PI, 0, 0.9999);
      const t4 = ((v * TH | 0) * TW + (u * TW | 0)) * 4; let rC = T[t4], gC = T[t4 + 1], bC = T[t4 + 2];
      const lim = 1 - limb + limb * Math.sqrt(nz);
      if (emissive) { rC *= lim; gC *= lim; bC *= lim; }
      else {
        const lam = dx * lx + dy * ly + nz * lz, lit = amb + (1 - amb) * smooth(-0.08, 0.35, lam) * Math.max(0.25, Math.min(1, lam + 0.45));
        rC *= lit * lim; gC *= lit * lim; bC *= lit * lim;
        if (atmo) { const rim = Math.pow(1 - nz, 2.5) * atmo[3] * smooth(-0.25, 0.4, lam); rC += (atmo[0] - rC) * rim; gC += (atmo[1] - gC) * rim; bC += (atmo[2] - bC) * rim; }
      }
      d[o4] = rC; d[o4 + 1] = gC; d[o4 + 2] = bC; d[o4 + 3] = 255 * edge;
    }
    s.g.putImageData(s.im, 0, 0); ctx.drawImage(s.cv, 0, 0, D, D, x - (R + 1) / dpr, y - (R + 1) / dpr, D / dpr, D / dpr);
  }

  // Saturn's rings: brightness/opacity by distance (in Saturn radii 1.24 .. 2.27): C ring, B ring, Cassini Division, A ring, Encke Gap.
  const RING_IN = 1.24, RING_OUT = 2.27;
  function ringAlpha(rS) { if (rS < 1.24 || rS > 2.27) return 0; if (rS < 1.53) return 0.18; if (rS < 1.95) return 0.85 - (rS - 1.53) * 0.4; if (rS < 2.03) return 0.06; if (rS > 2.21 && rS < 2.225) return 0.05; return 0.55; }
  // v5: Jupiter, Uranus and Neptune rings too. Their bands [inner, outer, alpha] (in planet radii) come from PlanetData (NSSDCA ring sheets).
  // Saturn keeps its hand-tuned ringAlpha above. Faint dark rings are drawn brighter than real so a kid can see them (said in the ⓘ note).
  const RING_KEYS = ['jupiter', 'saturn', 'uranus', 'neptune'];
  function profile(key) {
    key = key || 'saturn';
    if (key === 'saturn') return { inn: RING_IN, out: RING_OUT, col: [226, 204, 160], alpha: ringAlpha };
    const PD = root.PlanetData, b = PD && PD.PLANETS.filter(q => q.key === key)[0], R = b && b.rings; if (!R) return null;
    const inn = R.bands[0][0], out = R.bands[R.bands.length - 1][1];
    return { inn, out, col: R.col, bands: R.bands, alpha: rS => { let a = 0; for (const q of R.bands) if (rS >= q[0] && rS <= q[1]) a = Math.max(a, q[2]); return a; } };
  }
  const ringCv = {};
  function ring(key) { key = key || 'saturn'; if (ringCv[key]) return ringCv[key]; const P = profile(key); if (!P) return null;
    const cv = ringCv[key] = document.createElement('canvas'); cv.width = 256; cv.height = 4; const g = cv.getContext('2d'), im = g.createImageData(256, 4), [cr, cg, cb] = P.col;
    for (let i = 0; i < 256; i++) { const r0 = P.inn + (P.out - P.inn) * i / 256, r1 = P.inn + (P.out - P.inn) * (i + 1) / 256, sh = 0.8 + 0.2 * Math.sin(i * 0.9) * Math.sin(i * 0.23);
      // narrow rings (Uranus, Neptune) can be thinner than one texel: take the brightest band touching this texel
      let a = P.bands ? 0 : P.alpha((r0 + r1) / 2); if (P.bands) for (const q of P.bands) if (q[1] >= r0 && q[0] <= r1) a = Math.max(a, q[2]);
      for (let j = 0; j < 4; j++) { const o = (j * 256 + i) * 4; im.data[o] = cr * sh; im.data[o + 1] = cg * sh; im.data[o + 2] = cb * sh; im.data[o + 3] = 255 * a; } }
    g.putImageData(im, 0, 0); return cv; }
  // draw the back (half=0) or front (half=1) of the rings around a ball of radius r. squash = how flat the ring ellipse looks.
  function drawRings(ctx, x, y, r, half, squash, angle, key) {
    const P = profile(key); if (!P) return; const [cr, cg, cb] = P.col, M = P.out + 0.3;
    squash = squash || 0.32; ctx.save(); ctx.translate(x, y); ctx.rotate(angle || 0); ctx.beginPath(); if (half === 0) ctx.rect(-r * M, -r * M, r * 2 * M, r * M); else ctx.rect(-r * M, 0, r * 2 * M, r * M); ctx.clip();
    ctx.scale(1, squash); const k2 = half === 0 ? 0.8 : 1;
    if (P.bands) { for (const q of P.bands) { ctx.beginPath(); ctx.arc(0, 0, (q[0] + q[1]) / 2 * r, 0, Math.PI * 2); ctx.lineWidth = Math.max((q[1] - q[0]) * r, 1.1); ctx.strokeStyle = `rgba(${cr},${cg},${cb},${q[2] * k2})`; ctx.stroke(); } }
    else { const steps = 48;
      for (let k = 0; k < steps; k++) { const rS = P.inn + (P.out - P.inn) * (k + 0.5) / steps, a = P.alpha(rS); if (a < 0.02) continue;
        ctx.beginPath(); ctx.arc(0, 0, rS * r, 0, Math.PI * 2); ctx.lineWidth = (P.out - P.inn) / steps * r + 0.6; ctx.strokeStyle = `rgba(${cr},${cg},${cb},${a * k2})`; ctx.stroke(); } }
    ctx.restore();
  }
  // how far out the drawn rings reach (planet radii), and a ring angle that follows the planet's tilt (Uranus: nearly upright)
  const ringOut = key => { const P = profile(key); return P ? P.out : 0; };
  root.Tex = { get, warm, has: k => !!cache[k], drawSphere, drawRings, ring, ringOut, RING_KEYS, ringProfile: profile, onUpdate, version: k => version[k] || 0, RING_IN, RING_OUT,
    CREDIT: 'Earth map: NASA Blue Marble (public domain, NASA Visible Earth). Jupiter map: Hubble OPAL 2015 (NASA/ESA/Goddard/UC Berkeley/JPL-Caltech/STScI). Other planet maps are drawn by this app\'s code, with colours matched to NASA spacecraft photos. They are artist maps, not real maps.' };
})(typeof window !== 'undefined' ? window : this);
