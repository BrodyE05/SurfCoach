// src/screens/onboarding/components/UnitToggle.tsx
// To switch between a list of differnt displayed options like ft vs cm or beg vs inter

import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { lightColors as colors } from '../theme/colors';
import { fonts } from '../theme/typography';

interface UnitToggleProps {
  options: string[];
  value: string;
  onChange: (value: string) => void;
}

export default function UnitToggle({ options, value, onChange }: UnitToggleProps) {
  return (
    <View style={styles.row}>
      {options.map((option) => {
        const isActive = value === option;
        return (
          <TouchableOpacity
            key={option}
            onPress={() => onChange(option)}
            style={[styles.button, isActive && styles.buttonActive]}
          >
            <Text style={[styles.text, isActive && styles.textActive]}>{option}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  button: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
  },
  buttonActive: {
    backgroundColor: colors.accent,
    borderColor: 'transparent',
  },
  text: {
    fontSize: 16,
    fontFamily: fonts.body,
    color: colors.textSecondary,
  },
  textActive: {
    color: colors.buttonText,
  },
});
