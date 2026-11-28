import { Group, Path, Skia } from '@shopify/react-native-skia';
import { useMemo } from 'react';

import { seeded } from '@/orbits/random';

/** Stars per million square points: ~110 on a phone, more on iPad. */
const DENSITY = 300;

type Props = {
  width: number;
  height: number;
};

/** A fine dust of stars behind everything, the same every time. */
export function Stars({ width, height }: Props) {
  const layers = useMemo(() => {
    const random = seeded(7);
    const count = Math.round((width * height * DENSITY) / 1e6);
    // Three brightnesses, each one path of tiny circles.
    const builders = [0, 1, 2].map(() => Skia.PathBuilder.Make());
    for (let i = 0; i < count; i++) {
      const layer = Math.floor(random() ** 2 * 3);
      const radius = 0.4 + random() ** 3 * 0.8;
      builders[layer].addCircle(random() * width, random() * height, radius);
    }
    return builders.map((builder) => builder.detach());
  }, [width, height]);

  return (
    <Group color="white">
      <Path path={layers[0]} opacity={0.2} />
      <Path path={layers[1]} opacity={0.38} />
      <Path path={layers[2]} opacity={0.6} />
    </Group>
  );
}
