// src/screens/onboarding/components/steps/HeightStep.tsx
// Step 1 of the onboarding process collecting the user height and 

import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { lightColors as colors } from '../../../../theme/colors';
import { fonts } from '../../../../theme/typography';
import UnitToggle from '../../../../ui/UnitToggle';

interface HeightStepProps {
  value: string;
  onChange: (value: string) => void;
  unit: 'ft' | 'cm';
  onUnitChange: (unit: 'ft' | 'cm') => void;
}

//This auto formats the feet and inches input so the user just uses a number input
function formatFeetInches(rawText: string): string {
  const digits = rawText.replace(/[^0-9]/g, '').slice(0, 3);
  if (digits.length === 0) return '';

  // Feet: single digit, clamped to max 7
  const feet = Math.min(parseInt(digits.slice(0, 1), 10), 7);

  const inchesDigits = digits.slice(1);
  if (inchesDigits.length === 0) return `${feet}'`;

  // Inches: up to 2 digits, clamped to max 11
  const inches = Math.min(parseInt(inchesDigits, 10), 11);
  return `${feet}'${inches}"`;
}

//cm doesnt need puncation format but this prevents anything other than #
function formatCm(rawText: string): string {
  return rawText.replace(/[^0-9]/g, '').slice(0, 3);
}

export default function HeightStep({ value, onChange, unit, onUnitChange }: HeightStepProps) {
  // This keeps the cursor on the numbers to fix the backspace issue
  const [selection, setSelection] = useState({ start: 0, end: 0 });

  useEffect(() => {
    const trailingPunctuation = value.match(/[^0-9]*$/)?.[0]?.length ?? 0;
    const cursorPos = value.length - trailingPunctuation;
    setSelection({ start: cursorPos, end: cursorPos });
  }, [value]);

  const handleChangeText = (text: string) => {
    onChange(unit === 'ft' ? formatFeetInches(text) : formatCm(text));
  };

  return (
    <View>
      <Text style={styles.stepLabel}>Step 1 of 4</Text>
      <Text style={styles.heading}>How tall are you?</Text>
      <Text style={styles.subheading}>
        This helps us recommend the right board length alongside your weight.
      </Text>

      <UnitToggle
        options={['ft / in', 'cm']}
        value={unit === 'ft' ? 'ft / in' : 'cm'}
        onChange={(v) => {
          // Switching units mid-entry would leave stale formatting
          // (e.g. "5'10"" doesn't mean anything once you're in cm)
          // clear the value so the user starts fresh in the new unit.
          onChange('');
          onUnitChange(v === 'cm' ? 'cm' : 'ft');
        }}
      />

      <TextInput
        value={value}
        onChangeText={handleChangeText}
        selection={selection}
        placeholder={unit === 'ft' ? `5'10"` : '178'}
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