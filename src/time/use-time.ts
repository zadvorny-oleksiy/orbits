import { useState } from 'react';
import {
  Easing,
  cancelAnimation,
  useFrameCallback,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { AUTOPLAY_SPEED } from '@/config';
import { FIRST_DAY, LAST_DAY, today } from '@/time/dates';

/** Within this many seconds of travel from an end, time slows down. */
const BRAKE = 0.5;

/**
 * The map's time: `day` (days since J2000) and `speed` (days per
 * second, set by the shuttle). A frame callback moves the day on.
 */
export function useTime() {
  const [startDay] = useState(today);
  const day = useSharedValue(startDay);
  const speed = useSharedValue(0);
  /** True while Today flies the date back: the clock keeps out. */
  const travelling = useSharedValue(false);

  useFrameCallback(({ timeSincePreviousFrame }) => {
    const seconds = (timeSincePreviousFrame ?? 0) / 1000;
    const velocity = speed.get() || AUTOPLAY_SPEED;
    if (travelling.get() || velocity === 0) return;
    const now = day.get();
    // Soft ends: the closer to 1800 or 2200, the slower.
    const room = velocity > 0 ? LAST_DAY - now : now - FIRST_DAY;
    const brake = Math.min(1, room / (Math.abs(velocity) * BRAKE));
    const next = now + velocity * Math.max(0, brake) * seconds;
    day.set(Math.min(LAST_DAY, Math.max(FIRST_DAY, next)));
  });

  /** Stops a Today flight (the shuttle took over). */
  const stop = () => {
    'worklet';
    cancelAnimation(day);
    travelling.set(false);
  };

  /** Flies the date back to today. */
  const goToday = () => {
    travelling.set(true);
    day.set(
      withTiming(
        today(),
        { duration: 1400, easing: Easing.inOut(Easing.cubic) },
        () => travelling.set(false),
      ),
    );
  };

  return { startDay, day, speed, stop, goToday };
}

export type Time = ReturnType<typeof useTime>;
