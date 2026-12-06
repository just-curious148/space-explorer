/* Space Explorer physics core. Units: AU, solar masses (Msun), days. Shared by index.html and tests. */
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(); else root.Physics = factory(); })(this, function () {
  'use strict';
  var G = 2.959122082855911e-4;          // Gaussian k^2, AU^3 / (Msun day^2)
  var DEG = Math.PI / 180;
  var R_SUN_AU = 0.0046505;              // true solar radius in AU
  var TILT = 23.44;                      // Earth's axial tilt, degrees
  var SYNODIC = 29.530589;               // days, new Moon to new Moon
  var SIDEREAL_DAY = 0.99726958;         // days, one true spin
  var YEAR = 365.256363;                 // sidereal year, days
  // a [AU], e, mass [Msun], longitude of perihelion [deg], real sidereal period [d], radius [km]
  var PLANETS = [
    { name: 'Mercury', a: 0.387098, e: 0.205630, m: 1.6601e-7, w: 77.46,  T: 87.969,   rkm: 2440,  color: '#b9a99a' },
    { name: 'Venus',   a: 0.723332, e: 0.006772, m: 2.4478e-6, w: 131.6,  T: 224.701,  rkm: 6052,  color: '#f2c879' },
    { name: 'Earth',   a: 1.000001, e: 0.016709, m: 3.0404e-6, w: 102.9,  T: 365.256,  rkm: 6371,  color: '#4aa3ff' }, // Earth+Moon mass
    { name: 'Mars',    a: 1.523679, e: 0.093400, m: 3.2272e-7, w: 336.0,  T: 686.980,  rkm: 3390,  color: '#ff6a3d' },
    { name: 'Jupiter', a: 5.204400, e: 0.048900, m: 9.5479e-4, w: 14.73,  T: 4332.59,  rkm: 69911, color: '#e0b08a' },
    { name: 'Saturn',  a: 9.582600, e: 0.056500, m: 2.8589e-4, w: 92.43,  T: 10759.22, rkm: 58232, color: '#f0d9a0' },
    { name: 'Uranus',  a: 19.21840, e: 0.046381, m: 4.3662e-5, w: 170.96, T: 30688.5,  rkm: 25362, color: '#9fe7f0' },
    { name: 'Neptune', a: 30.07000, e: 0.008678, m: 5.1514e-5, w: 44.97,  T: 60190.0,  rkm: 24622, color: '#5b7cff' }
  ];

  function body(name, m, x, y, vx, vy, extra) { var b = { name: name, m: m, x: x, y: y, vx: vx, vy: vy, ax: 0, ay: 0 }; for (var k in extra || {}) b[k] = extra[k]; return b; }

  // Planet starts at perihelion with vis-viva speed (two-body with Sun+planet mass).
  function makeSolarSystem(sunMass) {
    sunMass = sunMass || 1;
    var bodies = [body('Sun', sunMass, 0, 0, 0, 0, { color: '#ffd23f', rkm: 695700 })];
    PLANETS.forEach(function (p) {
      var rp = p.a * (1 - p.e), v = Math.sqrt(G * (sunMass + p.m) * (1 + p.e) / rp), th = p.w * DEG;
      bodies.push(body(p.name, p.m, rp * Math.cos(th), rp * Math.sin(th), -v * Math.sin(th), v * Math.cos(th), { color: p.color, rkm: p.rkm, a: p.a, e: p.e, Treal: p.T }));
    });
    toBarycentre(bodies);
    return { bodies: bodies, t: 0 };
  }
  function toBarycentre(bs) {
    var M = 0, px = 0, py = 0, cx = 0, cy = 0;
    bs.forEach(function (b) { M += b.m; px += b.m * b.vx; py += b.m * b.vy; cx += b.m * b.x; cy += b.m * b.y; });
    bs.forEach(function (b) { b.vx -= px / M; b.vy -= py / M; b.x -= cx / M; b.y -= cy / M; });
  }
  function accel(bs) {
    var n = bs.length, i, j;
    for (i = 0; i < n; i++) { bs[i].ax = 0; bs[i].ay = 0; }
    for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) {
      var a = bs[i], b = bs[j], dx = b.x - a.x, dy = b.y - a.y, r2 = dx * dx + dy * dy, inv = 1 / (r2 * Math.sqrt(r2));
      a.ax += G * b.m * dx * inv; a.ay += G * b.m * dy * inv; b.ax -= G * a.m * dx * inv; b.ay -= G * a.m * dy * inv;
    }
  }
  // Velocity Verlet (kick-drift-kick). Assumes accelerations are current on entry.
  function verletStep(sys, dt) {
    var bs = sys.bodies, i, b;
    for (i = 0; i < bs.length; i++) { b = bs[i]; b.vx += 0.5 * dt * b.ax; b.vy += 0.5 * dt * b.ay; b.x += dt * b.vx; b.y += dt * b.vy; }
    accel(bs);
    for (i = 0; i < bs.length; i++) { b = bs[i]; b.vx += 0.5 * dt * b.ax; b.vy += 0.5 * dt * b.ay; }
    sys.t += dt;
  }
  function init(sys) { accel(sys.bodies); return sys; }
  function energy(bs) {
    var K = 0, U = 0;
    for (var i = 0; i < bs.length; i++) { K += 0.5 * bs[i].m * (bs[i].vx * bs[i].vx + bs[i].vy * bs[i].vy);
      for (var j = i + 1; j < bs.length; j++) U -= G * bs[i].m * bs[j].m / Math.hypot(bs[j].x - bs[i].x, bs[j].y - bs[i].y); }
    return K + U;
  }
  function angMom(bs) { var L = 0; bs.forEach(function (b) { L += b.m * (b.x * b.vy - b.y * b.vx); }); return L; }

  // ---- Launch playground: Sun + one body. Adaptive sub-steps so close passes resolve. ----
  function makeLaunch(sunMass, bodyMass, r0, vx, vy) {
    var sys = { bodies: [body('Sun', sunMass, 0, 0, 0, 0), body('You', bodyMass, r0, 0, vx, vy)], t: 0, status: 'flying', minR: r0 };
    toBarycentre(sys.bodies); return init(sys);
  }
  function relState(sys) { var s = sys.bodies[0], p = sys.bodies[1]; var dx = p.x - s.x, dy = p.y - s.y, dvx = p.vx - s.vx, dvy = p.vy - s.vy, r = Math.hypot(dx, dy);
    var mu = G * (s.m + p.m), eps = 0.5 * (dvx * dvx + dvy * dvy) - mu / r; return { r: r, eps: eps, mu: mu, dx: dx, dy: dy, dvx: dvx, dvy: dvy }; }
  // Advance launch system by `days`; returns status 'flying' | 'crash' | 'escape'.
  function launchAdvance(sys, days, escapeR) {
    escapeR = escapeR || 60; var done = 0;
    while (done < days && sys.status === 'flying') {
      var st = relState(sys), dt = Math.min(1, days - done, 0.01 * Math.pow(st.r, 1.5) / Math.sqrt(st.mu));
      dt = Math.max(dt, 1e-7);
      var bx = st.dx, by = st.dy; verletStep(sys, dt); done += dt;
      var n = relState(sys);
      // closest approach of the straight segment between steps (catch fast plunges)
      var ex = n.dx - bx, ey = n.dy - by, L2 = ex * ex + ey * ey, u = L2 > 0 ? Math.max(0, Math.min(1, -(bx * ex + by * ey) / L2)) : 0;
      var rmin = Math.hypot(bx + u * ex, by + u * ey); sys.minR = Math.min(sys.minR, rmin, n.r);
      if (rmin <= R_SUN_AU * Math.cbrt(sys.bodies[0].m)) sys.status = 'crash';
      else if (n.eps > 0 && n.r > escapeR) sys.status = 'escape';
    }
    return sys.status;
  }
  function circularSpeed(M, r) { return Math.sqrt(G * M / r); }
  function escapeSpeed(M, r) { return Math.sqrt(2 * G * M / r); }

  // ---- Sky helpers (true geometry, simple models) ----
  // dayOfYear: 0 = March equinox. Solar ecliptic longitude from Earth's real orbit (eccentric): uses mean + equation of centre.
  function trueAnomalyFromEquinoxDays(d) {
    var Mp = 2 * Math.PI * (d + 365.256363 - 77) / 365.256363; // mean anomaly; perihelion ~Jan 3, ~77 d before the March equinox
    var e = 0.016709; return Mp + (2 * e - e * e * e / 4) * Math.sin(Mp) + 1.25 * e * e * Math.sin(2 * Mp);
  }
  function solarLongitude(daysSinceEquinox) {
    var lon = trueAnomalyFromEquinoxDays(daysSinceEquinox) - trueAnomalyFromEquinoxDays(0);
    return ((lon % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  }
  function declination(daysSinceEquinox) { return Math.asin(Math.sin(TILT * DEG) * Math.sin(solarLongitude(daysSinceEquinox))) / DEG; }
  function noonSunHeight(latDeg, decDeg) { return 90 - Math.abs(latDeg - decDeg); }
  function dayLengthHours(latDeg, decDeg) { var c = -Math.tan(latDeg * DEG) * Math.tan(decDeg * DEG); if (c <= -1) return 24; if (c >= 1) return 0; return 24 * Math.acos(c) / Math.PI; }
  // Moon: phase angle grows 360 deg per synodic month. Elongation e (deg): 0 new, 180 full.
  function moonElongation(days) { return ((days / SYNODIC) * 360) % 360; }
  function illuminatedFraction(elongDeg) { return (1 - Math.cos(elongDeg * DEG)) / 2; }
  function phaseName(elongDeg) { var n = ['New Moon', 'Growing crescent', 'Half Moon (first)', 'Growing gibbous', 'Full Moon', 'Shrinking gibbous', 'Half Moon (last)', 'Shrinking crescent']; return n[Math.round(elongDeg / 45) % 8]; }

  return { G: G, DEG: DEG, R_SUN_AU: R_SUN_AU, TILT: TILT, SYNODIC: SYNODIC, SIDEREAL_DAY: SIDEREAL_DAY, YEAR: YEAR, PLANETS: PLANETS,
    makeSolarSystem: makeSolarSystem, init: init, verletStep: verletStep, accel: accel, energy: energy, angMom: angMom,
    makeLaunch: makeLaunch, launchAdvance: launchAdvance, relState: relState, circularSpeed: circularSpeed, escapeSpeed: escapeSpeed,
    solarLongitude: solarLongitude, declination: declination, noonSunHeight: noonSunHeight, dayLengthHours: dayLengthHours,
    moonElongation: moonElongation, illuminatedFraction: illuminatedFraction, phaseName: phaseName };
});
