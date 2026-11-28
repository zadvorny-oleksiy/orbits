import {
  Blur,
  Circle,
  Group,
  RadialGradient,
  vec,
} from '@shopify/react-native-skia';
import { useDerivedValue } from 'react-native-reanimated';

import { type Camera, toScreen } from '@/map/camera';

type Props = {
  camera: Camera;
};

/** A small hot core in a soft, blurred halo. Keeps its size on zoom. */
export function Sun({ camera }: Props) {
  const center = useDerivedValue(() => {
    const { x, y } = toScreen(camera, 0, 0);
    return vec(x, y);
  });

  return (
    <Group>
      <Circle c={center} r={60} color="#FFB347" opacity={0.16}>
        <Blur blur={28} />
      </Circle>
      <Circle c={center} r={24} color="#FFC864" opacity={0.55}>
        <Blur blur={12} />
      </Circle>
      <Circle c={center} r={8}>
        <RadialGradient
          c={center}
          r={8}
          colors={['#FFFFFF', '#FFF1C2', '#FFC864']}
        />
      </Circle>
    </Group>
  );
}
