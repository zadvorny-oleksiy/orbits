import { useEffect } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Header } from '@/components/header';
import { Map } from '@/components/map';
import { ScaleBar } from '@/components/scale-bar';
import { Shuttle } from '@/components/shuttle';
import { Today } from '@/components/today';
import { useCamera } from '@/map/camera';
import { usePositions } from '@/map/positions';
import { runChecks } from '@/orbits/check';
import { formatDate, today } from '@/time/dates';
import { useShownDay } from '@/time/use-shown-day';
import { useTime } from '@/time/use-time';

export default function Orbits() {
  const { width, height } = useWindowDimensions();
  const time = useTime();
  const shown = useShownDay(time.day, time.speed);
  const positions = usePositions(time.day);
  const camera = useCamera(width, height);
  const away = Math.abs(shown - Math.floor(today())) >= 1;

  useEffect(() => {
    if (__DEV__) runChecks();
  }, []);

  return (
    <View style={styles.screen}>
      <Map
        camera={camera}
        day={time.day}
        startDay={time.startDay}
        positions={positions}
      />
      <SafeAreaView style={styles.content} pointerEvents="box-none">
        <Header date={formatDate(shown)} speed={time.speed} />
        <View style={styles.bottom} pointerEvents="box-none">
          <View style={styles.row} pointerEvents="box-none">
            <ScaleBar zoom={camera.zoom} />
            {away && <Today onPress={time.goToday} />}
          </View>
          <Shuttle time={time} />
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
    gap: 14,
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 34,
  },
});
