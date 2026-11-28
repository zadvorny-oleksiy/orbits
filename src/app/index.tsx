import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Header } from '@/components/header';
import { runChecks } from '@/orbits/check';
import { formatDate, today } from '@/orbits/time';

export default function Orbits() {
  useEffect(() => {
    if (__DEV__) runChecks();
  }, []);

  return (
    <View style={styles.screen}>
      <SafeAreaView style={styles.content}>
        <Header date={formatDate(today())} />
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
});
