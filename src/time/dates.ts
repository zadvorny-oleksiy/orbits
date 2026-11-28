import { DEMO_DATE } from '@/config';

/**
 * Time in the app is a `day`: days since J2000.0 (1 Jan 2000, 12:00
 * TT), the epoch of the JPL elements. A plain number, so it can live
 * in a shared value and run on the UI thread.
 */
const MS_PER_DAY = 86_400_000;
const J2000_MS = Date.UTC(2000, 0, 1, 12);

export function toDay(ms: number) {
  'worklet';
  return (ms - J2000_MS) / MS_PER_DAY;
}

export function toMs(day: number) {
  'worklet';
  return J2000_MS + day * MS_PER_DAY;
}

// After the functions: worklets are not hoisted. At noon, like J2000,
// so a whole `day` is still the same calendar date.
export const FIRST_DAY = toDay(Date.UTC(1800, 0, 1, 12));
export const LAST_DAY = toDay(Date.UTC(2200, 11, 31, 12));

/**
 * The whole `day` whose calendar date `day` falls on: days count from
 * noon, so a date runs from x − 0.5 to x + 0.5.
 */
export function wholeDay(day: number) {
  'worklet';
  return Math.floor(day + 0.5);
}

/** Today, or the demo's start date. */
export function today() {
  return toDay(DEMO_DATE ?? Date.now());
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** "20 January 2027" (UTC, like the elements). */
export function formatDate(day: number) {
  const date = new Date(toMs(day));
  const month = MONTHS[date.getUTCMonth()];
  return `${date.getUTCDate()} ${month} ${date.getUTCFullYear()}`;
}
