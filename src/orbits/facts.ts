import { wrap } from '@/orbits/kepler';
import { EARTH, meanAnomaly, period, PLANETS } from '@/orbits/planets';
import type { Vec3 } from '@/orbits/kepler';

/** Light takes 499 s to cross 1 AU. */
const LIGHT_SECONDS_PER_AU = 499.005;

export type Facts = {
  /** AU from the Sun and from Earth (3D). */
  sun: number;
  earth: number;
  /** How far round its orbit since perihelion, 0 … 1. */
  year: number;
};

/** The card's live numbers, rounded so React hears only of changes. */
export function factsOf(index: number, day: number, at: Vec3[]): Facts {
  'worklet';
  const p = at[index];
  const e = at[EARTH];
  const M = wrap(meanAnomaly(PLANETS[index].elements, day));
  const round = (value: number) => Math.round(value * 100) / 100;
  return {
    sun: round(Math.hypot(p.x, p.y, p.z)),
    earth: round(Math.hypot(p.x - e.x, p.y - e.y, p.z - e.z)),
    year: Math.round(((M + 360) % 360) / 3.6) / 100,
  };
}

/** "687 days", or "11.9 years" for the slow ones. */
export function formatPeriod(index: number) {
  const days = period(PLANETS[index].elements);
  if (days < 1000) return `${Math.round(days)} days`;
  return `${(days / 365.25).toFixed(1)} years`;
}

/** "12m 40s", or "4h 10m" from far out. */
export function formatLight(au: number) {
  const seconds = Math.round(au * LIGHT_SECONDS_PER_AU);
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m ${seconds % 60}s`;
}

/** ○ ◔ ◑ ◕ ● — the year as a pie of quarters. */
export function yearGlyph(year: number) {
  return ['○', '◔', '◑', '◕', '●'][Math.round(year * 4)];
}
