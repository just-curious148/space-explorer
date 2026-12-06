# Space Explorer

[![Physics checks](https://github.com/just-curious148/space-explorer/actions/workflows/physics.yml/badge.svg)](https://github.com/just-curious148/space-explorer/actions/workflows/physics.yml)

**Live demo:** [onyx-sonnet-y283.here.now](https://onyx-sonnet-y283.here.now/)

![Space Explorer on a desktop browser](screenshots/desktop.png)

An interactive, iPad-first space science app for kids: ten labs
(Planet Lab with Pluto and Charon, Spacetime, Ice Age Clock, Moon,
Seasons, Goldilocks, Heat, Water, Atoms, Quantum) running on real
physics and NASA data, with pre-recorded narration. I built it for my
son with a team of Grok Bot agents: I wrote the spec, directed the
build, tested every lab on an iPad, and shipped it as a static site.

This repo is the app plus the build log: the spec, what broke and how it
was fixed, and the decisions on accuracy, voice, hosting, and keys. My
other build, a multi-agent YouTube production pipeline, is in
[hard-to-vary](https://github.com/just-curious148/hard-to-vary).

![Space Explorer at iPad size](screenshots/ipad.png)

## How it works

The app is a static site. A shared physics module drives the labs;
wording is signed off first, then recorded as Eve clips so every
device hears the same guide.

```mermaid
flowchart LR
  data[NASA-sourced numbers] --> physics[physics.js]
  physics --> labs[Labs]
  physics --> tests[physics-check.js]
  copy[Signed-off wording] --> voice[build-voice.py]
  voice --> labs
  labs --> site[Static site]
```

- Physics engine and n-body / seasons math: [`physics.js`](physics.js)
- Headless physics checks (energy, periods, Kepler III, escape/crash, equinox day length): [`tests/physics-check.js`](tests/physics-check.js)
- Planet and Pluto data, with labeled NASA disagreements: [`planet-data.js`](planet-data.js)
- Narration pipeline (reads `XAI_API_KEY` from the environment, never writes it): [`tools/build-voice.py`](tools/build-voice.py)

## What I asked for

The brief was a polished, kid-friendly space app, built first for iPad:
touch-first, large tap targets, pinch and drag, landscape and portrait,
smooth in Safari. I wanted real physics and NASA-sourced numbers, with
any squeezed scale or simplification clearly labeled so a drawing would
never be mistaken for a measurement.

A few things I was particular about:

- Include Pluto, even though it is a dwarf planet, along with Charon.
- Give ice and height comparisons a child can feel: Pluto's ice
  mountains (Tenzing Montes, about 3.5 km) next to familiar heights,
  Olympus Mons next to Everest, a jump on each world compared with a
  one-foot jump on Earth.
- Read-aloud narration should sound like a friendly guide, not a
  monotone default browser voice.
- Content first. Voice and "Read to me" came only after I signed off
  on the final wording.

I was free to improve the design when that made the result better, as
long as those requirements stayed and the changes were reported.

## What I shipped

A static web app you can open in a browser. The later modules include:

- **Planet Lab.** The planets (and Pluto) around the Sun, with surface
  gravity, a jump comparison, size comparisons, temperatures, day and
  year lengths, and later each world's atmosphere compared with Earth's.
- **Spacetime View.** The same system on a 3D grid, with gravity wells
  drawn as a labeled visual analogy, not as a measured depth.
- **Ice Age Clock.** The Milankovitch cycles, with ice and sunlight
  shown together, and short questions for the reader.
- **Moon and Seasons.** Phases, eclipses (hits and misses), and why
  tilt makes seasons.
- **Goldilocks, Heat, and Water.** Habitable-zone distance, heat, and
  why ice floats, in the same touch-first style.
- **Atoms and Quantum.** Later rooms, still written in plain words.

Narration is pre-recorded in Eve's voice and played from MP3s in the
repo, so every device hears the same guide. Before a release, physics checks and live tests run at iPad
(portrait and landscape) and desktop sizes.

## What broke, and what changed

Most of the useful fixes came from actually using the app, not from the
first design. A fuller list is in [`REVIEW.md`](REVIEW.md). A few that
taught us something:

1. **Equinox day length came out at 11.91 hours.** The solar-longitude
   formula had a constant offset. Measuring longitude from the equinox
   made the check read 12.00 hours.
2. **Outer-planet periods failed a tight 0.5% tolerance.** Uranus was
   off by 0.56% and Neptune by 0.99%, because the giants tug each
   other, only a few orbits fit in the run, and every planet started
   at perihelion rather than at today's positions. The giants are now
   measured around the barycentre, and the tolerance for Uranus and
   Neptune is a labeled 1.5%.
3. **The gravity scene drew physics one way up and the arrow the other
   way**, so the orbit was mirrored. The sign was flipped.
4. **The crash/escape message was overwritten** by a later toast. The
   order was fixed so the useful message stays visible.
5. **The canvas stretched** when the control row changed height, and
   Earth looked oval. A `ResizeObserver` and an absolutely positioned
   canvas fixed it, and also stopped the canvas from pushing the
   concept map off screen on desktop.
6. **Season labels overlapped** the hint and the daylight bar. They
   were moved.
7. **The first voice plan did not travel.** Microsoft Edge has
   natural-sounding voices, but they only play inside Edge on a Windows
   or Mac computer. On an iPad, every browser, Edge included, uses
   Apple's engine, and a device that has not downloaded extra voices
   falls back to the default. Kids on different devices would have
   heard different voices. The agents switched to pre-generated Eve
   clips, stored in the app, so the voice is the same everywhere.
8. **Anonymous preview hosts expired in 24 hours.** Early builds were
   published to temporary [here.now](https://here.now) URLs. The
   lasting site uses a claimed slug, updated in place, so a refresh on
   the iPad picks up the new version without a new address.
9. **An API key went missing.** A fresh xAI key was issued and kept in
   the environment, never in this repo. The voice-build script reads
   `XAI_API_KEY` and passes it to curl on stdin; it is never printed or
   written to disk.

When NASA's own pages disagreed, for example on Pluto's average
temperature or gravity, the app records the disagreement instead of
picking a number and hiding the conflict.

## Decisions I still agree with

**Accuracy, with labels.** Distances in the drawings are often
squished so the planets can be seen, and those drawings carry an orange
tag. Gravity-well depth is a visual analogy. The one-foot jump uses the
same take-off speed on every world and ignores air. The n-body run is
2-D, starts at perihelion, and treats the Earth–Moon pair as one body.
The ice-sheet picture is a one-input model driven only by summer
sunshine, so it misses some of the big ice ages; the notes say so, and
a dashed line of the real record is there to compare. The physics
checks and their stated tolerances are in
[`tests/physics-checks.txt`](tests/physics-checks.txt). Re-run them
with `node tests/physics-check.js`.

**Voice after content, and one voice everywhere.** I signed off on the
wording first. The pre-recorded Eve clips cost very little: about
ninety-three cents for the first large batch (Moon, Seasons, Atoms, and
Quantum, 273 clips), then about six cents for Heat and three cents for
Water. Hosting is a static site, so the only ongoing cost is file
size, around 50 MB, and each clip loads only when it is tapped.

**Keys stay out of the repo.** `tools/build-voice.py` needs
`XAI_API_KEY` in the environment. The script that updates the claimed
host reads `~/.herenow/credentials` and never prints the key. Signed
upload receipts from past publishes are not in this repo.

## Run it locally

The app is static files. From this directory:

```bash
python3 -m http.server 8000
```

Then open [http://127.0.0.1:8000/](http://127.0.0.1:8000/) in a
browser. An iPad on the same network can use the computer's address to
test touch and both orientations, which is how the later revisions were
checked.

To rebuild Mars narration after editing a line (unchanged clips are
kept, so a re-run costs nothing):

```bash
XAI_API_KEY=... python3 tools/build-voice.py
```

## What's in this repo, and what is not

The published app (HTML, JavaScript, CSS, NASA and drawn textures,
photos, and the Eve MP3s), the voice and publish tools, the physics
checks, and the review of what broke.

Not included: working drafts, snapshots of NASA web pages used while
sourcing numbers, short-lived upload receipts, and a few hundred local
screenshot dumps from iPad-size test passes.

Planet maps and photographs are attributed in the app. Several are NASA
public-domain products (for example Blue Marble and New Horizons maps
of Pluto and Charon). Artist-colored maps are labeled as such.

## License

MIT. See [LICENSE](LICENSE).
