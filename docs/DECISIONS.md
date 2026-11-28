# Technical decisions

## Demo settings in `config.ts`
The plan names `src/config.ts` with `DEMO_DATE`, `AUTOPLAY_SPEED` and `START_ZOOM`, so the file keeps that name (other apps use `demo-data.ts`). The rule stays the same: each comes from an `EXPO_PUBLIC_*` variable and does nothing without `EXPO_PUBLIC_DEMO=1`, so a normal launch is always today, still, with the default view.

## Time is a number of days since J2000
The JPL elements count centuries from J2000.0, and everything that moves — the planets, the belt, the comet — is computed on the UI thread every frame. A plain `number` of days fits in a shared value and in a worklet; a `Date` would not. It turns into a calendar date only for the text on screen.

## Worklet functions are not hoisted
The worklets Babel plugin turns a `'worklet'` function into a constant, so a top-level line that calls one must come after it. `FIRST_DAY` above `toDay` crashed at import with "undefined is not a function".

## Dates in UTC
The elements, the opposition dates and Halley's perihelion are all in UTC, so the date on screen is too. Near midnight it can be a day off the phone's calendar; on a map of years that's invisible.

## JPL's long table, not the short one
JPL gives two tables: 1800–2050 (more exact) and 3000 BC – 3000 AD. The app runs 1800–2200, past the short table's end, so it uses the long one with its extra terms for the giant planets (the Jupiter–Saturn great inequality). The check shows Mars' oppositions within an hour — far below a pixel.

## Newton's method from M
For a planet's small e, starting at `E = M` converges in 3–4 steps. Halley's e = 0.967 can overshoot from there near perihelion, so for e ≥ 0.8 the start is π (the standard safe start); the loop stops on a step under 1e-12 or after 30 tries.

## Elements as `[value, rate]` pairs
Six pairs per planet are the table itself, copied line by line: easy to check against JPL's page in the video, and `at(element)` turns each into its value at T with one expression.

## Opposition by bisection
An opposition is the moment Mars and Earth have the same heliocentric longitude. Within ±60 days of the known date Earth overtakes Mars exactly once, so the gap falls through zero once and halving the window 50 times finds it — no derivatives and no step size to tune.

## Orbits through the matrix, planets in pixels
Two kinds of things are on the map. Orbits are geometry in AU: traced once and drawn inside a `Group` with the camera's matrix, so a zoom or a pan changes one matrix and nothing is rebuilt; their stroke is 1 / zoom so it stays a pixel. The Sun and the planets are markers with a size in pixels: drawn outside the group at `toScreen` of their position, so they don't swell on zoom and their blur and gradients are in pixels too.

## An orbit is traced once
Tracing an orbit by stepping the planet through one period uses the same `planetAt` as the planet itself, so the ball sits exactly on its line. The elements drift by arcseconds a century, so the path is traced for the start day and not again when time runs.

## The light comes from the gradient's centre
A ball lit from one side is one radial gradient (light tint → colour → nearly navy) whose centre is moved half a radius towards the Sun. No shading maths, no second shape — and it turns as the planet goes round.

## Saturn's ring in two halves
A ring drawn over the ball crosses its face; under it, the ball hides the near side. The ring is drawn twice: the whole ellipse faint before the ball, then only its lower (near) half bright after it.

## Zoom around the focal point, in two lines
The camera is a centre and a zoom, so keeping the point under the fingers still is algebra: that AU point is `centre + d / zoom` before and must be `centre' + d / next` after, so the centre moves by `d / zoom − d / next`. No matrix inversion, and the same two numbers drive both the matrix and `toScreen`.

## Pinch and pan together
`useSimultaneousGestures(pinch, pan)` with a two-finger pan: while pinching, the fingers' midpoint also moves the map, which is how Maps feels. A one-finger drag is just the pan.

## The scale bar re-renders only on a new length
Its width follows the zoom every frame as an animated style; the label is React text, and `useAnimatedReaction` hands it a new value only when the round length changes — a few times per pinch, not sixty times a second.

## Names fade by orbit gap, not by overlap
Checking which labels overlap would need their measured widths. The gap between neighbouring orbits on screen says the same thing — when orbits stick together, so do the names on them — and it's one multiplication per label per frame.
