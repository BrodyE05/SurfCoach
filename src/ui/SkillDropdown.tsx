// src/ui/SkillDropdown.tsx
// Skill level filter used by Spots and Learn.

import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { lightColors as colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { SkillLevel } from '../services/spots';

export type SkillFilter = SkillLevel | 'all';

const OPTIONS: { value: SkillFilter; label: string }[] = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'expert', label: 'Expert' },
  { value: 'all', label: 'All levels' },
];

const labelFor = (value: SkillFilter) =>
  OPTIONS.find((o) => o.value === value)?.label ?? 'All levels';

type Props = {
  // Heading of the popup, like "Show spots for".
  title: string;
  value: SkillFilter;
  // The user's own skill, so we can mark it in the list.
  mySkill: SkillLevel;
  onChange: (value: SkillFilter) => void;
};

export default function SkillDropdown({ title, value, mySkill, onChange }: Props) {
  const [open, setOpen] = useState(false);

  const choose = (next: SkillFilter) => {
    setOpen(false);
    onChange(next);
  };

  return (
    <>
      <TouchableOpacity
        style={styles.trigger}
        onPress={() => setOpen(true)}
        activeOpacity={0.7}
      >
        <Text style={styles.triggerText}>{labelFor(value)}</Text>
        <Ionicons name="chevron-down" size={16} color={colors.accent} />
      </TouchableOpacity>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          {/* Empty onPress so taps on the sheet don't close it */}
          <Pressable style={styles.sheet} onPress={() => {}}>
            <Text style={styles.sheetTitle}>{title}</Text>
            {OPTIONS.map((option) => {
              const active = option.value === value;
              return (
                <TouchableOpacity
                  key={option.value}
                  style={[styles.option, active && styles.optionActive]}
                  onPress={() => choose(option.value)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.optionText, active && styles.optionTextActive]}>
                    {option.label}
                  </Text>
                  {option.value === mySkill && (
                    <Text style={styles.yourLevel}>Your level</Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.accentSurface,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  triggerText: {
    fontFamily: fonts.textBold,
    fontSize: 14,
    color: colors.accent,
  },

  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  sheet: {
    alignSelf: 'stretch',
    backgroundColor: colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 18,
  },
  sheetTitle: {
    fontFamily: fonts.body,
    fontSize: 22,
    lineHeight: 34,
    color: colors.textPrimary,
    marginBottom: 10,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    marginBottom: 8,
  },
  optionActive: {
    backgroundColor: colors.accent,
    borderColor: 'transparent',
  },
  optionText: {
    fontFamily: fonts.textBold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  optionTextActive: { color: colors.buttonText },
  yourLevel: {
    fontFamily: fonts.text,
    fontSize: 13,
    color: colors.textSecondary,
  },
});