// src/screens/onboarding/components/SkillCard.tsx
// This is a card template that is used for the skill step for the user to click and select

import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { lightColors as colors } from '../../../theme/colors';
import { fonts } from '../../../theme/typography';

interface SkillCardProps {
  title: string;
  description: string;
  active: boolean;
  onPress: () => void;
}

export default function SkillCard({ title, description, active, onPress }: SkillCardProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.card, active && styles.cardActive]}
      activeOpacity={0.8}
    >
      <Text style={[styles.title, active && styles.titleActive]}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.background,
    marginBottom: 12,
  },
  cardActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSurface,
  },
  title: {
    fontSize: 18,
    fontFamily: fonts.display,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  titleActive: {
    color: colors.accent,
  },
  description: {
    fontSize: 15,
    fontFamily: fonts.body,
    color: colors.textSecondary,
    lineHeight: 20,
  },
});
