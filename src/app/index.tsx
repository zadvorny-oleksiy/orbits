import { useEffect, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSharedValue } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Header } from '@/components/header';
import { Map } from '@/components/map';
import { ScaleBar } from '@/components/scale-bar';
import { useCamera } from '@/map/camera';
import { usePositions } from '@/map/positions';
import { runChecks } from '@/orbits/check';
import { formatDate, today } from '@/orbits/time';

export default function Orbits() {
  const { width, height } = useWindowDimensions();
  const [startDay] = useState(today);
  const day = useSharedValue(startDay);
  const positions = usePositions(day);
  const camera = useCamera(width, height);

  useEffect(() => {
    if (__DEV__) runChecks();
  }, []);

  return (
    <View style={styles.screen}>
      <Map
        camera={camera}
        day={day}
        startDay={startDay}
        positions={positions}
      />
      <SafeAreaView style={styles.content} pointerEvents="box-none">
        <Header date={formatDate(startDay)} />
        <View style={styles.bottom} pointerEvents="box-none">
          <ScaleBar zoom={camera.zoom} />
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  bottom: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
});
