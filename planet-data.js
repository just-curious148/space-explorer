/* Planet Lab data. Every number below is copied from a NASA page fetched on 2026-10-27 (snapshots in _nasa/).
   tests/planet-data-check.js re-parses those NASA pages and compares each value here, so typos get caught.
   Units: mass 1e24 kg; volume 1e10 km^3 (Sun: converted from NASA's 1e12 km^3); radius km; g m/s^2; GM 1e6 km^3/s^2;
   periods: orbit in Earth days, rotation and day length in hours (negative rotation = spins backward / retrograde); temps in °C. */
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(); else root.PlanetData = factory(); })(this, function () {
  'use strict';
  var NSSDC = 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/';
  var SOURCES = {
    summary: { title: 'NASA NSSDCA Planetary Fact Sheet (metric)', url: NSSDC },
    sun: { title: 'NASA NSSDCA Sun Fact Sheet', url: NSSDC + 'sunfact.html' },
    texture: { title: 'Planet ball pictures: Earth = NASA Blue Marble map (public domain); Jupiter = Hubble OPAL 2015 map (NASA/ESA); Pluto = New Horizons color map PIA11707 and Charon = New Horizons map PIA19866 (NASA/JHUAPL/SwRI; the never-seen southern part is filled with plain dark grey, and Charon is tinted to match NASA colour photos); the others are drawn by this page\'s code with colours matched to NASA photos (artist maps).', url: 'https://visibleearth.nasa.gov/collection/1484/blue-marble' },
    photos: { title: 'Real photos: NASA Image and Video Library (details and licence for each photo in photos-data.js)', url: 'https://images.nasa.gov/' },
    usage: { title: 'NASA media usage guidelines', url: 'https://www.nasa.gov/nasa-brand-center/images-and-media/' },
    three: { title: 'three.js r170 (MIT licence), vendored for the 3D view', url: 'https://threejs.org/' }
  };
  function fs(p) { return NSSDC + p + 'fact.html'; }
  function sci(p) { return 'https://science.nasa.gov/' + p + '/facts/'; }
  // giant: true = no solid surface; NASA gives gravity/size at the 1-bar (cloud-top) level.
  var PLANETS = [
    { name: 'Mercury', key: 'mercury', giant: false, mass: 0.33010, vol: 6.083, rMean: 2439.7, rEq: 2440.5, g: 3.70, gEq: 3.70, gPole: 3.71, GM: 0.022032,
      orbitDays: 87.969, rotHours: 1407.6, dayHours: 4222.6, tilt: 0.034,
      temp: { mean: 167, summaryMean: 167, day: 430, night: -180, eqPole: null,
        notes: ['NASA: shadowed craters at the poles may be cold enough to keep ice, but NASA gives no pole temperature number.'],
        seasons: { kind: 'none', headline: 'No real seasons',
          text: 'Mercury stands almost straight up (tipped only 0.034°), so NASA Science says it does not have seasons the way we do. The huge swing is day to night: 800 °F (430 °C) in the Sun, -290 °F (-180 °C) in the dark — already on the thermometer.',
          simple: 'Day and night matter much more than summer and winter, because there is almost no tilt and almost no air.',
          src: ['sciMercury', 'nasaMercury'] } },
      src: { fact: fs('mercury'), sci: sci('mercury') } },
    { name: 'Venus', key: 'venus', giant: false, mass: 4.8673, vol: 92.843, rMean: 6051.8, rEq: 6051.8, g: 8.87, gEq: 8.87, gPole: 8.87, GM: 0.32486,
      orbitDays: 224.701, rotHours: -5832.6, dayHours: 2802.0, tilt: 177.36,
      temp: { mean: 464, summaryMean: 464, sciSurface: 467, diurnalRange: 0, eqPole: null,
        notes: ['NASA: day-night temperature change is about zero, because the thick air spreads the heat around.', 'NASA gives no equator-vs-pole number.'],
        seasons: { kind: 'almost-none', headline: 'Almost no seasons',
          text: 'Venus is only tipped about 3° from being straight upside-down (the fact sheet lists 177.36°), and its thick air spreads the heat. NASA Science says that is too little to make noticeable seasons: no summer or winter relief. It stays about 867 °F (464 °C) day and night, almost everywhere. (NASA Science also says about 872 °F / 467 °C — the two NASA pages differ a little.)',
          simple: 'Thick air and a tiny tilt mean seasons barely matter.',
          src: ['sciVenus', 'nasaVenus'] } },
      src: { fact: fs('venus'), sci: sci('venus') } },
    { name: 'Earth', key: 'earth', giant: false, mass: 5.9722, vol: 108.321, rMean: 6371.0, rEq: 6378.137, g: 9.820, gEq: 9.780, gPole: 9.832, GM: 0.39860,
      orbitDays: 365.256, rotHours: 23.9345, dayHours: 24.0000, tilt: 23.44,
      temp: { mean: 15, summaryMean: 15, diurnalLow: 10, diurnalHigh: 20, eqPole: null,
        notes: ['NASA lists a typical day-night swing of 10 to 20 °C.', 'These NASA pages give no equator-vs-pole number.'],
        seasons: { kind: 'place', headline: 'Real seasons — it depends where you live',
          text: 'Earth is tipped 23.4°, and that is why we have summer and winter. When it is summer on one half of Earth, it is winter on the other, so NASA\'s fact sheet does not list one summer high or winter low for the whole planet — only the worldwide average, 15 °C (59 °F).',
          simple: 'There is no single summer or winter temperature for the whole Earth. The numbers below are example mid-latitude summer and winter temperatures, clearly labeled.',
          example: { place: 'a mid-latitude city (33°N)',
            summerLabel: 'A 96 °F summer afternoon', summerF: 95.5, winterLabel: 'A 34 °F winter night', winterF: 33.9,
            note: 'Example temperatures, in the range of typical mid-latitude summer highs and winter lows. They are illustrations, not a forecast for any one place.',
            src: 'noaaNormals' },
          src: ['sciEarth', 'nasaEarth', 'noaaNormals'] } },
      src: { fact: fs('earth'), sci: sci('earth') } },
    { name: 'Mars', key: 'mars', giant: false, mass: 0.64169, vol: 16.312, rMean: 3389.5, rEq: 3396.2, g: 3.73, gEq: 3.69, gPole: 3.73, GM: 0.042828,
      orbitDays: 686.980, rotHours: 24.6229, dayHours: 24.6597, tilt: 25.19,
      temp: { mean: -65, summaryMean: -65, detailMean: -59, high: 20, low: -153, vikingLow: -89, vikingHigh: -31, eqNoonFeet: 24, eqNoonHead: 0, eqPole: null,
        notes: ['NASA: at the equator at noon it can be 24 °C at your feet but 0 °C at your head.', 'Viking 1 lander measured -89 °C at night to -31 °C in the day.', 'NASA gives no separate pole temperature number on these pages.'],
        seasons: { kind: 'extremes', headline: 'Real seasons, longer than ours',
          text: 'Mars is tipped 25°, like Earth, so it has seasons — but a Mars year is almost twice as long, so each season lasts longer (about 154 to 194 Mars days, depending on the season). NASA does not list one summer high and winter low for the whole planet. The warmest NASA Science mentions is 70 °F (20 °C); the coldest is about -225 °F (-153 °C). Those extremes are already on the thermometer; we do not add a second pair.',
          simple: 'Season lengths vary because Mars\'s path around the Sun is a bit stretched (NASA Science).',
          src: ['sciMars', 'nasaMars'] } },
      src: { fact: fs('mars'), sci: sci('mars') } },
    { name: 'Jupiter', key: 'jupiter', giant: true, mass: 1898.13, vol: 143128, rMean: 69911, rEq: 71492, g: 25.92, gEq: 23.12, gPole: 27.01, GM: 126.687,
      orbitDays: 4332.589, rotHours: 9.9250, dayHours: 9.9259, tilt: 3.13,
      temp: { mean: -110, summaryMean: -110, bar1: -108, bar01: -161, eqPole: null,
        notes: ['Measured at the cloud tops (1 bar of air pressure): -108 °C. Higher up (0.1 bar): -161 °C.', 'NASA gives no day-night or equator-vs-pole split.'],
        seasons: { kind: 'slight', headline: 'Seasons barely happen',
          text: 'Jupiter is tipped only 3.13°, so NASA Science says it does not have seasons as extreme as other planets. There is no ground; the numbers here are at the cloud tops (the 1-bar level, where the air pushes as hard as Earth\'s air at sea level). NASA\'s fact sheet does not list summer and winter temperatures.',
          simple: 'No surface. Temperatures are at the 1-bar “cloud-top” level (simplification).',
          src: ['sciJupiter', 'nasaJupiter'] } },
      src: { fact: fs('jupiter'), sci: sci('jupiter') } },
    { name: 'Saturn', key: 'saturn', giant: true, mass: 568.32, vol: 82713, rMean: 58232, rEq: 60268, g: 11.19, gEq: 8.96, gPole: 12.14, GM: 37.931,
      orbitDays: 10755.699, rotHours: 10.656, dayHours: 10.656, tilt: 26.73,
      temp: { mean: -140, summaryMean: -140, bar1: -139, bar01: -189, eqPole: null,
        notes: ['Cloud tops (1 bar): -139 °C. Higher up (0.1 bar): -189 °C.', 'NASA gives no day-night or equator-vs-pole split.'],
        seasons: { kind: 'yes-unlisted', headline: 'Yes, seasons — but no simple high and low from NASA',
          text: 'Saturn is tipped 26.73°, like Earth, so it has seasons. A Saturn year is about 29 Earth years, and NASA says the poles spend nearly 15 Earth years in winter darkness. NASA\'s fact sheet does not list summer and winter temperatures; we show the cloud-top (1-bar) temperature, -139 °C (-218 °F). Cassini did measure a change high up in the stratosphere: northern mid-latitudes warmed by about 6 to 8 K (11 to 14 °F) as spring arrived — not a whole-planet summer/winter high and low, and not the 1-bar number.',
          simple: 'No surface. Temperatures on the thermometer are at the 1-bar “cloud-top” level (simplification).',
          src: ['sciSaturn', 'nasaSaturn', 'cassiniSeasons'] } },
      src: { fact: fs('saturn'), sci: sci('saturn') } },
    { name: 'Uranus', key: 'uranus', giant: true, mass: 86.811, vol: 6833, rMean: 25362, rEq: 25559, g: 9.01, gEq: 8.69, gPole: 9.19, GM: 5.7940,
      orbitDays: 30685.400, rotHours: -17.24, dayHours: 17.24, tilt: 97.77,
      temp: { mean: -195, summaryMean: -195, bar1: -197, bar01: -220, minK: 49, min: -224.2, eqPole: null,
        notes: ['Cloud tops (1 bar): -197 °C. NASA says its air can get as cold as 49 K (-224 °C).', 'NASA gives no day-night or equator-vs-pole split.'],
        seasons: { kind: 'extreme-unlisted', headline: 'The most extreme seasons — but no simple high and low from NASA',
          text: 'Uranus is tipped on its side (97.77°). NASA Science says this gives it the most extreme seasons in the solar system: one pole can sit in sunlight for about 21 years while the other half is in a 21-year-long dark winter. NASA\'s fact sheet does not list a summer high and winter low at the cloud tops. We show the 1-bar temperature, -197 °C (-323 °F); NASA also says the air can get as cold as 49 K (-224 °C / -371 °F).',
          simple: 'No surface. The long seasons are real; a single summer/winter temperature pair is not published on the NASA fact sheet.',
          src: ['sciUranus', 'nasaUranus'] } },
      src: { fact: fs('uranus'), sci: sci('uranus') } },
    { name: 'Neptune', key: 'neptune', giant: true, mass: 102.409, vol: 6254, rMean: 24622, rEq: 24764, g: 11.27, gEq: 11.00, gPole: 11.41, GM: 6.8351,
      orbitDays: 60189.018, rotHours: 16.11, dayHours: 16.11, tilt: 28.32,
      temp: { mean: -200, summaryMean: -200, bar1: -201, bar01: -218, eqPole: null,
        notes: ['Cloud tops (1 bar): -201 °C. Higher up (0.1 bar): -218 °C.', 'NASA gives no day-night or equator-vs-pole split.'],
        seasons: { kind: 'yes-unlisted', headline: 'Seasons last over 40 years each',
          text: 'Neptune is tipped 28.32°, like Earth, so it has seasons — but NASA Science says each of the four seasons lasts for over 40 years. NASA\'s fact sheet does not list summer and winter temperatures; we show the cloud-top (1-bar) temperature, -201 °C (-330 °F).',
          simple: 'No surface. Temperatures on the thermometer are at the 1-bar “cloud-top” level (simplification).',
          src: ['sciNeptune', 'nasaNeptune'] } },
      src: { fact: fs('neptune'), sci: sci('neptune') } }
  ];
  // v3: Pluto (a DWARF planet, not in PLANETS so every 8-planet loop/test stays the same) and its big moon Charon.
  // Pluto numbers: NSSDCA Pluto Fact Sheet (plutofact.html, last updated 11 Jan 2024; snapshot _nasa/pluto.html), fetched 2026-10-28.
  // Where NASA pages disagree we keep the NSSDCA sheet value and record the other one in notes (shown in the Lab "Where the numbers come from" card).
  var SCI_PLUTO = 'https://science.nasa.gov/dwarf-planets/pluto/facts/';
  var DWARFS = [
    { name: 'Pluto', key: 'pluto', dwarf: true, giant: false, mass: 0.01303, vol: 0.702, rMean: 1188, rEq: 1188, g: 0.62, gEq: 0.62, gPole: 0.62, GM: 0.000870,
      orbitDays: 90560, rotHours: -153.2928, dayHours: 153.2820, tilt: 119.51, eqIncl: 57.47, moons: 5, discovered: 'Clyde Tombaugh, 18 February 1930',
      // J2000 mean orbital elements from the same sheet (AU, degrees). Used to draw the real tilted, stretched orbit.
      orbit: { a: 39.48168677, e: 0.24880766, i: 17.14175, node: 110.30347, peri: 224.06676, L: 238.92881,
        sheetE: 0.2444, sheetI: 17.16, periKm: 4434.987e6, aphKm: 7304.326e6 },
      temp: { surfLowK: 24, surfHighK: 38, sheetLow: -247, sheetHigh: -233, sciMean: -232, sciMeanF: -387, summaryMean: -225, bbK: 37.5, eqPole: null,
        notes: ['NASA Pluto sheet: surface 24 to 38 K, which it prints as -247 to -233 °C. (Converting 24 to 38 K exactly gives about -249 to -235 °C.)',
          'NASA Science says Pluto is -232 °C (-387 °F) on average; the NSSDCA summary table says -225 °C. NASA\'s pages disagree a little; we show -232 °C.',
          'NASA gives no day-night or equator-vs-pole number for Pluto.'] },
      disagree: ['Gravity: Pluto sheet 0.62 m/s² (used) vs summary table 0.7 m/s².',
        'Orbit stretch (eccentricity): Pluto sheet table 0.2444 vs J2000 elements 0.2488 (used for the drawn orbit) vs summary 0.244.',
        'Orbit tilt: Pluto sheet table 17.16° vs J2000 elements 17.14° (used for the drawn orbit) vs summary 17.2°.',
        'Farthest from the Sun: Pluto sheet 7,304 million km (48.8 AU) vs summary 7,375.9 million km (49.3 AU); NASA Science says up to 49.3 AU and as close as 30 AU.',
        'Axis tilt: NSSDCA obliquity 119.51° (used); NASA Science says 57°, which matches the sheet\'s other number, "inclination of equator" 57.47°.'],
      src: { fact: fs('pluto'), sci: SCI_PLUTO, iau: 'https://science.nasa.gov/dwarf-planets/eris/' } }
  ];
  // Charon: "Charon (P1)" box on the same NSSDCA Pluto sheet. NASA lists no volume, mean radius, GM or temperature for Charon:
  // vol is worked out here from the radius (4/3·π·606³ km³), and the Lab says NASA gives no temperature number.
  var MOONS = [
    { name: 'Charon', key: 'charon', moon: true, of: 'Pluto', giant: false, mass: 0.001586, rEq: 606, rMean: 606, vol: 4 / 3 * Math.PI * Math.pow(606, 3) / 1e10, volComputed: true,
      g: 0.29, density: 1700, escape: 0.59, distKm: 19596, orbitPlutoDays: 6.3872, rotDays: 6.3872, rotHours: 6.3872 * 24, dayHours: null, orbitDays: 90560, tilt: 0,
      discovered: 'James Christy and Robert Harrington, June 1978',
      temp: { none: true, notes: ['NASA\'s Charon pages give no temperature number. It is far from the Sun like Pluto, so it is super cold too.'] },
      src: { fact: fs('pluto'), sci: 'https://science.nasa.gov/dwarf-planets/pluto/moons/charon/' } }
  ];
  // Earth's Moon, only for the "size vs the Moon" picture (NSSDCA Moon Fact Sheet).
  // v9: Moon g = 1.62 m/s² everywhere (same value as the Goldilocks lab): a 1 ft Earth jump becomes 1 ft × 9.82 / 1.62 ≈ 6.1 ft.
  var MOON = { name: 'Moon', key: 'moon', mass: 0.07346, vol: 2.1968, rMean: 1737.4, g: 1.62, src: { fact: fs('moon') } };

  // Sun: NASA lists volume in 1e12 km^3 (1,412,000) -> 1.412e8 in our 1e10 km^3 unit. Gravity is NASA's equatorial value.
  var SUN = { name: 'Sun', key: 'sun', mass: 1988400, volNasa1e12: 1412000, vol: 1412000 * 100, rMean: 695700, g: 274.0, GM: 132712, rotHours: 609.12, temp: { effK: 5772, photoTopK: 4400, photoBottomK: 6600, coreK: 1.571e7 }, src: { fact: NSSDC + 'sunfact.html', sci: 'https://science.nasa.gov/sun/facts/' } };

  // v9: the base jump is a 1 ft (0.3048 m) hop on Earth. Same push everywhere, so height on a body = 1 ft x gEarth / g.
  var FT = 0.3048, TAKEOFF; // set just below, once EARTH is known: sqrt(2 x 9.82 x 0.3048) ~ 2.447 m/s
  function byName(n) { var all = PLANETS.concat(DWARFS, MOONS); for (var i = 0; i < all.length; i++) if (all[i].name === n) return all[i]; return n === 'Sun' ? SUN : n === 'Moon' ? MOON : null; }
  var EARTH = byName('Earth');
  TAKEOFF = Math.sqrt(2 * EARTH.g * FT);
  function jump(g, v) { v = v || TAKEOFF; return { v: v, height: v * v / (2 * g), hang: 2 * v / g }; }
  function derive(p) {
    var j = jump(p.g), je = jump(EARTH.g);
    var big = p.vol >= EARTH.vol;
    return {
      gRatio: p.g / EARTH.g,
      jump: j, jumpEarth: je, heightRatio: j.height / je.height,
      earthsInside: p.vol / EARTH.vol,            // how many Earths fit inside the planet (by volume)
      insideEarth: EARTH.vol / p.vol,             // how many of the planet fit inside Earth
      inSun: SUN.vol / p.vol,                     // how many of the planet fit inside the Sun
      biggerThanEarth: big,
      widthRatio: p.rMean / EARTH.rMean,
      moonsInside: p.vol / MOON.vol, insideMoon: MOON.vol / p.vol, widthVsMoon: p.rMean / MOON.rMean,
      solarDayEarthDays: p.dayHours == null ? null : p.dayHours / 24, spinEarthDays: Math.abs(p.rotHours) / 24,
      yearEarthYears: p.orbitDays / EARTH.orbitDays, retrograde: p.rotHours < 0
    };
  }
  // Kepler position (AU, ecliptic: x,y in the plane, z up) for orbit elements o after tDays; starts at perihelion (M = 0) like the planets in physics.js
  function keplerPos(o, tDays, periodDays) {
    var D = Math.PI / 180, M = 2 * Math.PI * (((tDays / periodDays) % 1) + 1) % (2 * Math.PI), e = o.e, E = M;
    for (var k = 0; k < 12; k++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    var r = o.a * (1 - e * Math.cos(E)), nu = 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E / 2), Math.sqrt(1 - e) * Math.cos(E / 2));
    var W = o.node * D, u = nu + (o.peri - o.node) * D, I = o.i * D;
    return [r * (Math.cos(W) * Math.cos(u) - Math.sin(W) * Math.sin(u) * Math.cos(I)), r * (Math.sin(W) * Math.cos(u) + Math.cos(W) * Math.sin(u) * Math.cos(I)), r * Math.sin(u) * Math.sin(I)];
  }
  function toF(c) { return c * 9 / 5 + 32; }
  // ---------------- v5: air, rings, mountains, ice and moons (fetched 2026-10-28; snapshots in _nasa/) ----------------
  // atm.gases: [name, percent] (main gases; percents are by volume, from the NSSDCA sheets). atm.pBar = surface pressure in bar
  // (giants: none, we use the 1-bar level). rings.bands: [inner, outer, alpha] in planet equator radii, from the NSSDCA ring sheets.
  // topo.items: m = metres (peaks: height; deep: depth). ice: the ❄️ Ice! chips. moonInfo.n = NASA Science confirmed count.
  var SCI = 'https://science.nasa.gov/', PJ = SCI + 'photojournal/';
  var S5 = {
    marsCycle: { t: 'NASA Science: Pressure Cycles on Mars', u: SCI + 'resource/pressure-cycles-on-mars/' },
    marsWinter: { t: 'NASA: A Winter Wonderland on Mars (water-ice and dry-ice snow)', u: 'https://www.nasa.gov/missions/mars-reconnaissance-orbiter/nasa-explores-a-winter-wonderland-on-mars/' },
    olympus: { t: 'NASA Photojournal: Olympus Mons (21.9 km)', u: PJ + 'pj-olympus-mons-26/' },
    maxwell: { t: 'NASA Photojournal PIA00149: Maxwell Montes (Magellan)', u: PJ + 'venus-maxwell-montes-and-cleopatra-crater/' },
    noaaEv: { t: 'NOAA Ocean Service: highest point on Earth (Everest)', u: 'https://oceanservice.noaa.gov/facts/highestpoint.html' },
    noaaDeep: { t: 'NOAA Ocean Exploration: How deep is the ocean?', u: 'https://oceanexplorer.noaa.gov/ocean-fact/ocean-depth/' },
    ice: { t: 'NASA Science: Ice Sheets (Earth)', u: SCI + 'earth/explore/earth-indicators/ice-sheets/' },
    mercIce: { t: 'NASA JPL: NASA spacecraft finds new Mercury water ice evidence', u: 'https://www.jpl.nasa.gov/news/nasa-spacecraft-finds-new-mercury-water-ice-evidence/' },
    plutoMtn: { t: 'NASA Photojournal: The icy mountains of Pluto (3,500 m)', u: PJ + 'the-icy-mountains-of-pluto/' },
    lpiPluto: { t: 'LPI (USRA, NASA-funded): Pluto and Charon topography maps, 2018', u: 'https://www.lpi.usra.edu/features/070918/pluto' },
    bluesky: { t: 'NASA: Pluto has blue skies and water ice (New Horizons)', u: 'https://www.nasa.gov/missions/new-horizons-finds-blue-skies-and-water-ice-on-pluto/' },
    charonHulk: { t: 'NASA Photojournal PIA20467: Charon, a possible ancient ocean', u: PJ + 'plutos-hulk-like-moon-charon-a-possible-ancient-ocean/' },
    charonAtm: { t: 'New Horizons team, Stern et al. 2017 (Icarus): no atmosphere on Charon', u: 'https://arxiv.org/abs/1608.06955' },
    notes: { t: 'NASA NSSDCA notes on the fact sheets (giant planets: values at the 1-bar level)', u: NSSDC + 'planetfact_notes.html' },
    cassini: { t: 'NASA Science: Saturn\'s rings', u: SCI + 'saturn/facts/' },
    voyNep: { t: 'Voyager 2 imaging team, Science 246:1422 (1989): Neptune\'s rings are very dark and dusty', u: 'https://www.science.org/doi/10.1126/science.246.4936.1422' },
    adsNep: { t: 'NASA ADS: Porco et al. 1995, Neptune\'s ring system (ice "dirtied" with silicates or carbon)', u: 'https://ui.adsabs.harvard.edu/abs/1995netr.conf..703P/abstract' }
  };
  function ringSrc(k) { return { t: 'NASA NSSDCA ' + k[0].toUpperCase() + k.slice(1) + ' Rings Fact Sheet', u: NSSDC + ({ uranus: 'uran' }[k] || k.slice(0, 3)) + 'ringfact.html' }; }
  function moonSrc(path, mod) { return { t: 'NASA Science: ' + (/facts/.test(path) ? 'facts' : 'moons') + ' page (page updated ' + mod + ')', u: SCI + path }; }
  var MOON_NOTE = 'Astronomers keep finding new little moons around the giant planets, so these numbers keep going up!';
  var V5 = {
    mercury: {
      atm: { kind: 'exo', pBar: 5e-15, pText: 'almost nothing: less than 0.000 000 000 000 005 bar', vsEarth: 'about 200 trillion times thinner than Earth\'s air',
        earthKid: 'Mercury has essentially no air — not even close to 1% of Earth\'s.',
        earthPct: 0, earthPctText: 'essentially none (an exosphere, not a real atmosphere)',
        kid: 'Mercury has almost no air: just a super-thin "exosphere" of atoms bouncing around. It is nearly a vacuum.',
        gases: [], chips: ['Sodium', 'Magnesium', 'Oxygen', 'Hydrogen', 'Potassium', 'Calcium', 'Helium'],
        notes: ['NASA lists atoms (per square centimetre), not percents, because there is so little: sodium 12,000-200,000; magnesium 100,000; oxygen under 40,000; hydrogen 5,000; potassium 800-1,300; calcium 300-1,000.',
          'NASA Science says "mostly oxygen, sodium, hydrogen, helium, and potassium". The fact sheet lists magnesium too, and lists helium only as "possible". The two pages disagree a little.'],
        src: [{ t: 'NASA NSSDCA Mercury fact sheet', u: fs('mercury') }] },
      rings: null,
      topo: { items: [{ name: 'Tallest cliffs', kind: 'peak', m: 1600, text: 'Long cliffs up to about a mile (1.6 km) high, formed as Mercury cooled and shrank.' },
        { name: 'Caloris Basin', kind: 'wide', km: 1550, text: 'A giant crater 1,550 km across, made by an asteroid long ago.' }],
        notes: ['NASA Science gives "up to a mile high" for the cliffs; there is no exact tallest-peak number on these pages.'], src: [{ t: 'NASA Science: Mercury facts', u: sci('mercury') }] },
      ice: [{ t: 'Ice in shadowy craters', s: 'MESSENGER (2012) found strong evidence of water ice in craters at Mercury\'s poles that never get sunlight. NASA Science says it "may have" ice.', src: 'mercIce' }],
      moonInfo: { n: 0, asOf: '2025-04-25', famous: [], note: 'Mercury has no moons.', src: moonSrc('mercury/facts/', '25 Apr 2025') }
    },
    venus: {
      atm: { kind: 'air', pBar: 92, vsEarth: 'about 92 times Earth\'s air pressure', under: 905,
        earthKid: 'Venus has about 92 times Earth\'s air — that is about 9,200%.',
        earthPct: 9200, earthPctText: 'about 9,200% of Earth\'s air (92 times; using 1.014 bar it is about 91 times)',
        kid: 'Venus has super-thick, heavy air. Standing there would feel like being about 900 m deep in the ocean!',
        gases: [['Carbon dioxide', 96.5], ['Nitrogen', 3.5]], trace: 'tiny bits of sulfur dioxide, argon, water, carbon monoxide, helium and neon', clouds: 'clouds of sulfuric acid',
        notes: ['NSSDCA: 92 bar at the surface. NASA Science says "about 93 times" Earth\'s. Dividing 92 by Earth\'s 1.014 bar gives about 91 times. All say about 90!',
          'The "900 m underwater" is worked out: (92 - 1.014 bar) ÷ (seawater 1,025 kg/m³ × 9.81 m/s²) ≈ 905 m of sea water (about 930 m of fresh water).'],
        src: [{ t: 'NASA NSSDCA Venus fact sheet', u: fs('venus') }, { t: 'NASA Science: Venus facts', u: SCI + 'venus/venus-facts/' }] },
      rings: null,
      topo: { items: [{ name: 'Maxwell Montes', kind: 'peak', m: 11000, text: 'The highest mountain on Venus, almost 11 km above the average ground. Taller than Everest!' }],
        notes: ['NASA Photojournal PIA00149 says "almost 11 km" above the mean planetary radius; PIA00241 says 11.5 km. NASA Science says "36,000 feet (11 km)".'], src: [S5.maxwell, { t: 'NASA Science: Venus facts', u: SCI + 'venus/venus-facts/' }] },
      ice: [],
      moonInfo: { n: 0, asOf: '2026-10-15', famous: [], note: 'No moons, but a space rock called Zoozve travels near Venus (a "quasi-moon").', src: moonSrc('venus/venus-facts/', '15 Oct 2026') }
    },
    earth: {
      atm: { kind: 'air', pBar: 1.014, vsEarth: 'our normal air: 1 "bar"',
        earthKid: 'Earth\'s air is the measuring stick: 100%.',
        earthPct: 100, earthPctText: '100% — this is the measuring stick (1.014 bar)',
        kid: 'Earth\'s air is mostly nitrogen, with the oxygen we breathe.',
        gases: [['Nitrogen', 78.08], ['Oxygen', 20.95], ['Argon', 0.934]], trace: 'carbon dioxide (about 0.04%), neon, helium, methane; water vapour is about 1% but changes a lot',
        notes: ['NSSDCA Earth sheet: 1,014 mb at the surface; N2 78.08%, O2 20.95%, Ar 9,340 ppm, CO2 420 ppm. Water vapour is "highly variable", typically about 1%.'],
        src: [{ t: 'NASA NSSDCA Earth fact sheet', u: fs('earth') }] },
      rings: null,
      topo: { items: [{ name: 'Mount Everest', kind: 'peak', m: 8849, text: 'The tallest mountain above sea level.' },
        { name: 'Mariana Trench (Challenger Deep)', kind: 'deep', m: 10935, text: 'The deepest spot in the ocean, deeper than Everest is tall!' }],
        notes: ['Everest: 8,849 m is the 2020 China-Nepal survey number; the NOAA page we fetched still says 8,848 m.', 'Challenger Deep: 10,935 m (NOAA Ocean Exploration).'], src: [S5.noaaDeep, S5.noaaEv] },
      ice: [{ t: 'Ice caps', s: 'Giant ice sheets cover Greenland and Antarctica. They hold about two-thirds of all Earth\'s fresh water.', src: 'ice' }],
      moonInfo: { n: 1, asOf: '2026-02-12', famous: [{ name: 'The Moon' }], note: 'Just one: the Moon!', src: { t: 'NASA Science: Moon facts', u: SCI + 'moon/facts/' } }
    },
    mars: {
      atm: { kind: 'air', pBar: 0.00636, pRange: [0.004, 0.0087], vsEarth: 'less than 1% of Earth\'s (about 1/160)',
        earthKid: 'Mars has less than 1% of Earth\'s air (about 0.6%).',
        earthPct: 0.63, earthPctText: 'less than 1% of Earth\'s air (about 0.6%, or 1/160)',
        kid: 'Mars has very thin air, mostly carbon dioxide. You would need a spacesuit!',
        gases: [['Carbon dioxide', 95.1], ['Nitrogen', 2.59], ['Argon', 1.94], ['Oxygen', 0.16]], trace: 'carbon monoxide, water, nitric oxide, neon',
        notes: ['NSSDCA: 6.36 mb on average, changing from 4.0 to 8.7 mb with the seasons (Viking 1 site: 6.9-9 mb). The summary table rounds it to 0.01 bar.',
          'Seasons: each winter so much carbon dioxide freezes onto the polar cap that the whole atmosphere shrinks; NASA says it changes by about 30% each year.'],
        src: [{ t: 'NASA NSSDCA Mars fact sheet', u: fs('mars') }, S5.marsCycle] },
      rings: null,
      topo: { items: [{ name: 'Olympus Mons', kind: 'peak', m: 21900, text: 'The biggest volcano in the solar system, about 21.9 km tall.' },
        { name: 'Valles Marineris', kind: 'deep', m: 7000, km: 4000, text: 'A giant canyon about 4,000 km long and about 7 km deep, as long as the USA is wide!' }],
        notes: ['Olympus Mons: 21.9 km above the Mars "zero level" (NASA Photojournal). Older books say about 25 km. NASA Science says "more than 25 miles (40 km)" when it measures from the plains around the base to the top. The heights differ because they start from different levels.',
          'Valles Marineris: about 7 km deep in many places; NASA Science says up to 9.3 km at its deepest, about 3,870 km long and 600 km wide.'],
        src: [S5.olympus, { t: 'NASA Science: Mars facts', u: sci('mars') }] },
      ice: [{ t: 'Polar ice caps', s: 'Water ice all year, plus a winter layer of frozen carbon dioxide (dry ice) that comes and goes. Mars even gets two kinds of snow!', src: 'marsWinter' }],
      moonInfo: { n: 2, asOf: '2024-11-05', famous: [{ name: 'Phobos' }, { name: 'Deimos' }], note: 'Two small, lumpy moons.', src: moonSrc('mars/moons/', '5 Nov 2024') }
    },
    jupiter: {
      atm: { kind: 'giant', pBar: null, vsEarth: 'no ground: the air just gets thicker and thicker as you go down',
        earthKid: 'Jupiter has no ground. Scientists measure at the “1-bar level,” where the air pushes as hard as Earth\'s air at sea level.',
        earthPct: null, earthPctText: 'no surface — 1-bar level (simplification)',
        kid: 'Jupiter is a giant ball of gas, mostly hydrogen and helium, like the Sun. There is no ground to stand on.',
        gases: [['Hydrogen', 89.8, '±2'], ['Helium', 10.2, '±2']], trace: 'methane (about 0.3%), ammonia, water', clouds: 'clouds of ammonia ice, water ice and ammonium hydrosulfide',
        notes: ['Gas giants have no solid surface. NASA measures things at the "1-bar level", where the pressure equals Earth\'s air at sea level.', 'NSSDCA: H2 89.8% (±2.0), He 10.2% (±2.0), methane 3,000 ±1,000 ppm. The ± means the numbers are not exact.'],
        src: [{ t: 'NASA NSSDCA Jupiter fact sheet', u: fs('jupiter') }, S5.notes] },
      rings: { across: 2 * 128940, col: [176, 146, 112], bands: [[1.25, 1.72, 0.07], [1.72, 1.80, 0.32], [1.80, 2.54, 0.05]],
        made: 'Dust', madeLong: 'Tiny dark dust knocked off Jupiter\'s small inner moons by space rocks.', thick: 'The main ring is less than about 100 km thick; the puffy halo is about 10,000 km thick.',
        kid: 'Surprise! Jupiter has rings too, but they are thin, dark and dusty, so they are very hard to see.',
        uncertain: ['NSSDCA gives the main-ring thickness only as "less than about 100 km".', 'The faint gossamer rings go out to 280,000 km; we only draw out to the Amalthea ring.'],
        src: [ringSrc('jupiter'), { t: 'NASA Science: Jupiter facts', u: sci('jupiter') }] },
      topo: { none: true, text: 'No solid ground, so no mountains or canyons. Just deep, swirly clouds.' },
      ice: [],
      moonInfo: { n: 115, asOf: '2026-09-21', famous: [{ name: 'Io' }, { name: 'Europa', icy: true }, { name: 'Ganymede', icy: true }, { name: 'Callisto', icy: true }], note: MOON_NOTE, alt: 'The NSSDCA summary table still says 95.', src: moonSrc('jupiter/jupiter-moons/', '21 Sep 2026') }
    },
    saturn: {
      atm: { kind: 'giant', pBar: null, vsEarth: 'no ground: the air just gets thicker and thicker as you go down',
        earthKid: 'Saturn has no ground. Scientists measure at the “1-bar level,” where the air pushes as hard as Earth\'s air at sea level.',
        earthPct: null, earthPctText: 'no surface — 1-bar level (simplification)',
        kid: 'Saturn is a giant ball of gas, mostly hydrogen with some helium. No ground to stand on!',
        gases: [['Hydrogen', 96.3, '±2.4'], ['Helium', 3.25, '±2.4']], trace: 'methane (about 0.45%), ammonia', clouds: 'clouds of ammonia ice, water ice and ammonium hydrosulfide',
        notes: ['Measured at the 1-bar level (no solid surface).', 'NSSDCA: H2 96.3% (±2.4), He 3.25% (±2.4). The helium number is very uncertain.'],
        src: [{ t: 'NASA NSSDCA Saturn fact sheet', u: fs('saturn') }, S5.notes] },
      rings: { across: 2 * 139826, col: [226, 204, 160], saturn: true, bands: [[1.24, 1.53, 0.18], [1.53, 1.95, 0.75], [2.03, 2.27, 0.55]],
        made: 'Water ice', madeLong: 'Mostly chunks of water ice, from tiny grains to pieces as big as a house, with a little rock and dust.',
        thick: 'Very thin! The main rings are usually only about 10 m thick, and NASA says up to about 1 km in places. That is like a sheet of paper as wide as a football field, or thinner.',
        kid: 'Saturn\'s bright rings are about 280,000 km across: that is about 22 Earths side by side! But they are super thin.',
        uncertain: ['Thickness: the NSSDCA ring sheet says the C ring is about 5 m, the B ring 5-10 m and the A ring 10-30 m thick; NASA Science says "about 30 feet (10 m)", and older estimates said up to about 1 km. We say "about 10 m to 1 km".', 'Across: the A ring ends at 136,780 km from the middle and the F ring at 139,826 km, so the rings are about 274,000-280,000 km across. The very faint E ring goes much farther, to about 480,000 km.'],
        src: [ringSrc('saturn'), S5.cassini] },
      topo: { none: true, text: 'No solid ground, so no mountains. Just clouds, all the way down.' },
      ice: [{ t: 'Icy rings', s: 'Saturn\'s rings are mostly water ice, so they shine brightly in sunlight.', src: 'cassini' }],
      moonInfo: { n: 293, asOf: '2026-08', famous: [{ name: 'Titan', icy: true, note: 'icy crust' }, { name: 'Enceladus', icy: true }], note: MOON_NOTE, alt: 'The NSSDCA summary table still says 274.', src: moonSrc('saturn/moons/', '22 Sep 2026; count "as of August 2026"') }
    },
    uranus: {
      atm: { kind: 'giant', pBar: null, vsEarth: 'no ground: the air just gets thicker and thicker as you go down',
        earthKid: 'Uranus has no ground. Scientists measure at the “1-bar level,” where the air pushes as hard as Earth\'s air at sea level.',
        earthPct: null, earthPctText: 'no surface — 1-bar level (simplification)',
        kid: 'Uranus has hydrogen and helium air with a bit of methane. The methane makes it look blue-green!',
        gases: [['Hydrogen', 82.5, '±3.3'], ['Helium', 15.2, '±3.3'], ['Methane', 2.3]], trace: 'very small amounts of water and ammonia, deep down', clouds: 'clouds that may be methane ice',
        notes: ['Measured at the 1-bar level (no solid surface).', 'NSSDCA: H2 82.5% (±3.3), He 15.2% (±3.3), CH4 2.3%. The methane amount changes with depth and place, so it is a rough number.'],
        src: [{ t: 'NASA NSSDCA Uranus fact sheet', u: fs('uranus') }, S5.notes] },
      rings: { across: 2 * 51149, col: [150, 156, 170], tilted: true,
        bands: [[1.635, 1.639, 0.3], [1.650, 1.654, 0.35], [1.664, 1.668, 0.3], [1.747, 1.753, 0.38], [1.783, 1.789, 0.32], [1.831, 1.837, 0.3], [1.860, 1.866, 0.3], [1.897, 1.903, 0.4], [1.955, 1.959, 0.2], [1.999, 2.009, 0.6]],
        made: 'Dark ice and dust', madeLong: 'Dark chunks, probably ice darkened by radiation, mixed with dust. They reflect only about 2% of sunlight, darker than coal!',
        thick: 'Thin and narrow: most rings are only 1-10 km wide; the widest (Epsilon) is 20-96 km wide.',
        kid: 'Uranus has 13 thin, dark rings. Because Uranus is tipped on its side, its rings go around it like a target!',
        uncertain: ['NSSDCA gives no thickness for Uranus\'s rings.', 'What the dark material is is not certain (maybe radiation-darkened methane ice or other carbon-rich stuff).', 'We draw the rings brighter than real so you can see them.'],
        src: [ringSrc('uranus'), { t: 'NASA Science: Uranus facts', u: sci('uranus') }] },
      topo: { none: true, text: 'No solid ground. Deep inside is a hot, thick soup, not a surface you could climb.' },
      ice: [{ t: 'An "ice giant"', s: 'Most of Uranus is "icy" stuff: water, ammonia and methane. But careful! Deep inside it is a hot, thick fluid, not frozen ice.', src: 'sci' }],
      moonInfo: { n: 29, asOf: '2026-08', famous: [{ name: 'Miranda', icy: true }, { name: 'Titania', icy: true }], note: MOON_NOTE + ' Uranus\'s newest one (S/2023 U1) does not have a name yet.', alt: 'The NSSDCA summary table still says 28.', src: moonSrc('uranus/moons/', '22 Sep 2026; count "as of August 2026"') }
    },
    neptune: {
      atm: { kind: 'giant', pBar: null, vsEarth: 'no ground: the air just gets thicker and thicker as you go down',
        earthKid: 'Neptune has no ground. Scientists measure at the “1-bar level,” where the air pushes as hard as Earth\'s air at sea level.',
        earthPct: null, earthPctText: 'no surface — 1-bar level (simplification)',
        kid: 'Neptune has hydrogen and helium air with some methane, which helps make it blue. It has the fastest winds!',
        gases: [['Hydrogen', 80.0, '±3.2'], ['Helium', 19.0, '±3.2'], ['Methane', 1.5, '±0.5']], trace: 'traces of ethane and heavy hydrogen (HD)', clouds: 'clouds of methane ice',
        notes: ['Measured at the 1-bar level (no solid surface).', 'NSSDCA: H2 80.0% (±3.2), He 19.0% (±3.2), CH4 1.5% (±0.5).'],
        src: [{ t: 'NASA NSSDCA Neptune fact sheet', u: fs('neptune') }, S5.notes] },
      rings: { across: 2 * 62933, col: [168, 140, 128],
        bands: [[1.67, 1.72, 0.1], [2.145, 2.152, 0.4], [2.152, 2.30, 0.06], [2.305, 2.315, 0.22], [2.536, 2.546, 0.45]],
        made: 'Dark dust and ice', madeLong: 'Very dark, dusty material. Scientists think it may be ice "dirtied" with rock dust or carbon stuff, which makes it a bit red.',
        thick: 'Thin and faint. The Adams ring is only about 15 km wide, and it has 5 lumpy arcs.',
        kid: 'Neptune has 5 faint, dark rings. The outer one has bright clumps named Liberty, Equality, Fraternity and Courage!',
        uncertain: ['NSSDCA gives no thickness for Neptune\'s rings.', 'What they are made of is not certain.', 'We draw the rings brighter than real so you can see them.'],
        src: [ringSrc('neptune'), S5.voyNep, S5.adsNep] },
      topo: { none: true, text: 'No solid ground. Deep inside is a hot, thick soup, not a surface you could climb.' },
      ice: [{ t: 'An "ice giant"', s: 'Most of Neptune is "icy" stuff: water, ammonia and methane. But careful! Deep inside it is a hot, thick fluid, not frozen ice.', src: 'sci' }],
      moonInfo: { n: 16, asOf: '2026-09-21', famous: [{ name: 'Triton', icy: true }], note: MOON_NOTE + ' All but two of Neptune\'s moons have names.', src: moonSrc('neptune/moons/', '21 Sep 2026') }
    },
    pluto: {
      atm: { kind: 'thin', pBar: 13e-6, vsEarth: 'about 80,000 times thinner than Earth\'s air',
        kid: 'Pluto has a very thin air of nitrogen with blue haze. When Pluto moves far from the Sun, its air may freeze and fall as snow!',
        gases: [['Nitrogen', 99], ['Methane', 0.5], ['Carbon monoxide', 0.05]], trace: 'traces of hydrogen cyanide and other carbon gases', clouds: 'layers of blue haze',
        notes: ['NSSDCA Pluto sheet: about 13 microbar (0.000013 bar). New Horizons measured about 10-11 microbar in 2015, and the summary table rounds to 0.00001 bar. The numbers change with Pluto\'s seasons.',
          'NASA: the air puffs up when Pluto is closer to the Sun and may freeze back onto the ground when it is far away.'],
        src: [{ t: 'NASA NSSDCA Pluto fact sheet', u: fs('pluto') }, S5.bluesky, { t: 'NASA Science: Pluto facts', u: SCI_PLUTO }] },
      rings: null,
      topo: { items: [{ name: 'Tenzing Montes', kind: 'peak', m: 3500, text: 'Mountains of water ice, about 3.5 km tall: about 4 Burj Khalifas stacked up!' },
        { name: 'Sputnik Planitia', kind: 'deep', m: 3500, km: 1000, text: 'A giant ice-filled basin about 1,000 km wide. Its edges sit about 3.5 km below Pluto\'s average level.' }],
        notes: ['Tenzing Montes (once called Norgay Montes): NASA Photojournal (2015) says about 3,500 m; 2018 maps from the Lunar and Planetary Institute show peaks up to about 6 km above the ground around them; NASA Science says Pluto\'s mountains reach 2-3 km. We show 3.5 km and note it is uncertain.',
          'Sputnik Planitia: about 2.5 km deep on average (LPI maps).'],
        src: [S5.plutoMtn, S5.lpiPluto, { t: 'NASA Science: Pluto facts', u: SCI_PLUTO }] },
      ice: [{ t: 'Water-ice mountains', s: 'Pluto\'s mountains are made of water ice, frozen as hard as rock.', src: 'plutoMtn' },
        { t: 'A heart of nitrogen ice', s: 'Sputnik Planitia, the left side of Pluto\'s heart, is a giant field of frozen nitrogen (with some carbon monoxide and methane ice).', src: 'lpiPluto' }],
      moonInfo: { n: 5, asOf: '2026-09-21', famous: [{ name: 'Charon', icy: true }], note: 'Charon, Nix, Hydra, Kerberos and Styx.', src: moonSrc('dwarf-planets/pluto/moons/', '21 Sep 2026') }
    },
    charon: {
      atm: { kind: 'none', pBar: 0, vsEarth: 'essentially no air at all',
        kid: 'Charon has essentially no air. When New Horizons looked in 2015, it found none.',
        gases: [], notes: ['New Horizons (Stern et al. 2017): no nitrogen above 4.2 trillionths of a bar, and nothing else above 0.3 billionths of a bar.'], src: [S5.charonAtm] },
      rings: null,
      topo: { items: [{ name: 'Serenity Chasma canyon belt', kind: 'deep', m: 7500, km: 1800, text: 'Giant cracks at least 1,800 km long and up to 7.5 km deep, almost as deep as Everest is tall!' }],
        notes: ['NASA Photojournal PIA20467: the canyon belt (including Serenity Chasma) is at least 1,800 km long and up to 7.5 km deep.'], src: [S5.charonHulk] },
      ice: [{ t: 'Water-ice crust', s: 'Charon\'s outside is mostly water ice. Long ago, a frozen ocean inside may have pushed out and cracked it.', src: 'charonHulk' }],
      moonInfo: { n: 0, asOf: '2026-09-21', famous: [], note: 'Charon is itself a moon (of Pluto), and it has no moons of its own.', src: moonSrc('dwarf-planets/pluto/moons/', '21 Sep 2026') }
    }
  };
  var S19 = {
    nasaMercury: { t: 'NASA NSSDCA Mercury fact sheet', u: fs('mercury') },
    nasaVenus: { t: 'NASA NSSDCA Venus fact sheet', u: fs('venus') },
    nasaEarth: { t: 'NASA NSSDCA Earth fact sheet', u: fs('earth') },
    nasaMars: { t: 'NASA NSSDCA Mars fact sheet', u: fs('mars') },
    nasaJupiter: { t: 'NASA NSSDCA Jupiter fact sheet', u: fs('jupiter') },
    nasaSaturn: { t: 'NASA NSSDCA Saturn fact sheet', u: fs('saturn') },
    nasaUranus: { t: 'NASA NSSDCA Uranus fact sheet', u: fs('uranus') },
    nasaNeptune: { t: 'NASA NSSDCA Neptune fact sheet', u: fs('neptune') },
    sciMercury: { t: 'NASA Science: Mercury facts', u: sci('mercury') },
    sciVenus: { t: 'NASA Science: Venus facts', u: sci('venus') },
    sciEarth: { t: 'NASA Science: Earth facts', u: sci('earth') },
    sciMars: { t: 'NASA Science: Mars facts', u: sci('mars') },
    sciJupiter: { t: 'NASA Science: Jupiter facts', u: sci('jupiter') },
    sciSaturn: { t: 'NASA Science: Saturn facts', u: sci('saturn') },
    sciUranus: { t: 'NASA Science: Uranus facts', u: sci('uranus') },
    sciNeptune: { t: 'NASA Science: Neptune facts', u: sci('neptune') },
    noaaNormals: { t: 'NOAA NCEI 1991–2020 U.S. Climate Normals', u: 'https://www.ncei.noaa.gov/products/land-based-station/us-climate-normals' },
    cassiniSeasons: { t: "NASA Science: Saturn's Seasons Are Made in the Shade (Cassini, 19 Apr 2010)", u: 'https://science.nasa.gov/missions/cassini/saturns-seasons-are-made-in-the-shade/' }
  };
  var COMPARE = [{ name: 'Burj Khalifa', m: 828, icon: '🏙️' }, { name: 'Mount Everest', m: 8849, icon: '🏔️' }, { name: 'Jet plane cruising', m: 11000, icon: '✈️' }];
  PLANETS.concat(DWARFS, MOONS).forEach(function (b) {
    var x = V5[b.key]; for (var k in x) b[k] = x[k];
    b.ice.forEach(function (i) { i.src = i.src === 'sci' ? { t: 'NASA Science: ' + b.name + ' facts', u: sci(b.key) } : S5[i.src]; });
  });
  // v5 extra disagreements, shown in 📚 Sources
  function addDis(n, list) { var b = PLANETS.concat(DWARFS, MOONS).filter(function (q) { return q.key === n; })[0]; b.disagree = (b.disagree || []).concat(list); }
  addDis('jupiter', ['Moons: NASA Science says 115 (IAU-recognized, page updated 21 Sep 2026); the older NSSDCA summary table says 95.']);
  addDis('saturn', ['Moons: NASA Science says 293 (as of August 2026); the NSSDCA summary table says 274.', 'Ring thickness: about 10 m (NASA Science), 5-30 m (NSSDCA ring sheet); older estimates said up to about 1 km.']);
  addDis('uranus', ['Moons: NASA Science says 29 (as of August 2026); the NSSDCA summary table says 28.']);
  addDis('mars', ['Olympus Mons: 21.9 km above the Mars datum (NASA Photojournal) vs "about 25 km" in older books vs 40 km from base to top (NASA Science). Different starting levels.', 'Valles Marineris depth: about 7 km in many places, 9.3 km at the deepest (NASA Science).', 'Air pressure: 6.36 mb (NSSDCA, changes 4.0-8.7 mb with seasons) vs 0.01 bar in the summary table.']);
  addDis('venus', ['Air pressure: 92 bar (NSSDCA) vs "about 93 times Earth\'s" (NASA Science).', 'Maxwell Montes: almost 11 km (PIA00149) vs 11.5 km (PIA00241).']);
  addDis('earth', ['Everest: 8,849 m (2020 survey, used) vs 8,848 m (older NOAA page).']);
  addDis('mercury', ['Exosphere gases: NASA Science lists helium as a main one; the NSSDCA sheet lists magnesium and calls helium only "possible".']);
  addDis('pluto', ['Air pressure: about 13 microbar (NSSDCA sheet) vs 10-11 microbar (New Horizons 2015) vs 0.00001 bar (summary table).', 'Tenzing Montes height: 3.5 km (NASA Photojournal 2015) vs up to about 6 km above the base (LPI maps 2018); NASA Science says Pluto\'s mountains reach 2-3 km.']);
  // ---------- v7: "On the surface" (what a crewed mission would find), Lab only ----------
  // Every number in an item's text is in one of its quotes (checked by tests/planet-data-check.js), or listed in calc[] and explained in notes.
  // f = saved page in _nasa/ that holds the quote. dist = NSSDCA "Distance from Earth" minimum/maximum (10^6 km).
  var S7 = {
    sci: function (k) { var n = k[0].toUpperCase() + k.slice(1); return { t: 'NASA Science: ' + n + ' facts', u: sci(k), f: 'sci-' + k + '.txt' }; },
    sheet: function (k) { var n = k[0].toUpperCase() + k.slice(1); return { t: 'NASA NSSDCA ' + n + ' fact sheet', u: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/' + k + 'fact.html', f: k + '.html' }; },
    sun: { t: 'NASA Science: Sun facts', u: 'https://science.nasa.gov/sun/facts/', f: 'v7-sun-facts.txt' },
    parker: { t: 'NASA Science: Parker Solar Probe', u: 'https://science.nasa.gov/mission/parker-solar-probe/', f: 'v7-parker.txt' },
    galileo: { t: 'NASA Science: Galileo mission', u: 'https://science.nasa.gov/mission/galileo/', f: 'v7-galileo.txt' },
    probe: { t: 'NASA Science: Galileo Jupiter atmospheric probe', u: 'https://science.nasa.gov/mission/galileo-jupiter-atmospheric-probe/', f: 'v7-galileo-probe.txt' },
    cassini: { t: 'NASA Science: Cassini Grand Finale', u: 'https://science.nasa.gov/mission/cassini/grand-finale/overview/', f: 'v7-cassini.txt' },
    voyager: { t: 'NASA Science: Voyager 2', u: 'https://science.nasa.gov/mission/voyager/voyager-2/', f: 'v7-voyager2.txt' },
    sunset: { t: 'NASA Science: Sunset in Mars\' Gale Crater (Curiosity)', u: 'https://science.nasa.gov/resource/sunset-in-mars-gale-crater/', f: 'v7-mars-sunset.txt' },
    butter: { t: 'NASA Science: Mount Sharp panorama (Curiosity)', u: 'https://science.nasa.gov/resource/mount-sharp-panorama-in-white-balanced-colors/', f: 'v7-mars-butterscotch.txt' },
    marsRad: { t: 'NASA Science: Radiation exposure on a Mars trip (Curiosity RAD)', u: 'https://science.nasa.gov/resource/radiation-exposure-comparisons-with-mars-trip-calculation/', f: 'v7-mars-radiation.txt' }
  };
  function s7(r, q) { var o = typeof r === 'string' && S7[r] && S7[r].u ? S7[r] : r; return { t: o.t, u: o.u, f: o.f, q: q }; }
  var SURF = {
    sun: { solid: false, au: 149.598, kid: 'No surface at all! The Sun is a giant ball of super-hot, glowing gas called plasma.',
      items: [
        { k: 'ground', icon: '🔥', title: 'No ground', text: 'The Sun doesn’t have a solid surface. The part we call its surface (the photosphere) is glowing plasma, not rock. There is nothing to stand on.', src: [s7('sun', ['The Sun doesn’t actually have a solid surface because it’s a ball of plasma.', 'the photosphere'])] },
        { k: 'probe', icon: '🛰️', title: 'What a probe faces', text: 'NASA’s Parker Solar Probe flies through the Sun’s outer air. Its heat shield is 11.43 cm thick and can take nearly 1,377 °C. It gets within about 6.2 million km of the Sun, the first spacecraft to “touch” it.', src: [s7('parker', ['a 4.5-inch-thick (11.43 cm) carbon-composite shield, which can withstand temperatures reaching nearly 2,500 degrees Fahrenheit (1,377 Celsius)', 'come within about 3.9 million miles (6.2 million kilometers) of the Sun', 'This marked the first time in history, a spacecraft had touched the Sun.'])] },
        { k: 'rad', icon: '☢️', title: 'Heat and radiation', text: 'Its outer air, the corona, reaches up to 2 million °C. No person could ever go there.', src: [s7('sun', ['The corona reaches up to 3.5 million °F (2 million °C)'])] },
        { k: 'light', icon: '💡', title: 'Sunlight’s trip', text: 'Light from the Sun takes about eight minutes to reach Earth.', src: [s7(S7.sci('earth'), ['It takes about eight minutes for light from the Sun to reach our planet.'])] },
        { k: 'safe', icon: '😎', title: 'Safety tip', text: 'Never look straight at the Sun, not even for a second.', src: [s7('sun', ['never look directly at the Sun'])] }
      ], notes: ['The Sun has no floor, so the walking numbers are pretend: what a jump would be if you could stand at its visible surface.'] },
    mercury: { solid: true, dist: [77.3, 221.9], kid: 'A rocky, cratered world like our Moon, with a giant Sun in a black sky.',
      items: [
        { k: 'ground', icon: '🪨', title: 'The ground', text: 'Solid rock covered in craters, like our Moon. Most of it would look greyish-brown.', src: [s7(S7.sci('mercury'), ['Mercury\'s surface resembles that of Earth\'s Moon, scarred by many impact craters', 'Most of Mercury\'s surface would appear greyish-brown to the human eye'])] },
        { k: 'sky', icon: '🌞', title: 'The sky', text: 'The Sun looks more than three times as big as from Earth, and up to seven times as bright. There is almost no air, so the sky stays black even in the day.', src: [s7(S7.sci('mercury'), ['the Sun would appear more than three times as large as it does when viewed from Earth, and the sunlight would be as much as seven times brighter'])] },
        { k: 'rad', icon: '☢️', title: 'Radiation', text: 'Fierce sunlight and solar radiation. Mercury’s magnetic field is only 1% as strong as Earth’s, so it can’t shield a crew much.', src: [s7(S7.sci('mercury'), ['The temperatures and solar radiation that characterize this planet are most likely too extreme', 'Mercury\'s magnetic field at the surface has just 1% the strength of Earth\'s'])] },
        { k: 'day', icon: '🌗', title: 'Day and night', text: 'One full day and night lasts 176 Earth days: months of baking sunlight, then months of freezing dark.', src: [s7(S7.sci('mercury'), ['One Mercury solar day (one full day-night cycle) equals 176 Earth days'])] }
      ], notes: ['Black sky: worked out. With almost no air there is nothing to scatter sunlight, like on our Moon.'] },
    venus: { solid: true, dist: [38.2, 261.0], kid: 'Solid rocky ground, but crushing air, oven heat and acid clouds overhead.',
      items: [
        { k: 'ground', icon: '🪨', title: 'The ground', text: 'Solid, rocky ground with volcanoes and mountains. Lander photos show a barren, dim, rocky landscape.', src: [s7(S7.sci('venus'), ['Photos they snapped before the landers cooked show a barren, dim, and rocky landscape'])] },
        { k: 'sky', icon: '🌫️', title: 'The sky', text: 'Thick clouds hide the Sun. The sky is dim, probably some shade of sulfur yellow.', src: [s7(S7.sci('venus'), ['a sky that is likely some shade of sulfur yellow'])] },
        { k: 'press', icon: '🎈', title: 'Crushing air', text: 'The air pressure is 92 bar: like being about 930 m deep in the ocean. A spacesuit would be crushed.', src: [s7(S7.sheet('venus'), ['Surface pressure: 92 bars']), s7(S7.sci('venus'), ['(930 meters)'])] },
        { k: 'weather', icon: '🧪', title: 'Acid clouds', text: 'The clouds are made of sulfuric acid. High up, winds blow as fast as 360 km/h.', src: [s7(S7.sci('venus'), ['dense clouds composed of sulfuric acid', 'winds measured as high as 224 mph (360 kph)'])] },
        { k: 'probe', icon: '🛰️', title: 'What probes found', text: 'Ten probes reached the ground. The longest lasted two hours and the shortest 23 minutes before the heat and pressure cooked them.', src: [s7(S7.sci('venus'), ['Ten probes made it to the surface, and a few functioned briefly after landing.', 'The longest survivor lasted two hours; the shortest, 23 minutes.'])] },
        { k: 'day', icon: '🌗', title: 'Day and night', text: 'From sunrise to sunset takes 117 Earth days.', src: [s7(S7.sci('venus'), ['sunrise to sunset would take 117 Earth days'])] }
      ], notes: [] },
    earth: { solid: true, baseline: true, kid: 'This is what we’re used to: solid ground, air we can breathe and a blue sky. Every other world is compared with this.',
      items: [
        { k: 'ground', icon: '🪨', title: 'The ground', text: 'Rock, soil and sand, with oceans of liquid water.', src: [s7(S7.sci('earth'), ['the only planet in our solar system with liquid water on the surface'])] },
        { k: 'sky', icon: '🌤️', title: 'The sky', text: 'The familiar blue sky by day, and the Moon at night.', src: [s7(S7.sci('mars'), ['the familiar blue tint we see on Earth'])] },
        { k: 'rad', icon: '🛡️', title: 'Radiation', text: 'Our air and magnetic field shield us from much of the Sun’s harmful radiation.', src: [s7(S7.sci('earth'), ['shields us from much of the harmful radiation coming from the Sun'])] }
      ], notes: [] },
    mars: { solid: true, dist: [54.6, 401.4], kid: 'A rocky red desert: bouncy steps, a dusty sky and blue sunsets.',
      items: [
        { k: 'ground', icon: '🪨', title: 'The ground', text: 'Rocky, dusty desert. Rusty dust looks red from far away; up close there are browns, golds and tans.', src: [s7(S7.sci('mars'), ['At the surface, we see colors such as brown, gold, and tan.'])] },
        { k: 'sky', icon: '🌇', title: 'The sky', text: 'By day the sky is hazy from floating dust, a butterscotch color to our eyes. At sunset it turns blue near the Sun!', src: [s7(S7.sci('mars'), ['To our eyes, the sky would be hazy and red because of suspended dust instead of the familiar blue tint we see on Earth.']), s7('butter', ['The Martian sky would look more of a butterscotch color to the human eye']), s7('sunset', ['This was the first sunset observed in color by Curiosity.', 'permit blue light to penetrate the atmosphere more efficiently'])] },
        { k: 'rad', icon: '☢️', title: 'Radiation', text: 'Mars has no global magnetic field and very thin air (6.36 mb), so more space radiation reaches the ground. A trip there, 500 days on Mars and back adds up to about 1 sievert of radiation, a lot for a human body.', src: [s7(S7.sci('mars'), ['Mars has no global magnetic field today']), s7(S7.sheet('mars'), ['Surface pressure: 6.36 mb']), s7('marsRad', ['500-day stay on Mars', 'such a mission would result in a radiation exposure of about 1 sievert'])] },
        { k: 'weather', icon: '🌪️', title: 'Dust storms', text: 'Sometimes winds whip up dust storms that cover much of the planet. It can take months for the dust to settle.', src: [s7(S7.sci('mars'), ['Occasionally, winds on Mars are strong enough to create dust storms that cover much of the planet.', 'After such storms, it can be months before all of the dust settles.'])] },
        { k: 'day', icon: '🌗', title: 'Day and night', text: 'A Mars day is called a sol. It’s only a little longer than ours.', src: [s7(S7.sci('mars'), ['Martian days are called sols'])] }
      ], notes: [] },
    jupiter: { solid: false, dist: [588.5, 968.5], kid: 'No ground at all! Just thicker and thicker gas, down to crushing pressure.',
      items: [
        { k: 'ground', icon: '☁️', title: 'No ground', text: 'There is nowhere to land. Going down, the gas gets thicker and hotter until it would crush, melt and vaporize a spacecraft.', src: [s7(S7.sci('jupiter'), ['While a spacecraft would have nowhere to land on Jupiter', 'crush, melt, and vaporize spacecraft'])] },
        { k: 'probe', icon: '🪂', title: 'What a probe faced', text: 'In 1995 NASA’s Galileo probe dove in. It sent data for 58 minutes, sinking about 200 km, until the pressure was 23 times Earth’s and the heat silenced it.', src: [s7('probe', ['Dec. 7, 1995', 'returned valuable data for 58 minutes']), s7('galileo', ['floated down about 200 kilometers', 'a pressure 23 times that of the average on Earth\'s surface', 'high temperatures silenced the probe\'s transmitters'])] },
        { k: 'rad', icon: '☢️', title: 'Radiation', text: 'Jupiter’s huge magnetic field makes intense radiation that can damage spacecraft. NASA’s Galileo orbiter took 25 times the radiation that would be deadly for a person.', src: [s7(S7.sci('jupiter'), ['creating intense radiation that bombards the innermost moons and can damage spacecraft']), s7('galileo', ['25 times more radiation than the level considered deadly for humans'])] },
        { k: 'weather', icon: '🌀', title: 'Wind', text: 'Winds reach 539 km/h at the equator.', src: [s7(S7.sci('jupiter'), ['335 miles per hour (539 kilometers per hour) at the equator'])] }
      ], notes: ['No floor, so the walking numbers are pretend: what a jump would be at the cloud-top level (the 1-bar level).'] },
    saturn: { solid: false, dist: [1205.5, 1658.6], kid: 'No ground here either: a giant ball of gas wrapped in icy rings.',
      items: [
        { k: 'ground', icon: '☁️', title: 'No ground', text: 'There is nowhere to land. Deep inside, the pressure and heat would crush, melt and vaporize any spacecraft.', src: [s7(S7.sci('saturn'), ['While a spacecraft would have nowhere to land on Saturn', 'would crush, melt, and vaporize any spacecraft'])] },
        { k: 'probe', icon: '☄️', title: 'What a probe faced', text: 'In 2017 NASA’s Cassini dove into Saturn on purpose, sending data until it burned up like a meteor.', src: [s7('cassini', ['Cassini plunged into the planet\'s atmosphere', 'Soon after, Cassini burned up and disintegrated like a meteor.', '2017'])] },
        { k: 'weather', icon: '🌀', title: 'Wind', text: 'Winds high up reach 500 meters per second near the equator: faster than a jet plane.', src: [s7(S7.sci('saturn'), ['Winds in the upper atmosphere reach 1,600 feet per second (500 meters per second) in the equatorial region.'])] }
      ], notes: ['No floor, so the walking numbers are pretend: what a jump would be at the cloud-top level (the 1-bar level).', 'Faster than a jet: a jet cruises at about 250 m/s (common knowledge, not from NASA).'] },
    uranus: { solid: false, dist: [2580.6, 3153.5], kid: 'An ice giant with no true surface, tipped right over on its side.',
      items: [
        { k: 'ground', icon: '🧊', title: 'No ground', text: 'Uranus doesn’t have a true surface. Below the gas is a hot, thick fluid of “icy” stuff: water, methane and ammonia.', src: [s7(S7.sci('uranus'), ['As an ice giant, Uranus doesn’t have a true surface.', 'a hot dense fluid of "icy" materials'])] },
        { k: 'probe', icon: '🛰️', title: 'What visited', text: 'Only Voyager 2 has visited, flying past in 1986. No probe has ever gone inside.', src: [s7('voyager', ['Voyager 2 is the only spacecraft to visit Uranus and Neptune.', 'Jan 24, 1986: Uranus Flyby'])] },
        { k: 'day', icon: '🌑', title: 'Long darkness', text: 'Because Uranus is tipped over, half the planet gets a 21-year-long dark winter.', src: [s7(S7.sci('uranus'), ['plunging the other half of the planet into a 21-year-long, dark winter'])] }
      ], notes: ['No floor, so the walking numbers are pretend: what a jump would be at the cloud-top level (the 1-bar level).'] },
    neptune: { solid: false, dist: [4319.0, 4711.0], kid: 'A dark, freezing, super-windy ice giant with no solid surface.',
      items: [
        { k: 'ground', icon: '🧊', title: 'No ground', text: 'Neptune does not have a solid surface. Below the gas is a hot, thick fluid of “icy” stuff: water, methane and ammonia.', src: [s7(S7.sci('neptune'), ['Neptune does not have a solid surface.', 'a hot dense fluid of "icy" materials – water, methane, and ammonia'])] },
        { k: 'sky', icon: '🌒', title: 'The sky', text: 'So far from the Sun that high noon would look like dim twilight to us.', src: [s7(S7.sci('neptune'), ['Neptune is so far from the Sun that high noon on the big blue planet would seem like dim twilight to us.'])] },
        { k: 'weather', icon: '🌀', title: 'Wind', text: 'The fastest winds in the solar system: over 2,000 km/h, whipping clouds of frozen methane. Earth’s strongest winds reach only about 400 km/h.', src: [s7(S7.sci('neptune'), ['These winds whip clouds of frozen methane across the planet at speeds of more than 1,200 miles per hour (2,000 kilometers per hour).', 'Even Earth\'s most powerful winds hit only about 250 miles per hour (400 kilometers per hour).'])] },
        { k: 'probe', icon: '🛰️', title: 'What visited', text: 'Only Voyager 2, flying past in 1989.', src: [s7('voyager', ['Voyager 2 is the only spacecraft to visit Uranus and Neptune.', 'Aug 25, 1989: Neptune Flyby'])] }
      ], notes: ['No floor, so the walking numbers are pretend: what a jump would be at the cloud-top level (the 1-bar level).'] },
    pluto: { solid: true, dist: [4284.7, 7528.0], kid: 'Icy mountains, a frozen heart, super-light steps and a dim, twilight Sun.',
      items: [
        { k: 'ground', icon: '🏔️', title: 'The ground', text: 'Solid and icy: mountains made of big blocks of water ice, and smooth plains of frozen nitrogen with no craters.', src: [s7(S7.sci('pluto'), ['The mountains are big blocks of water ice', 'The most prominent plains observed on Pluto appear to be made of frozen nitrogen gas and show no craters.'])] },
        { k: 'sky', icon: '🌒', title: 'The sky', text: 'At noon the Sun is only 1/900 as bright as on Earth: about like Earth near sunset, all day long.', src: [s7(S7.sci('pluto'), ['the Sun would be 1/900 the brightness it is here on Earth', 'There is a moment each day near sunset here on Earth when the light is the same brightness as midday on Pluto.'])] },
        { k: 'charon', icon: '🌕', title: 'Charon in the sky', text: 'Pluto’s moon Charon never rises or sets: it hangs over the same spot. From that side of Pluto it looks about 7 times as wide as our Moon looks from Earth.', calc: [7], src: [s7(S7.sci('pluto'), ['This means Charon neither rises nor sets, but hovers over the same spot on Pluto\'s surface.'])] },
        { k: 'rad', icon: '☢️', title: 'Radiation', text: 'Nobody knows yet whether Pluto has a magnetic field, and the air is far too thin to help. A crew would need full shielding.', src: [s7(S7.sci('pluto'), ['It isn\'t known whether Pluto has a magnetic field'])] }
      ], notes: ['Charon about 7 times as wide as our Moon: worked out. Charon is 1,212 km across and about 18,400 km above Pluto\'s surface (19,596 km center to center minus Pluto\'s 1,188 km radius), so it spans about 3.8°. Our Moon spans about 0.52° (3,475 km at 384,400 km).'] }
  };
  var MOON_DIST_KM = 384400; // NSSDCA Moon sheet: semimajor axis 0.3844 x 10^6 km
  return { PLANETS: PLANETS, DWARFS: DWARFS, MOONS: MOONS, MOON: MOON, SUN: SUN, EARTH: EARTH, SOURCES: SOURCES, TAKEOFF: TAKEOFF, FT: FT, byName: byName, jump: jump, derive: derive, keplerPos: keplerPos, toF: toF, FETCHED: '2026-10-27', FETCHED_V5: '2026-10-28', FETCHED_V7: '2026-10-28', FETCHED_V19: '2026-11-30', SURF: SURF, V7_SOURCES: S7, MOON_DIST_KM: MOON_DIST_KM, V5_SOURCES: S5, V19_SOURCES: S19, COMPARE: COMPARE };
});
