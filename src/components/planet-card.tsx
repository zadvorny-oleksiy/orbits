import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeOut } from 'react-native-reanimated';

import { Colors, Fonts } from '@/constants/theme';
import {
  type Facts,
  formatLight,
  formatPeriod,
  yearGlyph,
} from '@/orbits/facts';
import { EARTH, PLANETS } from '@/orbits/planets';

type Props = {
  index: number;
  facts: Facts;
  onClose: () => void;
  /** In the narrow side panel: one distance per line. */
  stacked?: boolean;
};

/** A translucent, non-modal card: the shuttle keeps working under it. */
export function PlanetCard({ index, facts, onClose, stacked }: Props) {
  const planet = PLANETS[index];
  const fromSun = `${facts.sun.toFixed(2)} AU from Sun`;
  const fromEarth =
    index === EARTH ? null : `${facts.earth.toFixed(2)} AU from Earth`;

  return (
    <Animated.View
      testID="card"
      entering={FadeInDown.duration(300)}
      exiting={FadeOut.duration(200)}
      style={styles.card}
    >
      <View style={styles.title}>
        <View style={[styles.dot, { backgroundColor: planet.color }]} />
        <Text style={styles.name}>{planet.name}</Text>
        <Text style={styles.kind}> · {planet.kind}</Text>
      </View>
      {stacked ? (
        <>
          <Text style={styles.line}>{fromSun}</Text>
          {fromEarth && <Text style={styles.line}>{fromEarth}</Text>}
        </>
      ) : (
        <Text style={styles.line}>
          {fromEarth ? `${fromSun} · ${fromEarth}` : fromSun}
        </Text>
      )}
      <Text style={styles.line}>
        {yearGlyph(facts.year)} year {Math.round(facts.year * 100)}%
        {'   ·   '}
        {formatPeriod(index)}
      </Text>
      <Text style={styles.line}>light from Sun: {formatLight(facts.sun)}</Text>
      <Pressable
        testID="card-close"
        onPress={onClose}
        hitSlop={12}
        style={styles.close}
      >
        <Text style={styles.closeText}>✕</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    paddingRight: 40,
    gap: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.edge,
    backgroundColor: Colors.glass,
  },
  title: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  name: {
    color: Colors.text,
    fontFamily: Fonts.semiBold,
    fontSize: 17,
  },
  kind: {
    color: Colors.dim,
    fontFamily: Fonts.regular,
    fontSize: 14,
  },
  line: {
    color: Colors.dim,
    fontFamily: Fonts.regular,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  close: {
    position: 'absolute',
    top: 12,
    right: 14,
  },
  closeText: {
    color: Colors.faint,
    fontSize: 15,
  },
});
