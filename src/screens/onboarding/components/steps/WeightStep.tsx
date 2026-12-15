// src/screens/onboarding/components/steps/WeightStep.tsx
// Step 2 of the onboarding process, collecting the user's weight

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { lightColors as colors } from '../../../../theme/colors';
import { fonts } from '../../../../theme/typography';
import { WeightInput } from '../../../../ui';

interface WeightStepProps {
  value: string;
  onChange: (value: string) => void;
  unit: 'lb' | 'kg';
  onUnitChange: (unit: 'lb' | 'kg') => void;
}

export default function WeightStep({ value, onChange, unit, onUnitChange }: WeightStepProps) {
  return (
    <View>
      <Text style={styles.stepLabel}>Step 2 of 4</Text>
      <Text style={styles.heading}>What do you weigh?</Text>
      <Text style={styles.subheading}>
        Board volume is sized from your weight, the single most important sizing factor.
      </Text>

      <WeightInput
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