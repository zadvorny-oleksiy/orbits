import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  type SharedValue,
  useAnimatedReaction,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Colors, Fonts } from '@/constants/theme';
import { formatSpeed, speedStep } from '@/time/speed';

type Props = {
  date: string;
  speed: SharedValue<number>;
};

/** The date in big type; under it the time's speed while it runs. */
export function Header({ date, speed }: Props) {
  const [step, setStep] = useState(0);

  useAnimatedReaction(
    () => speedStep(speed.get()),
    (now, before) => {
      if (now !== before) scheduleOnRN(setStep, now);
    },
  );

  return (
    <View style={styles.header} pointerEvents="none">
      <Text style={styles.date}>{date}</Text>
      <Text style={[styles.speed, step === 0 && styles.hidden]}>
        {formatSpeed(step)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    paddingTop: 8,
  },
  date: {
    color: Colors.text,
    fontFamily: Fonts.light,
    fontSize: 30,
    letterSpacing: 0.5,
    fontVariant: ['tabular-nums'],
  },
  speed: {
    marginTop: 2,
    color: Colors.accent,
    fontFamily: Fonts.regular,
    fontSize: 13,
  },
  hidden: {
    opacity: 0,
  },
});
