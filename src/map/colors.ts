/** Mixes two #RRGGBB colours: t = 0 is `from`, t = 1 is `to`. */
export function mix(from: string, to: string, t: number) {
  const channel = (hex: string, i: number) =>
    parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  const parts = [0, 1, 2].map((i) => {
    const value = channel(from, i) * (1 - t) + channel(to, i) * t;
    return Math.round(value).toString(16).padStart(2, '0');
  });
  return `#${parts.join('')}`;
}

/** A #RRGGBB colour with an alpha, 0 … 1. */
export function alpha(color: string, opacity: number) {
  const hex = Math.round(opacity * 255).toString(16).padStart(2, '0');
  return `${color}${hex}`;
}
