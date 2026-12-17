// src/screens/learn/components/LessonCover.tsx
// First screen of a lesson below the user's level: read it, or skip it.

import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { lightColors as colors } from '../../../theme/colors';
import { fonts } from '../../../theme/typography';
import { Lesson } from '../../../services/lessons';
import { Button } from '../../../ui';

type Props = {
  lesson: Lesson;
  saving: boolean;
  onStart: () => void;
  onSkip: () => void;
};

export default function LessonCover({ lesson, saving, onStart, onSkip }: Props) {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.title}>{lesson.title}</Text>
      <Text style={styles.summary}>{lesson.summary}</Text>
      <Text style={styles.meta}>{lesson.readMinutes} min read</Text>

      <View style={styles.buttons}>
        <Button label="Start lesson" disabled={saving} onPress={onStart} />
        <Button
          label="Skip and mark as done"
          variant="secondary"
          loading={saving}
          onPress={onSkip}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  title: {
    fontFamily: fonts.display,
    fontSize: 30,
    lineHeight: 48,
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: 10,
  },
  summary: {
    fontFamily: fonts.text,
    fontSize: 17,
    lineHeight: 26,
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
  },
  meta: {
    fontFamily: fonts.textBold,
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 28,
  },
  buttons: { gap: 12 },
});