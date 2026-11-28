import { orbitPoint, place } from '@/orbits/kepler';
import { toDay } from '@/time/dates';

/** 1P/Halley's orbit (J2000 ecliptic): long, tilted, retrograde. */
const e = 0.96714;
const I = 162.26;
const node = 58.42;
const w = 111.33;

/** Perihelia of 9 Feb 1986 and 28 Jul 2061 fix the period. */
export const PERIHELION = toDay(Date.UTC(1986, 1, 9, 11));
export const NEXT_PERIHELION = toDay(Date.UTC(2061, 6, 28, 12));
const PERIOD = NEXT_PERIHELION - PERIHELION;

/** Kepler's third law: a³ = P² (AU, years). ≈ 17.9 AU. */
const a = (PERIOD / 365.25) ** (2 / 3);

export const HALLEY = { a, e, period: PERIOD };

/** Halley's position (AU) on a day since J2000. */
export function halleyAt(day: number) {
  'worklet';
  const M = (360 * (day - PERIHELION)) / PERIOD;
  return place(a, e, I, node, w, M);
}

/**
 * The orbit for drawing, by eccentric anomaly: even steps of E crowd
 * the points round the Sun, where the orbit bends hardest.
 */
export function halleyOrbit(steps: number) {
  const points = [];
  for (let i = 0; i <= steps; i++) {
    const E = (2 * Math.PI * i) / steps;
    points.push(orbitPoint(a, e, I, node, w, E));
  }
  return points;
}
