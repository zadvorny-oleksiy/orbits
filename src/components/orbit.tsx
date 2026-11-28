import { Path, Skia } from '@shopify/react-native-skia';
import { useMemo } from 'react';
import {
  type SharedValue,
  useDerivedValue,
} from 'react-native-reanimated';

import { alpha } from '@/map/colors';
import { type Planet, period, planetAt } from '@/orbits/planets';

const STEPS = 240;

type Props = {
  planet: Planet;
  /** The day the orbit is traced from; it drifts too slowly to redo. */
  day: number;
  zoom: SharedValue<number>;
};

/**
 * The planet's path in AU, traced once by moving it through one full
 * period. Drawn inside the camera's matrix, so zoom costs nothing.
 */
export function Orbit({ planet, day, zoom }: Props) {
  const path = useMemo(() => {
    const builder = Skia.PathBuilder.Make();
    const days = period(planet.elements);
    for (let i = 0; i <= STEPS; i++) {
      const p = planetAt(planet.elements, day + (days * i) / STEPS);
      if (i === 0) builder.moveTo(p.x, p.y);
      else builder.lineTo(p.x, p.y);
    }
    return builder.close().detach();
  }, [planet, day]);

  // One pixel wide at any zoom: the matrix scales the stroke too.
  const width = useDerivedValue(() => 1 / zoom.value);

  return (
    <Path
      path={path}
      style="stroke"
      strokeWidth={width}
      color={alpha(planet.color, 0.32)}
    />
  );
}
