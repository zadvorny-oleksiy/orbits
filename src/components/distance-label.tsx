import { StyleSheet } from 'react-native';
import Animated, {
  type SharedValue,
  useAnimatedStyle,
} from 'react-native-reanimated';

import { Colors, Fonts } from '@/constants/theme';
import { type Camera, toScreen } from '@/map/camera';
import type { Positions } from '@/map/positions';
import { EARTH } from '@/orbits/planets';

type Props = {
  text: string;
  selected: SharedValue<number>;
  positions: Positions;
  camera: Camera;
};

/** The Earth → planet distance, in the middle of the dashed line. */
export function DistanceLabel({ text, selected, positions, camera }: Props) {
  const style = useAnimatedStyle(() => {
    const index = selected.get();
    if (index < 0 || index === EARTH) return { opacity: 0 };
    const p = positions.get()[index];
    const e = positions.get()[EARTH];
    const a = toScreen(camera, p.x, p.y);
    const b = toScreen(camera, e.x, e.y);
    return {
      opacity: 1,
      transform: [
        { translateX: (a.x + b.x) / 2 + 8 },
        { translateY: (a.y + b.y) / 2 - 8 },
      ],
    };
  });

  return (
    <Animated.Text style={[styles.label, style]} pointerEvents="none">
      {text}
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  label: {
    position: 'absolute',
    left: 0,
    top: 0,
    color: Colors.accent,
    fontFamily: Fonts.semiBold,
    fontSize: 11,
  },
});
