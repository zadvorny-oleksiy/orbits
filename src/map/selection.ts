import { useState } from 'react';
import {
  cancelAnimation,
  Easing,
  useAnimatedReaction,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { type Camera, fit, toScreen } from '@/map/camera';
import type { Positions } from '@/map/positions';
import { PLANETS } from '@/orbits/planets';

const FLIGHT = { duration: 1200, easing: Easing.inOut(Easing.cubic) };

/** A finger hits a planet within this many px of its ball. */
const REACH = 20;

/**
 * The chosen planet: a tap picks it, the camera flies to it and then
 * follows it while time runs. A pan lets go of it; the card stays.
 */
export function useSelection(camera: Camera, positions: Positions) {
  const [chosen, setChosen] = useState(-1);
  const selected = useSharedValue(-1);
  const following = useSharedValue(false);
  /** 0 → 1 over the flight; then the camera sits on the planet. */
  const flight = useSharedValue(1);
  const from = useSharedValue({ x: 0, y: 0, zoom: 1, to: 1 });

  const select = (index: number) => {
    'worklet';
    const { width, height } = camera;
    cancelAnimation(camera.x);
    cancelAnimation(camera.y);
    // Close enough to see ~2/3 of the orbit's radius around it.
    const a = PLANETS[index].elements.a[0];
    const zoom = camera.zoom.get();
    const to = Math.max(zoom, fit(a * 0.65, width, height));
    from.set({ x: camera.x.get(), y: camera.y.get(), zoom, to });
    selected.set(index);
    following.set(true);
    flight.set(0);
    flight.set(withTiming(1, FLIGHT));
    scheduleOnRN(setChosen, index);
  };

  const clear = () => {
    'worklet';
    selected.set(-1);
    following.set(false);
    scheduleOnRN(setChosen, -1);
  };

  /** The pan took the camera: stop following, keep the card. */
  const letGo = () => {
    'worklet';
    following.set(false);
    cancelAnimation(flight);
  };

  /** The nearest planet's index under a tap, or −1. */
  const hitTest = (x: number, y: number) => {
    'worklet';
    let best = -1;
    let bestDistance = Infinity;
    PLANETS.forEach((planet, index) => {
      // A planet faded into the Sun can't be tapped.
      if (planet.elements.a[0] * camera.zoom.get() < 14) return;
      const p = positions.get()[index];
      const s = toScreen(camera, p.x, p.y);
      const distance = Math.hypot(s.x - x, s.y - y);
      if (distance < planet.size + REACH && distance < bestDistance) {
        best = index;
        bestDistance = distance;
      }
    });
    return best;
  };

  const tap = (x: number, y: number) => {
    'worklet';
    const hit = hitTest(x, y);
    if (hit >= 0) select(hit);
    else clear();
  };

  // Every frame of the flight, and every new day after it.
  useAnimatedReaction(
    () => {
      const index = selected.get();
      if (index < 0 || !following.get()) return null;
      const p = positions.get()[index];
      return { x: p.x, y: p.y, t: flight.get() };
    },
    (now) => {
      if (!now) return;
      const start = from.get();
      const t = now.t;
      camera.x.set(start.x + (now.x - start.x) * t);
      camera.y.set(start.y + (now.y - start.y) * t);
      if (t < 1) {
        const log = Math.log(start.zoom);
        camera.zoom.set(Math.exp(log + (Math.log(start.to) - log) * t));
      }
    },
  );

  return { chosen, selected, tap, clear, letGo };
}

export type Selection = ReturnType<typeof useSelection>;
