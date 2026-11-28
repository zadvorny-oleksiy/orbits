import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors, Fonts } from '@/constants/theme';

type Props = {
  width: number;
  children: ReactNode;
};

/** The right-hand panel in landscape: the card, or a hint. */
export function SidePanel({ width, children }: Props) {
  return (
    <SafeAreaView
      edges={['top', 'right', 'bottom']}
      style={[styles.panel, { width }]}
    >
      {children ?? (
        <View style={styles.empty}>
          <Text style={styles.hint}>Tap a planet{'\n'}to follow it</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  panel: {
    paddingHorizontal: 20,
    paddingTop: 24,
    borderLeftWidth: 1,
    borderLeftColor: Colors.edge,
    backgroundColor: '#070E20',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hint: {
    color: Colors.faint,
    fontFamily: Fonts.regular,
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
  },
});
