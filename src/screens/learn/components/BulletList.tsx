// src/screens/learn/components/BulletList.tsx
// A bulleted list, used by lesson pages and the recap.

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { lightColors as colors } from '../../../theme/colors';
import { fonts } from '../../../theme/typography';

export default function BulletList({ items }: { items: string[] }) {
  return (
    <View style={styles.list}>
      {items.map((item) => (
        <View key={item} style={styles.row}>
          <Text style={[styles.text, styles.dot]}>•</Text>
          <Text style={[styles.text, styles.item]}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { marginBottom: 8 },
  row: { flexDirection: 'row', gap: 10, marginBottom: 8 },
  text: {
    fontFamily: fonts.text,
    fontSize: 17,
    lineHeight: 26,
    color: colors.textPrimary,
  },
  dot: { color: colors.accent },
  item: { flex: 1 },
});