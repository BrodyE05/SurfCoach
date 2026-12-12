// src/screens/onboarding/components/steps/LocationStep.tsx
// Step 4 for the user to choose the location and is the final step of onboarding

import React from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { lightColors as colors } from '../../../../theme/colors';
import { fonts } from '../../../../theme/typography';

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
        We find the spots for you and you pick the location
      </Text>

      {/* This will grab their location either from them inputting or device gps */}
      <TouchableOpacity
        style={styles.locationButton}
        activeOpacity={0.8}
        // TODO: wire up expo-location's requestForegroundPermissionsAsync
        // + getCurrentPositionAsync here once that package is installed.
        onPress={() => {}}
      >
        <Text style={styles.locationButtonText}>Use My Location</Text>
      </TouchableOpacity>

      <View style={styles.dividerRow}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>or type in your city</Text>
        <View style={styles.dividerLine} />
      </View>

      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder="Oceanside, CA"
        placeholderTextColor={colors.textSecondary}
        style={styles.input}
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
  locationButton: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    marginBottom: 16,
  },
  locationButtonText: {
    fontSize: 16,
    fontFamily: fonts.body,
    color: colors.textSecondary,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    fontSize: 13,
    fontFamily: fonts.text,
    color: colors.textSecondary,
  },
  input: {
    width: '100%',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    fontSize: 20,
    fontFamily: fonts.text,
    color: colors.textPrimary,
  },
});
