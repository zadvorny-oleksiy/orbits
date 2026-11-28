import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { Colors, Fonts } from '@/constants/theme';
import { type Camera, toScreen } from '@/map/camera';
import type { Positions } from '@/map/positions';
import { PLANETS, type Planet } from '@/orbits/planets';

type LabelProps = {
  planet: Planet;
  index: number;
  positions: Positions;
  camera: Camera;
};

/** The gap in AU between this orbit and the one inside it. */
function gapInside(index: number) {
  const a = PLANETS[index].elements.a[0];
  return index === 0 ? a : a - PLANETS[index - 1].elements.a[0];
}

/**
 * A name next to its planet. It fades out when its orbit sticks to the
 * one inside it on screen (under ~14 px apart).
 */
function Label({ planet, index, positions, camera }: LabelProps) {
  const gap = gapInside(index);

  const style = useAnimatedStyle(() => {
    const p = positions.value[index];
    const { x, y } = toScreen(camera, p.x, p.y);
    const pixels = gap * camera.zoom.value;
    return {
      opacity: Math.min(1, Math.max(0, (pixels - 14) / 16)),
      transform: [
        { translateX: x + planet.size + 10 },
        { translateY: y - 8 },
      ],
    };
  });

  return (
    <Animated.Text style={[styles.label, style]}>{planet.name}</Animated.Text>
  );
}

type Props = {
  positions: Positions;
  camera: Camera;
};

export function Labels({ positions, camera }: Props) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {PLANETS.map((planet, index) => (
        <Label
          key={planet.id}
          planet={planet}
          index={index}
          positions={positions}
          camera={camera}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    position: 'absolute',
    left: 0,
    top: 0,
    color: Colors.dim,
    fontFamily: Fonts.regular,
    fontSize: 11,
  },
});
