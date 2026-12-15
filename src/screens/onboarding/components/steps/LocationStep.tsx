// src/screens/onboarding/components/steps/LocationStep.tsx
// Step 4 for the user to choose the location and is the final step of onboarding

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { lightColors as colors } from '../../../../theme/colors';
import { fonts } from '../../../../theme/typography';
import { RegionPicker } from '../../../../ui';

interface LocationStepProps {
  value: string;
  onChange: (value: string) => void;
}

export default function LocationStep({ value, onChange }: LocationStepProps) {
  return (
    <View>
      <Text style={styles.stepLabel}>Step 4 of 4</Text>
      <Text style={styles.heading}>Where do you surf?</Text>
      <Text style={styles.subheading}>
        Pick your region, or let us find you with your location.
      </Text>

      <RegionPicker value={value} onChange={onChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  stepLabel: {
    fontSize: 14,
    fontFamily: fonts.text,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: colors.accent,
    marginBottom: 8,
  },
  heading: {
    fontSize: 32,
    lineHeight: 48,
    fontFamily: fonts.display,
    color: colors.textPrimary,
    marginBottom: 6,
  },
  subheading: {
    fontSize: 16,
    fontFamily: fonts.text,
    color: colors.textSecondary,
    lineHeight: 22,
    marginBottom: 24,
  },
});
