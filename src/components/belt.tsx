import { Points, vec } from '@shopify/react-native-skia';
import { useMemo } from 'react';
import {
  type SharedValue,
  useDerivedValue,
} from 'react-native-reanimated';

import { place } from '@/orbits/kepler';
import { makeBelt } from '@/orbits/belt';

const COUNT = 1500;

type Props = {
  day: SharedValue<number>;
  zoom: SharedValue<number>;
};

/**
 * The asteroid belt: 1500 Kepler orbits in AU, inside the camera's
 * matrix, drawn as two `Points` calls of 750 dots (two brightnesses).
 */
export function Belt({ day, zoom }: Props) {
  const asteroids = useMemo(() => makeBelt(COUNT), []);

  const points = useDerivedValue(() =>
    asteroids.map((rock) => {
      const M = rock.M0 + rock.n * day.value;
      const p = place(rock.a, rock.e, 0, 0, rock.peri, M);
      return vec(p.x, p.y);
    }),
  );
  const dim = useDerivedValue(() => points.value.slice(0, COUNT / 2));
  const bright = useDerivedValue(() => points.value.slice(COUNT / 2));

  // 1.4 px dots at any zoom, like the orbits' 1 px lines.
  const size = useDerivedValue(() => 1.4 / zoom.value);

  return (
    <>
      <Points
        points={dim}
        mode="points"
        color="#9C9488"
        opacity={0.45}
        strokeWidth={size}
        strokeCap="round"
      />
      <Points
        points={bright}
        mode="points"
        color="#C9BFAE"
        opacity={0.75}
        strokeWidth={size}
        strokeCap="round"
      />
    </>
  );
}
