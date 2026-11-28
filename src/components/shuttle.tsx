import { StyleSheet, Text, View } from 'react-native';
import {
  GestureDetector,
  usePanGesture,
} from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { Colors, Fonts } from '@/constants/theme';
import { shuttleSpeed } from '@/time/speed';
import type { Time } from '@/time/use-time';

const KNOB = 34;

type Props = {
  time: Time;
};

/**
 * A jog shuttle: pull the knob right for the future, left for the
 * past, further for faster. Let go and it springs back; time stops.
 */
export function Shuttle({ time }: Props) {
  /** How far the knob can go from the middle, px. */
  const half = useSharedValue(1);
  const offset = useSharedValue(0);
  const held = useSharedValue(0);

  const pan = usePanGesture({
    minDistance: 0,
    onActivate: () => {
      time.stop();
      held.set(withSpring(1));
    },
    onUpdate: (e) => {
      const room = half.get();
      const x = Math.min(room, Math.max(-room, e.translationX));
      offset.set(x);
      time.speed.set(shuttleSpeed(x / room));
    },
    onFinalize: () => {
      time.speed.set(0);
      offset.set(withSpring(0, { damping: 18, stiffness: 180 }));
      held.set(withSpring(0));
    },
  });

  const knob = useAnimatedStyle(() => ({
    transform: [{ translateX: offset.get() }, { scale: 1 + held.get() * 0.1 }],
    shadowOpacity: 0.5 + held.get() * 0.4,
  }));

  const track = useAnimatedStyle(() => ({
    borderColor: `rgba(46, 242, 220, ${0.15 + held.get() * 0.45})`,
  }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View
        testID="shuttle"
        accessible
        style={[styles.track, track]}
        onLayout={(e) => {
          const { width } = e.nativeEvent.layout;
          half.set(Math.max(1, width / 2 - KNOB / 2 - 6));
        }}
      >
        <Text style={styles.hint}>‹ past</Text>
        <View style={styles.middle} />
        <Text style={styles.hint}>future ›</Text>
        <Animated.View style={[styles.knob, knob]} />
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  track: {
    height: KNOB + 12,
    borderRadius: (KNOB + 12) / 2,
    borderWidth: 1,
    backgroundColor: Colors.glass,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  // No padding on the track: an absolute child's left: '50%' would be
  // measured inside it, off the middle.
  hint: {
    marginHorizontal: 18,
    color: Colors.faint,
    fontFamily: Fonts.regular,
    fontSize: 11,
    letterSpacing: 0.5,
  },
  middle: {
    position: 'absolute',
    left: '50%',
    width: 1,
    height: 14,
    backgroundColor: Colors.edge,
  },
  knob: {
    position: 'absolute',
    left: '50%',
    marginLeft: -KNOB / 2,
    width: KNOB,
    height: KNOB,
    borderRadius: KNOB / 2,
    backgroundColor: Colors.accent,
    shadowColor: Colors.accent,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
  },
});
