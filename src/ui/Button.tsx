// src/ui/Button.tsx
// Used to create buttons and is reusable across the UI implementation

import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { lightColors as colors } from '../theme/colors';
import { fonts } from '../theme/typography';

// Struct like shape for button props
interface ButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
}

// This is a function that returns a button with a label, onPress, disabled, and loading
export default function Button({ label, onPress, disabled = false, loading = false }: ButtonProps) {
  return (
    <TouchableOpacity
      style={[styles.button, disabled && styles.buttonDisabled]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={colors.buttonText} />
      ) : (
        <Text style={styles.text}>{label}</Text>
      )}
    </TouchableOpacity>
  );
}

// This is a style sheet for the button
const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.buttonBg,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.3,
  },
  text: {
    fontFamily: fonts.body,
    color: colors.buttonText,
    fontSize: 18,
  },
});
