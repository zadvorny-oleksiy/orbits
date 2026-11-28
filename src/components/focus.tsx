import {
  Circle,
  DashPathEffect,
  Group,
  Path,
  Skia,
  vec,
} from '@shopify/react-native-skia';
import { useDerivedValue } from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';

import { Colors } from '@/constants/theme';
import { type Camera, toScreen } from '@/map/camera';
import type { Positions } from '@/map/positions';
import { EARTH, PLANETS } from '@/orbits/planets';

type Props = {
  selected: SharedValue<number>;
  positions: Positions;
  camera: Camera;
};

/**
 * The chosen planet: a teal ring round it and a glowing dashed line
 * from Earth to it (none when Earth itself is chosen).
 */
export function Focus({ selected, positions, camera }: Props) {
  const ends = useDerivedValue(() => {
    const index = Math.max(0, selected.get());
    const p = positions.get()[index];
    const e = positions.get()[EARTH];
    return {
      planet: toScreen(camera, p.x, p.y),
      earth: toScreen(camera, e.x, e.y),
      size: PLANETS[index].size,
    };
  });

  const center = useDerivedValue(() => {
    const { x, y } = ends.get().planet;
    return vec(x, y);
  });
  const radius = useDerivedValue(() => ends.get().size + 6);

  const line = useDerivedValue(() => {
    const { planet, earth } = ends.get();
    return Skia.PathBuilder.Make()
      .moveTo(earth.x, earth.y)
      .lineTo(planet.x, planet.y)
      .detach();
  });

  const shown = useDerivedValue(() => (selected.get() >= 0 ? 1 : 0));
  const lineShown = useDerivedValue(() =>
    selected.get() >= 0 && selected.get() !== EARTH ? 1 : 0,
  );

  return (
    <Group>
      <Group opacity={lineShown}>
        <Path
          path={line}
          style="stroke"
          strokeWidth={4}
          color={Colors.accent}
          opacity={0.18}
        >
          <DashPathEffect intervals={[6, 6]} />
        </Path>
        <Path
          path={line}
          style="stroke"
          strokeWidth={1.2}
          color={Colors.accent}
        >
          <DashPathEffect intervals={[6, 6]} />
        </Path>
      </Group>
      <Circle
        c={center}
        r={radius}
        style="stroke"
        strokeWidth={1.5}
        color={Colors.accent}
        opacity={shown}
      />
    </Group>
  );
}
