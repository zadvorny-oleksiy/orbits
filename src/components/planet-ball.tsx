import {
  Circle,
  Group,
  Path,
  RadialGradient,
  Skia,
  vec,
} from '@shopify/react-native-skia';
import { useMemo } from 'react';
import { useDerivedValue } from 'react-native-reanimated';

import { type Camera, toScreen } from '@/map/camera';
import { alpha, mix } from '@/map/colors';
import type { Positions } from '@/map/positions';
import type { Planet } from '@/orbits/planets';

type Props = {
  planet: Planet;
  index: number;
  positions: Positions;
  camera: Camera;
};

/**
 * A ball of a fixed size in pixels, lit from the Sun's side: the
 * gradient's bright centre is pushed towards the Sun.
 */
export function PlanetBall({ planet, index, positions, camera }: Props) {
  const r = planet.size;
  const colors = useMemo(
    () => [
      mix(planet.color, '#FFFFFF', 0.55),
      planet.color,
      mix(planet.color, '#050A18', 0.85),
    ],
    [planet.color],
  );

  const center = useDerivedValue(() => {
    const p = positions.value[index];
    const { x, y } = toScreen(camera, p.x, p.y);
    return vec(x, y);
  });

  // The lit side: from the planet towards the Sun, on screen.
  const light = useDerivedValue(() => {
    const p = positions.value[index];
    const length = Math.hypot(p.x, p.y) || 1;
    const c = center.value;
    return vec(c.x - (p.x / length) * r * 0.5, c.y + (p.y / length) * r * 0.5);
  });

  // Saturn's ring: the whole ellipse behind the ball, the near half
  // (the lower one) again in front of it.
  const ringRect = useDerivedValue(() => {
    const c = center.value;
    return Skia.XYWHRect(c.x - r * 2.3, c.y - r * 0.8, r * 4.6, r * 1.6);
  });
  const ringBack = useDerivedValue(() =>
    Skia.PathBuilder.Make().addOval(ringRect.value).detach(),
  );
  const ringFront = useDerivedValue(() =>
    Skia.PathBuilder.Make()
      .arcToOval(ringRect.value, 0, 180, true)
      .detach(),
  );

  // Zoomed far out, an inner planet sinks into the Sun's glow.
  const orbit = planet.elements.a[0];
  const opacity = useDerivedValue(() =>
    Math.min(1, Math.max(0, (orbit * camera.zoom.value - 6) / 10)),
  );

  return (
    <Group opacity={opacity}>
      <Circle c={center} r={r * 3}>
        <RadialGradient
          c={center}
          r={r * 3}
          colors={[alpha(planet.color, 0.35), alpha(planet.color, 0)]}
        />
      </Circle>
      {planet.ring && (
        <Path
          path={ringBack}
          style="stroke"
          strokeWidth={1.5}
          color={alpha(planet.color, 0.45)}
        />
      )}
      <Circle c={center} r={r}>
        <RadialGradient c={light} r={r * 1.5} colors={colors} />
      </Circle>
      {planet.ring && (
        <Path
          path={ringFront}
          style="stroke"
          strokeWidth={1.5}
          color={alpha(planet.color, 0.85)}
        />
      )}
    </Group>
  );
}
