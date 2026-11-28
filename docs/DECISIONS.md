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

## One clock moves the day
Only the frame callback adds to `day`; the shuttle just sets `speed`. Time runs at the same rate on a 60 Hz and a 120 Hz screen (it uses the frame's real duration), and autoplay for the demo is one `||` in the same place. Today's flight is the one exception, and the `travelling` flag keeps the two apart.

## An exponential shuttle
Time on this map spans 400 years, but a planet's motion is interesting at days a second. `1 × 3652.5^t` gives each part of the pull its own scale: the first third is days, the middle months, the end years. A linear pull would put everything useful into the first few pixels.

## Soft ends by braking, not clamping
A hard clamp at 1800 would stop the planets dead mid-swing. Scaling the speed by the room left (over half a second of travel) makes time ease into the limit at any speed, like a car braking for a wall it can see.

## The shuttle measures itself into a shared value
The knob's room came from `onLayout` into React state at first, and the gesture's worklet kept an old value: a full pull read as 94 % (6 years/s instead of 10). The room now lives in a shared value the worklet reads at the moment of the pull.

## No padding on the shuttle's track
The knob is absolute with `left: '50%'`; on a track with horizontal padding Yoga measured that half inside the padding, and the knob sat 18 pt left of the middle. The padding moved to the hint labels' margins.

## Haptics from the day React already hears about
React gets each new whole day for the date text anyway, so the month and year ticks are worked out there from a plain `Date`. Nothing extra runs on the UI thread, and at ten years a second the year still ticks ten times a second, while month ticks stop above 400 days a second where they would blur into a buzz.

## The belt moves with the day, not the camera
The 1500 asteroids are placed in AU and drawn inside the camera's matrix, like the orbits. Their derived value depends only on `day`: panning or pinching a still map recomputes nothing, and running time costs 1500 Kepler solves a frame — a few Newton steps each for e < 0.2.

## Two `Points` calls for two brightnesses
`Points` draws every dot with one paint. Splitting the array in half gives the belt depth with two calls instead of 1500 circles.

## Halley's orbit by eccentric anomaly
With e = 0.967 the comet spends decades far out and weeks near the Sun. Tracing the orbit by even steps of time (or of M) would leave the hairpin round the Sun as a few straight segments; even steps of E put the points where the curve bends.

## Halley's period from two perihelia
Real comets drift — planets tug Halley by months each orbit. Fitting the period to 1986 and 2061 makes both of the comet's famous dates in the app's range land exactly; 1835 and 1910 come out a few months off, which a map of 400 years doesn't show.

## A tail by formula, in pixels
A tail is a picture, not a simulation: it points from the Sun through the head, its length in AU grows as `r^−1.5` and fades out beyond 3 … 5 AU, and the zoom turns that into pixels. Its width stays in pixels, so a zoomed-out comet doesn't become a fat wedge.

## Dates round to the nearest noon
A `day` is a whole number at noon. `Math.floor` gave the date of the noon before — a midnight demo date showed the day before, and so would "today" every morning (UTC). `floor(day + 0.5)` picks the calendar date the moment falls on.

## The flight and the follow are one reaction
Flying to a planet that moves is a chase: interpolating to where it was when tapped would land beside it. The reaction reads the planet's position now and `flight`'s t, and sets the centre to `start + (planet − start) × t`. When t reaches 1 that formula is simply "on the planet", so following needs no second mechanism — it's the same reaction, fired by new days instead of by the flight.

## Zoom flies in log space
From ×5 to ×500, a linear zoom would spend almost all of the flight far out and rush in at the end. Interpolating the logarithm makes each moment of the flight zoom by the same factor.

## The tap competes with pan and pinch
Tap against the simultaneous pair in `useCompetingGestures`: a finger that moves becomes a pan and the tap fails; a finger that lifts in place is a tap. Selecting and deselecting both live in the tap, so there's no separate "background" target.

## Hit-test in pixels, on the UI thread
Planets are tiny markers whose screen size has nothing to do with their AU size, so the hit test works where they're drawn: `toScreen` of each position, the nearest within the ball plus 20 px. It runs in the tap's worklet, next to the positions, with nothing passed to React but the result.

## The card hears of rounded numbers
Distances and the year's fraction change every frame while time runs. Rounded to what the card shows (0.01 AU, 1 %), they change a few times a second, and only then does React render the card.

## A non-modal card
The card is a plain view in the bottom column, not a sheet: the shuttle and the map keep working, which is the point — choose Mars, then run time and watch the distance breathe.

## A panel that's always there in landscape
If the panel came and went with the card, the map would change width on every tap and the camera — centred on the map — would jump sideways. A fixed panel with a hint keeps the map still; on a phone in portrait the card floats over the map instead, where its height doesn't move anything.

## The camera is sized to the map, not the window
`toScreen` and the matrix centre the view on the camera's `width / 2`. Giving it the map column's width (window − panel) keeps the Sun, and a followed planet, in the middle of what you can see rather than under the panel's edge.

## Distances stack in the panel
"5.34 AU from Sun · 4.43 AU from Earth" wrapped mid-phrase in a 320 pt panel. A `stacked` card puts one distance per line, which reads as a list there; the phone keeps the plan's one-line form.
