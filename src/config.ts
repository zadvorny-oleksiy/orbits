/** Demo settings: they apply only with EXPO_PUBLIC_DEMO=1. */
export const isDemo = process.env.EXPO_PUBLIC_DEMO === '1';

function demoNumber(value: string | undefined) {
  const number = Number(value);
  return isDemo && number > 0 ? number : null;
}

/** The start date: a month before Mars' opposition of 19 Feb 2027. */
export const DEMO_DATE = isDemo
  ? Date.parse(process.env.EXPO_PUBLIC_DEMO_DATE ?? '2027-01-20T12:00:00Z')
  : null;

/** Days per second that pass on their own while the shuttle rests. */
export const AUTOPLAY_SPEED =
  demoNumber(process.env.EXPO_PUBLIC_AUTOPLAY_SPEED) ?? 0;

/** The starting view: the radius in AU that fits the shorter side. */
export const START_ZOOM = demoNumber(process.env.EXPO_PUBLIC_START_ZOOM);
