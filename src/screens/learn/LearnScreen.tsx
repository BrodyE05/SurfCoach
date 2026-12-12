import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { lightColors as colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';

export default function LearnScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.text}>Learn — coming soon</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
  text: { fontFamily: fonts.text, fontSize: 18, color: colors.textSecondary },
});