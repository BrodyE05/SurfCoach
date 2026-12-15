// src/screens/onboarding/components/steps/HeightStep.tsx
// Step 1 of the onboarding process, collecting the user's height

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { lightColors as colors } from '../../../../theme/colors';
import { fonts } from '../../../../theme/typography';
import { HeightInput } from '../../../../ui';

interface HeightStepProps {
  value: string;
  onChange: (value: string) => void;
  unit: 'ft' | 'cm';
  onUnitChange: (unit: 'ft' | 'cm') => void;
}

export default function HeightStep({ value, onChange, unit, onUnitChange }: HeightStepProps) {
  return (
    <View>
      <Text style={styles.stepLabel}>Step 1 of 4</Text>
      <Text style={styles.heading}>How tall are you?</Text>
      <Text style={styles.subheading}>
        This helps us recommend the right board length alongside your weight.
      </Text>

      <HeightInput
        value={value}
        onChange={onChange}
        unit={unit}
        onUnitChange={onUnitChange}
      />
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