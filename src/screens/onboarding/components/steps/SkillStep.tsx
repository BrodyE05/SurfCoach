// src/screens/onboarding/components/steps/SkillStep.tsx
// Step 3 for user to choose their skill (intermediary and expert will be paid tiers)

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { lightColors as colors } from '../../../../theme/colors';
import { fonts } from '../../../../theme/typography';
import SkillCard from '../SkillCard';

interface SkillStepProps {
  value: string;
  onChange: (value: string) => void;
}

// Kept as data, not hardcoded JSX per-card, so adding a skill level
// later is a one-line change here rather than duplicating a whole
// <SkillCard> block.
const SKILL_OPTIONS = [
  {
    title: 'Beginner',
    description: "New to surfing or around 6 months in and working on popping up",
  },
  {
    title: 'Intermediate',
    description: 'Getting the hang of it and can start to do some turns and want more performance waves',
  },
  {
    title: 'Expert',
    description: 'You are comfortable on the board and looking for some cool spots or gear near you',
  },
];

export default function SkillStep({ value, onChange }: SkillStepProps) {
  return (
    <View>
      <Text style={styles.stepLabel}>Step 3 of 4</Text>
      <Text style={styles.heading}>What's your skill level?</Text>
      <Text style={styles.subheading}>
        We match your gear and spots to your skill level
      </Text>

      {SKILL_OPTIONS.map((option) => (
        <SkillCard
          key={option.title}
          title={option.title}
          description={option.description}
          active={value === option.title}
          onPress={() => onChange(option.title)}
        />
      ))}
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
