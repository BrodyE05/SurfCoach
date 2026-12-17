// src/screens/learn/components/RecapPage.tsx
// The last page of every lesson: the key points and "Mark as done".

import React from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { lightColors as colors } from '../../../theme/colors';
import { fonts } from '../../../theme/typography';
import { Button } from '../../../ui';
import BulletList from './BulletList';

type Props = {
  width: number;
  keyPoints: string[];
  // True once this lesson has been read to the end before.
  alreadyRead: boolean;
  saving: boolean;
  onMarkDone: () => void;
  onClose: () => void;
};

export default function RecapPage({
  width,
  keyPoints,
  alreadyRead,
  saving,
  onMarkDone,
  onClose,
}: Props) {
  return (
    <ScrollView style={{ width }} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Recap</Text>
      <BulletList items={keyPoints} />

      {alreadyRead ? (
        <>
          <Text style={styles.note}>You have finished this lesson.</Text>
          <Button label="Back to lessons" onPress={onClose} />
        </>
      ) : (
        <Button label="Mark as done" loading={saving} onPress={onMarkDone} />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingBottom: 24 },
  title: {
    fontFamily: fonts.display,
    fontSize: 26,
    lineHeight: 42,
    color: colors.textPrimary,
    marginBottom: 12,
  },
  note: {
    fontFamily: fonts.text,
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 12,
  },
});