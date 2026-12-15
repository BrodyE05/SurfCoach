// src/ui/WeightInput.tsx
// Weight field: unit toggle plus a number input. Shared by onboarding and the profile editor.

import React from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import { lightColors as colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import UnitToggle from './UnitToggle';

interface WeightInputProps {
  value: string;
  onChange: (value: string) => void;
  unit: 'lb' | 'kg';
  onUnitChange: (unit: 'lb' | 'kg') => void;
}

export default function WeightInput({ value, onChange, unit, onUnitChange }: WeightInputProps) {
  return (
    <View>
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
  input: {
    width: '100%',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    fontSize: 24,
    fontFamily: fonts.text,
    color: colors.textPrimary,
  },
});