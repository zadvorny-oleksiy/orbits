import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Header } from '@/components/header';
import { Map } from '@/components/map';
import { PlanetCard } from '@/components/planet-card';
import { ScaleBar } from '@/components/scale-bar';
import { Shuttle } from '@/components/shuttle';
import { SidePanel } from '@/components/side-panel';
import { Today } from '@/components/today';
import { useLayout } from '@/hooks/use-layout';
import { useCamera } from '@/map/camera';
import { usePositions } from '@/map/positions';
import { useSelection } from '@/map/selection';
import { useFacts } from '@/map/use-facts';
import { runChecks } from '@/orbits/check';
import { formatDate, today, wholeDay } from '@/time/dates';
import { useShownDay } from '@/time/use-shown-day';
import { useTime } from '@/time/use-time';

export default function Orbits() {
  const layout = useLayout();
  const time = useTime();
  const shown = useShownDay(time.day, time.speed);
  const positions = usePositions(time.day);
  const camera = useCamera(layout.mapWidth, layout.height);
  const selection = useSelection(camera, positions);
  const facts = useFacts(selection.selected, time.day, positions);
  const away = shown !== wholeDay(today());

  useEffect(() => {
    if (__DEV__) runChecks();
  }, []);

  const card = selection.chosen >= 0 && (
    <PlanetCard
      index={selection.chosen}
      facts={facts}
      onClose={selection.clear}
      stacked={layout.landscape}
    />
  );

  return (
    <View style={[styles.screen, layout.landscape && styles.row]}>
      <View style={styles.screen}>
        <Map
          camera={camera}
          day={time.day}
          startDay={time.startDay}
          positions={positions}
          selection={selection}
          distance={`${facts.earth.toFixed(2)} AU`}
        />
        <SafeAreaView
          edges={layout.landscape ? ['top', 'left', 'bottom'] : undefined}
          style={styles.screen}
          pointerEvents="box-none"
        >
          <Header
            date={formatDate(shown)}
            speed={time.speed}
            large={layout.large}
          />
          <View
            style={[styles.bottom, layout.large && styles.wide]}
            pointerEvents="box-none"
          >
            {!layout.landscape && card}
            <View style={styles.bar} pointerEvents="box-none">
              <ScaleBar zoom={camera.zoom} />
              {away && <Today onPress={time.goToday} />}
            </View>
            <Shuttle time={time} />
          </View>
        </SafeAreaView>
      </View>
      {layout.landscape && (
        <SidePanel width={layout.panel}>{card || null}</SidePanel>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
  },
  bottom: {
    flex: 1,
    justifyContent: 'flex-end',
    gap: 14,
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  wide: {
    paddingHorizontal: 32,
    paddingBottom: 20,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 34,
  },
});
