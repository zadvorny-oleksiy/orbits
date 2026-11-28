import {
  type SharedValue,
  useDerivedValue,
} from 'react-native-reanimated';

import { PLANETS, planetAt } from '@/orbits/planets';

const ELEMENTS = PLANETS.map((planet) => planet.elements);

/** Every planet's position (AU) on `day`, recomputed when it changes. */
export function usePositions(day: SharedValue<number>) {
  return useDerivedValue(() =>
    ELEMENTS.map((elements) => planetAt(elements, day.value)),
  );
}

export type Positions = ReturnType<typeof usePositions>;
