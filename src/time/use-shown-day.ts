import * as Haptics from 'expo-haptics';
import { useRef, useState } from 'react';
import {
  type SharedValue,
  useAnimatedReaction,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { toMs, wholeDay } from '@/time/dates';

/** Faster than this (days/s), only a new year ticks. */
const YEARS_ONLY = 400;

/**
 * The whole day for the text on screen — React hears of it once per
 * new day — and a haptic tick on each new month, or year when fast.
 */
export function useShownDay(
  day: SharedValue<number>,
  speed: SharedValue<number>,
) {
  const [shown, setShown] = useState(() => wholeDay(day.get()));
  const last = useRef({ month: -1, year: -1 });

  const onDay = (whole: number) => {
    setShown(whole);
    const date = new Date(toMs(whole));
    const year = date.getUTCFullYear();
    const month = year * 12 + date.getUTCMonth();
    const before = last.current;
    last.current = { month, year };
    if (speed.get() === 0 || before.year < 0) return;
    if (year !== before.year) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } else if (month !== before.month && Math.abs(speed.get()) < YEARS_ONLY) {
      Haptics.selectionAsync();
    }
  };

  useAnimatedReaction(
    () => wholeDay(day.get()),
    (now, before) => {
      if (now !== before) scheduleOnRN(onDay, now);
    },
  );

  return shown;
}
