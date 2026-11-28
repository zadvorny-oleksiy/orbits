import { StyleSheet, Text, View } from 'react-native';

import { Colors, Fonts } from '@/constants/theme';

type Props = {
  date: string;
};

/** The date in big type at the top of the map. */
export function Header({ date }: Props) {
  return (
    <View style={styles.header} pointerEvents="none">
      <Text style={styles.date}>{date}</Text>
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
  },
});
