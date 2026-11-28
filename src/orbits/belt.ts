import { seeded } from '@/orbits/random';

/** The Sun's mean motion at 1 AU, degrees per day (Gaussian k). */
const N_AT_1_AU = 0.9856076686;

export type Asteroid = {
  a: number;
  e: number;
  /** Longitude of perihelion and mean anomaly at J2000, degrees. */
  peri: number;
  M0: number;
  /** Mean motion, degrees per day: n = n₁ / a^1.5. */
  n: number;
};

/**
 * The main belt as `count` made-up asteroids, the same every launch:
 * a 2.1 … 3.3 AU, e under 0.2, flat in the ecliptic.
 */
export function makeBelt(count: number): Asteroid[] {
  const random = seeded(2026);
  return Array.from({ length: count }, () => {
    const a = 2.1 + random() * 1.2;
    return {
      a,
      e: random() * random() * 0.2,
      peri: random() * 360,
      M0: random() * 360,
      n: N_AT_1_AU / a ** 1.5,
    };
  });
}
