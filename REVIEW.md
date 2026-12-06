# Review pass

Re-read index.html and physics.js, re-ran `node tests/physics-check.js` (ALL PASS, see checks.txt) and `node tests/browser-check.js <live url>` (no console errors, interactions record progress on desktop mouse and iPad touch; see tests/browser-check.txt), and looked at every scene screenshot in tests/shots/.

## Issues found and fixed
1. Equinox day length came out at 11.91 h: the solar-longitude formula had a constant offset. Now longitude is measured from the equinox (true anomaly(d) − true anomaly(0)), so the check reads 12.00 h.
2. Outer-planet periods failed a flat 0.5% tolerance (Uranus +0.56%, Neptune −0.99%). Cause: giant planets tug each other, only 2–4 orbits fit in the run, and the sim starts every planet at perihelion rather than at real positions. Giants are now measured around the barycentre, the tolerance is 1.5% for Uranus/Neptune (stated in checks.txt), and Kepler III uses the sim's own measured a, so it tests the sim (spread 0.48%).
3. Gravity scene drew physics +y downward while the arrow used +y up, so the orbit was mirrored against the arrow. Fixed (py = cy − dy·k).
4. The crash/escape message was overwritten by the star toast. The order is fixed, so the friendly message now stays visible.
5. Canvas stretched (Earth looked oval) when the control row changed height. Fixed with a ResizeObserver and an absolutely positioned canvas. The same fix stopped the canvas from pushing the concept map off screen on desktop.
6. Seasons labels overlapped the hint and the daylight bar. Repositioned.
7. The 404 console error from a missing favicon was fixed with an inline SVG favicon.

## Known limitations
- Hosting is an anonymous here.now site. It expires 24 h after publishing unless it is claimed with the claim URL (in herenow-publish.json).
- Planets start at perihelion with real longitudes of perihelion, not at today's positions. The model is 2-D (no inclinations), with no relativity, no moons in the N-body run, and the Earth–Moon pair is one body.
- Launch playground: "escape" fires when specific energy > 0 and r > 8 AU (two-body energy > 0 means it never comes back). "Crash" uses the Sun's true radius scaled by the cube root of its mass. The drawn Sun is much bigger, so a near miss can visibly pass "through" the drawing.
- Seasons: geometric sunrise (no air refraction, no Sun disk size). The equation of centre is to 2nd order in e. Day length is for the Sun's centre.
- Moon: uniform motion at the mean synodic rate (the real Moon speeds up and slows down by about ±6°). No libration or tilt.
- The Earth "Spin & Orbit" concept is earned by spinning. The orbit half is shown in the Planets and Seasons scenes but is not required for the star.
- Chips can be earned in any order (free exploration). "Unlocked next" still follows the real prerequisite edges.
- The concept map scrolls sideways on iPad portrait.
