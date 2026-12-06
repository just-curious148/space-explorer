// Headless physics checks. Uses the exact same physics.js the page loads.
const P = require('../physics.js'), fs = require('fs'), path = require('path');
const out = []; let fails = 0; const log = s => { out.push(s); console.log(s); };
const verdict = (ok, name, detail) => { if (!ok) fails++; log(`${ok ? 'PASS' : 'FAIL'}  ${name}: ${detail}`); };
log(`Space Explorer physics checks — ${new Date().toISOString()}`); log('Integrator: velocity Verlet, dt = 0.25 day, 9 bodies (Sun + 8 planets), units AU / Msun / day\n');

const dt = 0.25, DAYS = 125000; // ~342 Earth orbits, ~2 Neptune orbits
const sys = P.init(P.makeSolarSystem(1)); const bs = sys.bodies;
const E0 = P.energy(bs), L0 = P.angMom(bs); let maxdE = 0, maxdL = 0;
// Inner planets: angle measured around the Sun. Giants (Jupiter+): around the system barycentre (origin),
// because Jupiter makes the Sun wobble and the heliocentric angle of distant planets picks up that wobble.
const cen = i => i >= 5 ? { x: 0, y: 0 } : bs[0];
const tr = bs.slice(1).map((b, j) => ({ prev: Math.atan2(b.y - cen(j + 1).y, b.x - cen(j + 1).x), acc: 0, turns: 0, tLast: 0, rmin: 1e9, rmax: 0 }));
const steps = Math.round(DAYS / dt); const t0 = Date.now();
for (let s = 1; s <= steps; s++) {
  P.verletStep(sys, dt);
  for (let i = 1; i < bs.length; i++) {
    const k = tr[i - 1], c = cen(i), ang = Math.atan2(bs[i].y - c.y, bs[i].x - c.x);
    const rr = Math.hypot(bs[i].x - c.x, bs[i].y - c.y); if (rr < k.rmin) k.rmin = rr; if (rr > k.rmax) k.rmax = rr;
    let d = ang - k.prev; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
    const before = k.acc; k.acc += d; k.prev = ang;
    if (Math.floor(k.acc / (2 * Math.PI)) > Math.floor(before / (2 * Math.PI))) { // crossed a full turn; interpolate
      const target = (k.turns + 1) * 2 * Math.PI; k.turns++; k.tLast = sys.t - dt + dt * (target - before) / (k.acc - before); }
  }
  if (s % 400 === 0) { maxdE = Math.max(maxdE, Math.abs((P.energy(bs) - E0) / E0)); maxdL = Math.max(maxdL, Math.abs((P.angMom(bs) - L0) / L0)); }
}
const earthOrbits = DAYS / 365.256;
log(`Ran ${DAYS} simulated days (${earthOrbits.toFixed(1)} Earth orbits) in ${((Date.now() - t0) / 1000).toFixed(1)} s wall time\n`);
verdict(maxdE < 1e-6, 'Energy conservation', `max |ΔE/E0| = ${maxdE.toExponential(2)} over ${earthOrbits.toFixed(0)} Earth orbits (tolerance 1e-6)`);
verdict(maxdL < 1e-10, 'Angular momentum conservation', `max |ΔL/L0| = ${maxdL.toExponential(2)} (tolerance 1e-10)`);
log('');
log('T²/a³ uses the sim\'s own measured a = (r_min + r_max)/2 and the sim\'s period, scaled by (M☉+m) so the ideal value is exactly 1.');
log('Planet     sim period (d)   real (d)    error    turns   a_sim (AU)  T²(M☉+m)/a³ (yr²/AU³)');
const k3 = [];
bs.slice(1).forEach((b, i) => {
  const k = tr[i], T = k.tLast / k.turns, err = (T - b.Treal) / b.Treal, as = (k.rmin + k.rmax) / 2, ratio = Math.pow(T / 365.256363, 2) * (1 + b.m) / Math.pow(as, 3); k3.push(ratio);
  log(`${b.name.padEnd(9)} ${T.toFixed(3).padStart(14)} ${b.Treal.toFixed(3).padStart(10)} ${(err * 100).toFixed(3).padStart(7)}%  ${String(k.turns).padStart(5)}   ${as.toFixed(4).padStart(9)}   ${ratio.toFixed(5)}`);
  b._err = err; b._T = T;
});
log('');
log('Tolerance: 0.5% for Mercury–Saturn; 1.5% for Uranus/Neptune, where only 2–4 orbits fit in the run and the giant planets tug each other');
log('(the real long-term average periods come from the real starting positions, which this sim does not use).');
bs.slice(1).forEach((b, i) => { const tol = i >= 6 ? 0.015 : 0.005; verdict(Math.abs(b._err) < tol, `Period ${b.name}`, `${b._T.toFixed(2)} d vs real ${b.Treal} d (${(b._err * 100).toFixed(3)}%, tolerance ${tol * 100}%)`); });
const mean = k3.reduce((a, b) => a + b) / k3.length, spread = (Math.max(...k3) - Math.min(...k3)) / mean;
verdict(spread < 0.01, "Kepler's third law", `T²/a³ ranges ${Math.min(...k3).toFixed(5)}–${Math.max(...k3).toFixed(5)} yr²/AU³, mean ${mean.toFixed(5)}, spread ${(spread * 100).toFixed(3)}% (tolerance 1%)`);
log('');
// Escape / crash / bound
const vc = P.circularSpeed(1, 1), ve = P.escapeSpeed(1, 1), m = 3e-6;
let s1 = P.makeLaunch(1, m, 1, 0, 1.05 * ve), st1 = P.launchAdvance(s1, 100000);
verdict(st1 === 'escape', 'Escape case (1.05 × escape speed at 1 AU)', `status=${st1} after ${s1.t.toFixed(0)} d, specific energy ${P.relState(s1).eps.toExponential(3)} > 0`);
let s2 = P.makeLaunch(1, m, 1, 0, 0.02 * vc), st2 = P.launchAdvance(s2, 2000);
verdict(st2 === 'crash', 'Crash case (0.02 × circular speed at 1 AU)', `status=${st2} after ${s2.t.toFixed(2)} d, closest ${s2.minR.toExponential(3)} AU ≤ R_sun ${P.R_SUN_AU} AU`);
let s3 = P.makeLaunch(1, m, 1, 0, vc), st3 = P.launchAdvance(s3, 3653);
verdict(st3 === 'flying', 'Bound control (circular speed, 10 yr)', `status=${st3}, r = ${P.relState(s3).r.toFixed(6)} AU`);
let s4 = P.makeLaunch(1, m, 1, 0, 0.95 * ve), st4 = P.launchAdvance(s4, 3653);
verdict(st4 === 'flying', 'Just-bound control (0.95 × escape speed, 10 yr)', `status=${st4}, eps=${P.relState(s4).eps.toExponential(3)} < 0`);
let s5 = P.makeLaunch(4, m, 1, 0, ve), st5 = P.launchAdvance(s5, 3653);
verdict(st5 === 'flying', 'Heavier Sun (4 M☉) captures a body at 1 M☉ escape speed', `status=${st5}`);
log('');
// Sky helpers
let decJun = -99, decDec = 99; for (let d = 0; d < 366; d += 0.05) { const v = P.declination(d); decJun = Math.max(decJun, v); decDec = Math.min(decDec, v); } const decEq = P.declination(0);
verdict(Math.abs(Math.abs(decJun) - 23.44) < 0.05 && Math.abs(Math.abs(decDec) - 23.44) < 0.05, 'Solstice sun declination', `June ${decJun.toFixed(2)}°, Dec ${decDec.toFixed(2)}° (yearly max/min; expect ±23.44°)`);
verdict(Math.abs(P.dayLengthHours(41.9, decEq) - 12) < 0.05, 'Equinox day length (Chicago 41.9°N)', `${P.dayLengthHours(41.9, decEq).toFixed(2)} h (expect 12 h, geometric)`);
log(`      Chicago noon sun: June ${P.noonSunHeight(41.9, decJun).toFixed(1)}°, Dec ${P.noonSunHeight(41.9, decDec).toFixed(1)}°; day length June ${P.dayLengthHours(41.9, decJun).toFixed(2)} h, Dec ${P.dayLengthHours(41.9, decDec).toFixed(2)} h`);
const full = P.SYNODIC / 2;
verdict(Math.abs(P.illuminatedFraction(P.moonElongation(full)) - 1) < 1e-9 && P.illuminatedFraction(P.moonElongation(0)) < 1e-9, 'Moon phases', `new at 0 d, full at ${full.toFixed(2)} d, synodic month ${P.SYNODIC} d`);
log(`\n${fails === 0 ? 'ALL PASS' : fails + ' FAIL(S)'}`);
const txt = out.join('\n') + '\n'; fs.writeFileSync(path.join(__dirname, 'checks.txt'), txt); fs.writeFileSync(path.join(__dirname, '..', 'checks.txt'), txt);
process.exit(fails ? 1 : 0);
