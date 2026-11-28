import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  type SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Colors, Fonts } from '@/constants/theme';

/** Round lengths in AU, from a planet's neighbourhood to the system. */
const LENGTHS = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50];
const LONGEST = 110;

/** The longest round length that is still under 110 px. */
function pick(zoom: number) {
  'worklet';
  let best = LENGTHS[0];
  for (const length of LENGTHS) if (length * zoom <= LONGEST) best = length;
  return best;
}

type Props = {
  zoom: SharedValue<number>;
};

/** `── 1 AU` in a corner; picks a round length by itself. */
export function ScaleBar({ zoom }: Props) {
  const [length, setLength] = useState(1);

  useAnimatedReaction(
    () => pick(zoom.value),
    (now, before) => {
      if (now !== before) scheduleOnRN(setLength, now);
    },
  );

  const line = useAnimatedStyle(() => ({
    width: pick(zoom.value) * zoom.value,
  }));

  return (
    <View style={styles.bar} pointerEvents="none">
      <Animated.View style={[styles.line, line]} />
      <Text style={styles.label}>{length} AU</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  line: {
    height: 5,
    borderColor: Colors.dim,
    borderBottomWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
  },
  label: {
    color: Colors.dim,
    fontFamily: Fonts.regular,
    fontSize: 11,
  },
});
