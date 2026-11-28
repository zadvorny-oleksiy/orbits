# History

The order in which features were built. Use it as the chapter order for the long video.

1. **Start** — the starter project reset; `Colors` (the channel's navy, text, glass panels, neon teal `accent`) and `Fonts` (Sora 300 / 400 / 600) in `theme.ts`, the fonts loaded in the root layout behind the splash screen, a `GestureHandlerRootView` and a light status bar. `config.ts`: `isDemo` and the three demo settings from the plan — `DEMO_DATE`, `AUTOPLAY_SPEED` (days per second) and `START_ZOOM` (AU across the shorter half of the screen) — each read from an `EXPO_PUBLIC_*` variable and `null` / 0 outside a demo. `orbits/time.ts`: time is a `day` — days since J2000.0, the JPL elements' epoch — with `toDay` / `toMs` (worklets), `FIRST_DAY` / `LAST_DAY` (1800 … 2200), `today()` and `formatDate` ("20 January 2027", UTC). `Header` shows the date. Skia, `expo-haptics`, Sora and ESLint added for later chapters.
