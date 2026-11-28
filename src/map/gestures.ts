import {
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
} from 'react-native-gesture-handler';
import { cancelAnimation, withDecay } from 'react-native-reanimated';

import { type Camera, fit } from '@/map/camera';

/** From all of Neptune's orbit to a close look at one planet. */
const WIDEST = 34;
const CLOSEST = 0.06;

/**
 * Pinch zooms around the point between the fingers; pan (one finger or
 * two) moves the map and glides on when you let go.
 */
export function useCameraGestures(camera: Camera) {
  const { width, height } = camera;

  const pinch = usePinchGesture({
    onUpdate: (e) => {
      const zoom = camera.zoom.get();
      const next = Math.min(
        fit(CLOSEST, width, height),
        Math.max(fit(WIDEST, width, height), zoom * e.scaleChange),
      );
      // The AU point under the fingers stays under the fingers.
      const dx = e.focalX - width / 2;
      const dy = e.focalY - height / 2;
      camera.x.set(camera.x.get() + dx / zoom - dx / next);
      camera.y.set(camera.y.get() - dy / zoom + dy / next);
      camera.zoom.set(next);
    },
  });

  const pan = usePanGesture({
    maxPointers: 2,
    onActivate: () => {
      cancelAnimation(camera.x);
      cancelAnimation(camera.y);
    },
    onUpdate: (e) => {
      const zoom = camera.zoom.get();
      camera.x.set(camera.x.get() - e.changeX / zoom);
      camera.y.set(camera.y.get() + e.changeY / zoom);
    },
    onDeactivate: (e) => {
      const zoom = camera.zoom.get();
      camera.x.set(withDecay({ velocity: -e.velocityX / zoom }));
      camera.y.set(withDecay({ velocity: e.velocityY / zoom }));
    },
  });

  return useSimultaneousGestures(pinch, pan);
}
