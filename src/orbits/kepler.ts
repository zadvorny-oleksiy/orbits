/** A point in AU: x towards the vernal equinox, z out of the ecliptic. */
export type Vec3 = { x: number; y: number; z: number };

const RAD = Math.PI / 180;

/** Solves Kepler's equation E − e·sin E = M by Newton's method. */
export function solveKepler(M: number, e: number) {
  'worklet';
  let E = e < 0.8 ? M : Math.PI * Math.sign(M);
  for (let i = 0; i < 30; i++) {
    const step = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    E -= step;
    if (Math.abs(step) < 1e-12) break;
  }
  return E;
}

/** Wraps an angle in degrees into −180 … 180. */
export function wrap(degrees: number) {
  'worklet';
  return degrees - 360 * Math.round(degrees / 360);
}

/**
 * The position on an orbit, given in degrees: the inclination I, the
 * node Ω, the argument of perihelion ω and the mean anomaly M.
 */
export function place(
  a: number,
  e: number,
  I: number,
  node: number,
  w: number,
  M: number,
): Vec3 {
  'worklet';
  const E = solveKepler(wrap(M) * RAD, e);
  // In the orbit's own plane, perihelion along x.
  const px = a * (Math.cos(E) - e);
  const py = a * Math.sqrt(1 - e * e) * Math.sin(E);
  // Turn by ω, tilt by I, turn by Ω.
  const cw = Math.cos(w * RAD);
  const sw = Math.sin(w * RAD);
  const cn = Math.cos(node * RAD);
  const sn = Math.sin(node * RAD);
  const ci = Math.cos(I * RAD);
  const si = Math.sin(I * RAD);
  return {
    x: (cw * cn - sw * sn * ci) * px + (-sw * cn - cw * sn * ci) * py,
    y: (cw * sn + sw * cn * ci) * px + (-sw * sn + cw * cn * ci) * py,
    z: sw * si * px + cw * si * py,
  };
}
