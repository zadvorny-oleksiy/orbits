# Features

What the app does now. `HISTORY.md` has the order it was built in.

- The channel's navy screen with today's date at the top in big, light Sora. In a demo (`EXPO_PUBLIC_DEMO=1`) the date is `DEMO_DATE` — 20 January 2027 unless `EXPO_PUBLIC_DEMO_DATE` says otherwise.
- Every planet's real position on any day, from JPL's elements and Kepler's equation in our own code. In development the console checks it against two oppositions of Mars: 16 Jan 2025 (ours 01:57 UTC, real 02:32) and 19 Feb 2027 (ours 15:10 UTC).
- A Skia map of the Solar System from above, on the date shown: the Sun's soft halo, each planet's orbit as a thin line in its colour, and the planets where they really are — balls lit from the Sun's side with a faint glow, Saturn with a ring. Fine star dust behind. The first view fits Mars' orbit (Jupiter's on an iPad).
