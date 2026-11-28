import { halleyAt, NEXT_PERIHELION, PERIHELION } from '@/orbits/halley';
import { EARTH, PLANETS, planetAt } from '@/orbits/planets';
import { toDay, toMs } from '@/time/dates';

const MARS = 3;

/** Mars' heliocentric longitude minus Earth's, −180 … 180°. */
function gap(day: number) {
  const mars = planetAt(PLANETS[MARS].elements, day);
  const earth = planetAt(PLANETS[EARTH].elements, day);
  const angle = Math.atan2(mars.y, mars.x) - Math.atan2(earth.y, earth.x);
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}

/** At opposition the Sun, Earth and Mars line up: the gap is zero. */
function opposition(around: number) {
  let from = around - 60;
  let to = around + 60;
  for (let i = 0; i < 50; i++) {
    const middle = (from + to) / 2;
    // Earth is faster, so the gap falls through zero.
    if (gap(middle) > 0) from = middle;
    else to = middle;
  }
  return from;
}

/** The day Halley is nearest the Sun within ±200 days of `around`. */
function perihelion(around: number) {
  let best = around;
  for (let day = around - 200; day <= around + 200; day += 0.05) {
    const p = halleyAt(day);
    const q = halleyAt(best);
    if (Math.hypot(p.x, p.y, p.z) < Math.hypot(q.x, q.y, q.z)) best = day;
  }
  return best;
}

/** Logs our dates next to the known ones (in development). */
export function runChecks() {
  const known = ['2025-01-16', '2027-02-19'];
  for (const date of known) {
    const expected = toDay(Date.parse(`${date}T00:00:00Z`));
    const found = opposition(expected);
    const ours = new Date(toMs(found)).toISOString().slice(0, 16);
    console.log(`Mars opposition ${date}: ours ${ours} UTC`);
  }
  for (const known of [PERIHELION, NEXT_PERIHELION]) {
    const found = perihelion(known);
    const p = halleyAt(found);
    const date = new Date(toMs(found)).toISOString().slice(0, 10);
    const q = Math.hypot(p.x, p.y, p.z).toFixed(3);
    console.log(`Halley perihelion: ${date}, ${q} AU from the Sun`);
  }
}
