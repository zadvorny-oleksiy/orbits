# Technical decisions

## Demo settings in `config.ts`
The plan names `src/config.ts` with `DEMO_DATE`, `AUTOPLAY_SPEED` and `START_ZOOM`, so the file keeps that name (other apps use `demo-data.ts`). The rule stays the same: each comes from an `EXPO_PUBLIC_*` variable and does nothing without `EXPO_PUBLIC_DEMO=1`, so a normal launch is always today, still, with the default view.

## Time is a number of days since J2000
The JPL elements count centuries from J2000.0, and everything that moves — the planets, the belt, the comet — is computed on the UI thread every frame. A plain `number` of days fits in a shared value and in a worklet; a `Date` would not. It turns into a calendar date only for the text on screen.

## Worklet functions are not hoisted
The worklets Babel plugin turns a `'worklet'` function into a constant, so a top-level line that calls one must come after it. `FIRST_DAY` above `toDay` crashed at import with "undefined is not a function".

## Dates in UTC
The elements, the opposition dates and Halley's perihelion are all in UTC, so the date on screen is too. Near midnight it can be a day off the phone's calendar; on a map of years that's invisible.
