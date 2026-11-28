/** The shuttle's middle where time doesn't move yet (of a half). */
const DEAD = 0.06;
/** Days per second at the start of a pull and at its end. */
const SLOWEST = 1;
const FASTEST = 3652.5;

/**
 * Where the knob is (−1 … 1) → days per second. Exponential, so the
 * first half of a pull is days and months, the last half years.
 */
export function shuttleSpeed(pull: number) {
  'worklet';
  const amount = Math.abs(pull);
  if (amount < DEAD) return 0;
  const t = Math.min(1, (amount - DEAD) / (1 - DEAD));
  return Math.sign(pull) * SLOWEST * (FASTEST / SLOWEST) ** t;
}

/** Rounds the speed to a step its text can show: few re-renders. */
export function speedStep(daysPerSecond: number) {
  'worklet';
  const sign = Math.sign(daysPerSecond);
  const amount = Math.abs(daysPerSecond);
  if (amount < 45) return sign * Math.max(1, Math.round(amount));
  if (amount < 545) return sign * Math.round(amount / 30.44) * 30.44;
  return sign * Math.round(amount / 365.25) * 365.25;
}

function unit(count: number, name: string) {
  return `${count} ${name}${count === 1 ? '' : 's'}/s`;
}

/** "× 1 month/s", "× −3 years/s". */
export function formatSpeed(daysPerSecond: number) {
  const sign = daysPerSecond < 0 ? '−' : '';
  const amount = Math.abs(daysPerSecond);
  let text = unit(Math.round(amount), 'day');
  if (amount >= 45) text = unit(Math.round(amount / 30.44), 'month');
  if (amount >= 545) text = unit(Math.round(amount / 365.25), 'year');
  return `× ${sign}${text}`;
}
