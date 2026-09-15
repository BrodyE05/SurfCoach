// src/screens/onboarding/components/steps/WeightStep.tsx
// Step 2 of the onboarding process collecting the user weight

import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { lightColors as colors } from '../../../../theme/colors';
import { fonts } from '../../../../theme/typography';
import UnitToggle from '../../../../ui/UnitToggle';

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

      <UnitToggle
        options={['lb', 'kg']}
        value={unit}
        onChange={(v) => onUnitChange(v as 'lb' | 'kg')}
      />

      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={unit === 'lb' ? '165' : '75'}
        placeholderTextColor={colors.textSecondary}
        keyboardType="number-pad"
        style={styles.input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  stepLabel: {
    fontSize: 14,
    fontFamily: fonts.body,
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
    fontFamily: fonts.body,
    color: colors.textSecondary,
    lineHeight: 22,
    marginBottom: 24,
  },
  input: {
    width: '100%',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    fontSize: 24,
    fontFamily: fonts.body,
    color: colors.textPrimary,
  },
});
