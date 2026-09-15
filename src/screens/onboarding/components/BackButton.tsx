// src/screens/onboarding/components/BackButton.tsx
// This creates the back button to be used for the onboarding screen

import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { lightColors as colors } from '../../../theme/colors';
import { fonts } from '../../../theme/typography';

interface BackButtonProps {
  onPress: () => void;
}

export default function BackButton({ onPress }: BackButtonProps) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.button}>
      <Text style={styles.text}>← Back</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  text: {
    fontFamily: fonts.body,
    color: colors.textSecondary,
    fontSize: 18,
  },
});
