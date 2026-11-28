# Features

What the app does now. `HISTORY.md` has the order it was built in.

- The channel's navy screen with today's date at the top in big, light Sora. In a demo (`EXPO_PUBLIC_DEMO=1`) the date is `DEMO_DATE` — 20 January 2027 unless `EXPO_PUBLIC_DEMO_DATE` says otherwise.
- Every planet's real position on any day, from JPL's elements and Kepler's equation in our own code. In development the console checks it against two oppositions of Mars: 16 Jan 2025 (ours 01:57 UTC, real 02:32) and 19 Feb 2027 (ours 15:10 UTC).
- A Skia map of the Solar System from above, on the date shown: the Sun's soft halo, each planet's orbit as a thin line in its colour, and the planets where they really are — balls lit from the Sun's side with a faint glow, Saturn with a ring. Fine star dust behind. The first view fits Mars' orbit (Jupiter's on an iPad).
- Pinch to zoom around the point between your fingers, from all of Neptune's orbit to a close look at one planet; drag with one or two fingers to move the map — it glides on when you let go.
- Each planet's name in small Sora next to it; a name fades out when its orbit gets too close to the one inside it, and an inner planet fades into the Sun's glow when you zoom far out.
- A scale bar in the bottom-left corner (`── 1 AU`, `── 10 AU`) that picks a round length by itself.
- Time runs with a shuttle at the bottom: pull the teal knob right for the future, left for the past; the further, the faster — from a day to ten years a second. Let go and it springs back to the middle and time stops. While you pull, the date counts and the speed shows under it (`× 1 month/s`, `× −3 years/s`); the phone ticks on each new month, or each new year when fast.
- Time runs from 1800 to 2200 and slows down softly as it nears either end.
- A **Today** pill appears once the date has moved and flies it back to today.
- In a demo, `AUTOPLAY_SPEED` lets time run on its own while the shuttle rests.
- The asteroid belt between Mars and Jupiter: 1500 dots, each on its own orbit, the inner ones overtaking the outer ones as time runs.
- Halley's comet on its long, faint orbit (0.59 … 35 AU, the other way round from the planets). Near the Sun it grows a tail — a wide pale dust tail and a thin blue one — always pointing away from the Sun, longer the closer it gets. The console checks its perihelia: 9 Feb 1986 and 28 Jul 2061, 0.587 AU from the Sun.
- Tap a planet: the camera flies to it over 1.2 s, centres it and zooms in, then follows it while time runs. A teal ring marks it. A drag lets go of it; a tap on empty space closes its card and leaves the camera where it is.
- The planet's card sits above the shuttle and doesn't block it: name and kind, its distance from the Sun and from Earth, how far through its year it is (○ ◔ ◑ ◕ ●) and how long that year is, and how long sunlight takes to reach it — all live as time runs. ✕ closes it.
- While a planet other than Earth is chosen, a glowing teal dashed line runs from Earth to it with the distance on it.
- One adaptive layout. Wider than tall (an iPad in landscape, or a phone turned on its side), the card moves into a narrow panel on the right — "Tap a planet to follow it" while none is chosen, the distances one per line — and the map, the date and a wider shuttle take the rest. On an iPad the date is bigger and the first view fits Jupiter's orbit. It rebuilds itself live when the device turns.
