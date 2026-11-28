import { Skia } from '@shopify/react-native-skia';
import {
  type SharedValue,
  useDerivedValue,
  useSharedValue,
} from 'react-native-reanimated';

import { START_ZOOM } from '@/config';

/**
 * What the map looks at: `x`, `y` — the point (AU) in the middle of the
 * canvas; `zoom` — pixels per AU. All on the UI thread.
 */
export type Camera = {
  x: SharedValue<number>;
  y: SharedValue<number>;
  zoom: SharedValue<number>;
  width: number;
  height: number;
};

/** The first view: up to Mars on a phone, up to Jupiter on an iPad. */
function startRadius(width: number, height: number) {
  if (START_ZOOM) return START_ZOOM;
  return Math.min(width, height) >= 700 ? 5.6 : 1.75;
}

/** Pixels per AU that fit `radius` into the shorter half. */
export function fit(radius: number, width: number, height: number) {
  'worklet';
  return (Math.min(width, height) / 2 - 12) / radius;
}

export function useCamera(width: number, height: number): Camera {
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const zoom = useSharedValue(
    fit(startRadius(width, height), width, height),
  );
  return { x, y, zoom, width, height };
}

/** A point in AU → a point on the canvas (y goes up on the map). */
export function toScreen(camera: Camera, x: number, y: number) {
  'worklet';
  const { zoom, width, height } = camera;
  return {
    x: width / 2 + (x - camera.x.value) * zoom.value,
    y: height / 2 - (y - camera.y.value) * zoom.value,
  };
}

/** The same mapping as one Skia matrix, for anything drawn in AU. */
export function useCameraMatrix(camera: Camera) {
  return useDerivedValue(() => {
    const { zoom, width, height } = camera;
    const s = zoom.value;
    const tx = width / 2 - camera.x.value * s;
    const ty = height / 2 + camera.y.value * s;
    return Skia.Matrix([s, 0, tx, 0, -s, ty, 0, 0, 1]);
  });
}
