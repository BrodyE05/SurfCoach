// src/screens/learn/components/LessonCard.tsx
// One lesson tile in the list, showing whether it is locked or finished.

import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { lightColors as colors } from '../../../theme/colors';
import { fonts } from '../../../theme/typography';
import { LessonSummary } from '../../../services/lessons';

type Props = {
  lesson: LessonSummary;
  onPress: () => void;
};

export default function LessonCard({ lesson, onPress }: Props) {
  const { locked, howCompleted } = lesson;

  return (
    <TouchableOpacity
      style={[styles.card, locked && styles.cardLocked]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.topRow}>
        <Text style={styles.title}>{lesson.title}</Text>
        <Ionicons
          name={locked ? 'lock-closed' : howCompleted ? 'checkmark-circle' : 'chevron-forward'}
          size={22}
          color={howCompleted && !locked ? colors.accent : colors.textSecondary}
        />
      </View>
      <Text style={styles.summary}>{lesson.summary}</Text>

      <View style={styles.metaRow}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{lesson.skillLevel.toUpperCase()}</Text>
        </View>
        <Text style={styles.meta}>
          {locked
            ? 'Learn the basics first'
            : howCompleted === 'read'
              ? 'Done'
              : howCompleted === 'skipped'
                ? 'Skipped'
                : `${lesson.readMinutes} min`}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    padding: 18,
    marginBottom: 12,
  },
  cardLocked: { opacity: 0.6 },
  topRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  title: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 20,
    lineHeight: 32,
    color: colors.textPrimary,
  },
  summary: {
    fontFamily: fonts.text,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 12,
  },
  badge: {
    backgroundColor: colors.accentSurface,
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    fontFamily: fonts.textBold,
    fontSize: 12,
    letterSpacing: 1,
    color: colors.accent,
  },
  meta: {
    fontFamily: fonts.textBold,
    fontSize: 14,
    color: colors.textSecondary,
  },
});