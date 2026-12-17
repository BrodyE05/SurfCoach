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
  variant?: 'primary' | 'secondary' | 'danger';
}

export default function Button({
  label,
  onPress,
  disabled = false,
  loading = false,
  variant = 'primary',
}: ButtonProps) {
  const isDanger = variant === 'danger';
  const isSecondary = variant === 'secondary';

  return (
    <TouchableOpacity
      style={[
        styles.button,
        isSecondary && styles.buttonSecondary,
        isDanger && styles.buttonDanger,
        disabled && styles.buttonDisabled,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator
          color={isDanger ? colors.error : isSecondary ? colors.textPrimary : colors.buttonText}
        />
      ) : (
        <Text
          style={[styles.text, isSecondary && styles.textSecondary, isDanger && styles.textDanger]}
        >
          {label}
        </Text>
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
  buttonSecondary: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.buttonBg,
  },
  textSecondary: {
    color: colors.textPrimary,
  },
  buttonDanger: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.error,
  },
  textDanger: {
    color: colors.error,
  },
});