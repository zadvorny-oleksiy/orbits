# Spec

Agreed on 2026-10-29 before any code was written (plan: `~/Desktop/Youtube/plans/solar-system/PLAN.md`). `FEATURES.md` and `HISTORY.md` describe what is actually built; this file is the plan.

The real Solar System on any date, seen from above. The planets are where they really are; drag the shuttle under the map and time runs forward or back, faster the further you pull. Distances are true (linear) — pinch out from Mercury to Neptune. Tap a planet and the camera flies to it and follows it, with a live card. The point of the video: Kepler's equation and the JPL elements without a library, a pinch with a focal point and a camera matrix, a shuttle gesture for time, thousands of particles in one Skia `Points`.

## Data (own code, no libraries, no network)
- **JPL "Approximate Positions of the Planets"** (E. M. Standish), Table 2a — the elements valid 3000 BC – 3000 AD — with Table 2b's extra terms for Jupiter … Neptune (`M = L − ϖ + bT² + c cos fT + s sin fT`).
- **Kepler's equation** `E − e sin E = M`, solved by Newton's method; the heliocentric position in the orbit's plane, rotated into the J2000 ecliptic; the map uses x and y.
- **Halley's comet**: fixed elements (e 0.967, i 162.3°, Ω 58.4°, ω 111.3°), the period fitted to the perihelia of 9 Feb 1986 and 28 Jul 2061 (≈ 0.59 … 35 AU).
- **The asteroid belt**: ~1500 particles from a seeded RNG, each its own Kepler orbit — a 2.1 … 3.3 AU, e < 0.2, flat; the inner ones are faster.
- **Time** runs 1800 … 2200; the shuttle slows down softly at either end.
- A check in the console: Mars at opposition on 16 Jan 2025 and 19 Feb 2027, Halley at perihelion on 9 Feb 1986.
- The Sun, 8 planets, the belt, Halley. No moons, no Pluto. No permissions, nothing saved, no assets.

## `src/config.ts` (demo only: `EXPO_PUBLIC_DEMO=1`)
- `DEMO_DATE` — the start date (default: 20 Jan 2027, a month before Mars' opposition). `EXPO_PUBLIC_DEMO_DATE` overrides it.
- `AUTOPLAY_SPEED` — days per second that pass on their own while the shuttle rests (frames for Shorts without hands). `EXPO_PUBLIC_AUTOPLAY_SPEED`.
- `START_ZOOM` — the starting view for a particular Short: the radius in AU that fits the screen's shorter side. `EXPO_PUBLIC_START_ZOOM`.

## Map
- **Skia 2D**, one `Canvas`. Above it, React Native views for the text.
- **Camera**: a centre (AU) and a zoom (px per AU) in Reanimated shared values → one Skia matrix for the world group, all on the UI thread.
- **Pinch** zooms around the focal point (the point between the fingers stays put); **pan** moves the map. Zoom range ~80× (Mercury's orbit ↔ the whole system) plus room to come close to a planet.
- The first frame: the orbits up to Mars (on an iPad up to Jupiter); pinch out for the rest.
- **Planet names** in small Sora next to each planet; a name fades out when its orbit sticks to the one inside it on screen.
- **Scale bar** in a corner (`── 1 AU`, `── 10 AU`): picks a round length by itself.
- On top: the **date** in big type, under it the time's **speed** (`× 1 month/s`) while the shuttle is held.

## Time — the shuttle
- At the bottom, like a jog wheel: pull right — forward, left — back; the further, the faster, exponentially (~1 day/s … ~10 years/s).
- Let go — it springs back to the centre and time stops.
- `expo-haptics`: a tick on every new month (when slow) or year (when fast).
- A **Today** pill (as in Luna) brings the date back to today.

## Tap a planet
- A hit test → the camera flies to the planet, centres and zooms in; while time runs it **follows** it.
- Above the shuttle, a translucent, **non-modal** card (the shuttle keeps working):
  ```
  Mars · rocky planet
  1.52 AU from Sun · 2.31 AU from Earth
  ◔ year 63%   ·   687 days
  light from Sun: 12m 40s
  ```
  The distances are live. A tap on empty space closes the card; the camera stays where it is.
- While the card is open, a glowing **dashed line Earth → planet** with the distance on it.

## Look
```
Phone (portrait)       iPad (landscape)
┌──────────┐          ┌───────────────────────────┐
│ 20 Jan 2027         │ 20 Jan 2027      ┌──────┐ │
│   · ○ ·  │          │      · ○ ·       │ Mars │ │
│  ·  ☉  · │          │     ·  ☉  ·      │ card │ │
│   · ○ ·  │          │      · ○ ·       └──────┘ │
│ ┌ card ┐ │          │ ── 1 AU                   │
│ ◁──●──▷  │          │ ◁───────●───────▷  Today  │
└──────────┘          └───────────────────────────┘
```
- The channel's navy, fine star dust.
- Orbits: thin lines in the planet's colour at low opacity.
- Planets: balls with a radial gradient, **lit from the Sun's side**; Saturn with a ring (an ellipse). Sizes are exaggerated: a minimum dot plus a glow.
- The Sun: a soft halo through Skia's `Blur`.
- Neon teal `#2EF2DC` only for the UI: the shuttle, Today, the chosen planet.
- **Sora** (`@expo-google-fonts/sora`) — not Horizon's Outfit, Luna's Space Grotesk or Ambience's Nunito.
- `userInterfaceStyle: dark`, light status bar.

## Planets
| id | Name | Kind | Colour |
|----|------|------|--------|
| `mercury` | Mercury | rocky planet | grey `#B8B2A7` |
| `venus` | Venus | rocky planet | cream `#EBCB8B` |
| `earth` | Earth | rocky planet | blue `#4FA3FF` |
| `mars` | Mars | rocky planet | red `#E8603C` |
| `jupiter` | Jupiter | gas giant | tan `#D9A877` |
| `saturn` | Saturn | gas giant | gold `#E9D18F` |
| `uranus` | Uranus | ice giant | cyan `#8FE6EA` |
| `neptune` | Neptune | ice giant | deep blue `#5B7CFF` |

## Layout
- One adaptive layout (`width > height`).
- Phone: the card at the bottom above the shuttle.
- iPad (landscape): the card is a narrow panel on the right, the shuttle wider, the canvas the rest; the starting zoom fits the screen.

## Chapters (build order)
1. **Start** — the starter project reset, the navy theme, Sora, `config.ts`.
2. **Kepler** — the JPL elements, Kepler's equation (Newton), positions; the check on Mars' opposition.
3. **Skia** — the Sun's halo, orbits, planets lit from the Sun, Saturn's ring, star dust.
4. **Camera** — pinch / pan with a focal point, the camera matrix, the scale bar, names that fade.
5. **Shuttle** — exponential speed, the spring, ticks, the date and speed, Today, the 1800 … 2200 limits.
6. **Belt & comet** — the asteroid belt (`Points`) and Halley's comet with its tail.
7. **Tap a planet** — the hit test, the camera's flight and follow, the live card, the dashed line Earth → planet.
8. **iPad & finale** — the landscape layout.

## testIDs (planned)
- `map` — the canvas (pinch, pan, tap)
- `shuttle` — the time slider
- `today` — the Today pill
- `card`, `card-close` — the planet card
