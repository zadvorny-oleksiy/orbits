import {
  Circle,
  Group,
  LinearGradient,
  Path,
  RadialGradient,
  Skia,
  vec,
} from '@shopify/react-native-skia';
import { useMemo } from 'react';
import {
  type SharedValue,
  useDerivedValue,
} from 'react-native-reanimated';

import { type Camera, toScreen } from '@/map/camera';
import { halleyAt, halleyOrbit } from '@/orbits/halley';

/** Tail length in AU at a distance r from the Sun: grows near it. */
function tailLength(r: number) {
  'worklet';
  if (r > 5) return 0;
  const fade = Math.min(1, (5 - r) / 2);
  return Math.min(1.1, 0.45 / r ** 1.5) * fade;
}

/** A tail from the head away from the Sun, `width` px at its root. */
function tail(
  head: { x: number; y: number },
  dx: number,
  dy: number,
  length: number,
  width: number,
) {
  'worklet';
  const tip = { x: head.x + dx * length, y: head.y + dy * length };
  // Perpendicular to the tail.
  const px = -dy * width;
  const py = dx * width;
  const builder = Skia.PathBuilder.Make()
    .moveTo(head.x + px, head.y + py)
    .lineTo(tip.x + px * 2.5, tip.y + py * 2.5)
    .lineTo(tip.x - px * 2.5, tip.y - py * 2.5)
    .lineTo(head.x - px, head.y - py)
    .close();
  return { path: builder.detach(), tip: vec(tip.x, tip.y) };
}

type OrbitProps = {
  zoom: SharedValue<number>;
};

/** Halley's orbit, faint, in AU inside the camera's matrix. */
export function CometOrbit({ zoom }: OrbitProps) {
  const path = useMemo(() => {
    const builder = Skia.PathBuilder.Make();
    halleyOrbit(400).forEach((p, i) =>
      i === 0 ? builder.moveTo(p.x, p.y) : builder.lineTo(p.x, p.y),
    );
    return builder.close().detach();
  }, []);
  const width = useDerivedValue(() => 1 / zoom.value);
  return (
    <Path
      path={path}
      style="stroke"
      strokeWidth={width}
      color="rgba(190, 225, 255, 0.22)"
    />
  );
}

type Props = {
  day: SharedValue<number>;
  camera: Camera;
};

/** Halley's comet: a small bright head and a tail away from the Sun. */
export function Comet({ day, camera }: Props) {
  const at = useDerivedValue(() => halleyAt(day.value));

  const head = useDerivedValue(() => {
    const { x, y } = toScreen(camera, at.value.x, at.value.y);
    return vec(x, y);
  });

  const tails = useDerivedValue(() => {
    const p = at.value;
    const r = Math.hypot(p.x, p.y);
    // Away from the Sun, on screen (y is flipped).
    const dx = p.x / r;
    const dy = -p.y / r;
    const length = tailLength(r) * camera.zoom.value;
    return {
      dust: tail(head.value, dx, dy, length, 3.5),
      ion: tail(head.value, dx, dy, length * 1.35, 1),
    };
  });

  const dust = useDerivedValue(() => tails.value.dust.path);
  const dustTip = useDerivedValue(() => tails.value.dust.tip);
  const ion = useDerivedValue(() => tails.value.ion.path);
  const ionTip = useDerivedValue(() => tails.value.ion.tip);

  return (
    <Group>
      <Path path={dust}>
        <LinearGradient
          start={head}
          end={dustTip}
          colors={['rgba(255, 246, 220, 0.55)', 'rgba(255, 246, 220, 0)']}
        />
      </Path>
      <Path path={ion}>
        <LinearGradient
          start={head}
          end={ionTip}
          colors={['rgba(140, 200, 255, 0.6)', 'rgba(140, 200, 255, 0)']}
        />
      </Path>
      <Circle c={head} r={7}>
        <RadialGradient
          c={head}
          r={7}
          colors={['rgba(220, 240, 255, 0.5)', 'rgba(220, 240, 255, 0)']}
        />
      </Circle>
      <Circle c={head} r={2.2} color="#F2F8FF" />
    </Group>
  );
}
