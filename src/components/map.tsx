import { Canvas, Group } from '@shopify/react-native-skia';
import { StyleSheet, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import type { SharedValue } from 'react-native-reanimated';

import { Belt } from '@/components/belt';
import { Comet, CometOrbit } from '@/components/comet';
import { DistanceLabel } from '@/components/distance-label';
import { Focus } from '@/components/focus';
import { Labels } from '@/components/labels';
import { Orbit } from '@/components/orbit';
import { PlanetBall } from '@/components/planet-ball';
import { Stars } from '@/components/stars';
import { Sun } from '@/components/sun';
import { type Camera, useCameraMatrix } from '@/map/camera';
import { useCameraGestures } from '@/map/gestures';
import type { Positions } from '@/map/positions';
import type { Selection } from '@/map/selection';
import { PLANETS } from '@/orbits/planets';

type Props = {
  camera: Camera;
  day: SharedValue<number>;
  startDay: number;
  positions: Positions;
  selection: Selection;
  /** "2.31 AU" for the dashed line. */
  distance: string;
};

/** The whole map in one Skia canvas, names over it. */
export function Map(props: Props) {
  const { camera, day, startDay, positions, selection } = props;
  const matrix = useCameraMatrix(camera);
  const gestures = useCameraGestures(camera, selection);

  return (
    <GestureDetector gesture={gestures}>
      <View testID="map" accessible style={StyleSheet.absoluteFill}>
        <Canvas style={StyleSheet.absoluteFill}>
          <Stars width={camera.width} height={camera.height} />
          {/* In AU, through the camera's matrix. */}
          <Group matrix={matrix}>
            {PLANETS.map((planet) => (
              <Orbit
                key={planet.id}
                planet={planet}
                day={startDay}
                zoom={camera.zoom}
              />
            ))}
            <CometOrbit zoom={camera.zoom} />
            <Belt day={day} zoom={camera.zoom} />
          </Group>
          {/* In pixels, placed through the same camera. */}
          <Sun camera={camera} />
          <Comet day={day} camera={camera} />
          <Focus
            selected={selection.selected}
            positions={positions}
            camera={camera}
          />
          {PLANETS.map((planet, index) => (
            <PlanetBall
              key={planet.id}
              planet={planet}
              index={index}
              positions={positions}
              camera={camera}
            />
          ))}
        </Canvas>
        <Labels positions={positions} camera={camera} />
        <DistanceLabel
          text={props.distance}
          selected={selection.selected}
          positions={positions}
          camera={camera}
        />
      </View>
    </GestureDetector>
  );
}
