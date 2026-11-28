import { useState } from 'react';
import {
  type SharedValue,
  useAnimatedReaction,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import type { Positions } from '@/map/positions';
import { type Facts, factsOf } from '@/orbits/facts';

const NONE: Facts = { sun: 0, earth: 0, year: 0 };

/** The chosen planet's live numbers, handed to React when they change. */
export function useFacts(
  selected: SharedValue<number>,
  day: SharedValue<number>,
  positions: Positions,
) {
  const [facts, setFacts] = useState(NONE);

  useAnimatedReaction(
    () => {
      const index = selected.get();
      if (index < 0) return NONE;
      return factsOf(index, day.get(), positions.get());
    },
    (now, before) => {
      const same =
        before &&
        now.sun === before.sun &&
        now.earth === before.earth &&
        now.year === before.year;
      if (!same) scheduleOnRN(setFacts, now);
    },
  );

  return facts;
}
