// src/ui/HeightInput.tsx
// Height field: unit toggle plus a masked input. Shared by onboarding and the profile editor.

import React, { useState, useEffect } from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import { lightColors as colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import UnitToggle from './UnitToggle';

interface HeightInputProps {
  value: string;
  onChange: (value: string) => void;
  unit: 'ft' | 'cm';
  onUnitChange: (unit: 'ft' | 'cm') => void;
}

// Auto-formats feet and inches so the user just types numbers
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

// cm needs no punctuation, but this blocks anything other than digits
function formatCm(rawText: string): string {
  return rawText.replace(/[^0-9]/g, '').slice(0, 3);
}

export default function HeightInput({ value, onChange, unit, onUnitChange }: HeightInputProps) {
  // Keeps the cursor on the numbers to fix the backspace issue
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
      <UnitToggle
        options={['ft / in', 'cm']}
        value={unit === 'ft' ? 'ft / in' : 'cm'}
        onChange={(v) => {
          // Switching units mid-entry would leave stale formatting
          // (e.g. "5'10"" doesn't mean anything once you're in cm),
          // so clear the value and let the user start fresh in the new unit.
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