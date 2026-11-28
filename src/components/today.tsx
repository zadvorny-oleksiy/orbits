import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { Colors, Fonts } from '@/constants/theme';

type Props = {
  onPress: () => void;
};

/** A pill that brings the date back to today. */
export function Today({ onPress }: Props) {
  return (
    <Animated.View entering={FadeIn} exiting={FadeOut}>
      <Pressable
        testID="today"
        onPress={onPress}
        hitSlop={8}
        style={({ pressed }) => [styles.pill, pressed && styles.pressed]}
      >
        <Text style={styles.text}>Today</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.accent,
    backgroundColor: 'rgba(46, 242, 220, 0.1)',
  },
  pressed: {
    opacity: 0.6,
  },
  text: {
    color: Colors.accent,
    fontFamily: Fonts.semiBold,
    fontSize: 13,
  },
});
