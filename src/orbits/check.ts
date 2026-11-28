import { EARTH, PLANETS, planetAt } from '@/orbits/planets';
import { toDay, toMs } from '@/orbits/time';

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

/** Logs our dates next to the known ones (in development). */
export function runChecks() {
  const known = ['2025-01-16', '2027-02-19'];
  for (const date of known) {
    const expected = toDay(Date.parse(`${date}T00:00:00Z`));
    const found = opposition(expected);
    const ours = new Date(toMs(found)).toISOString().slice(0, 16);
    console.log(`Mars opposition ${date}: ours ${ours} UTC`);
  }
}
