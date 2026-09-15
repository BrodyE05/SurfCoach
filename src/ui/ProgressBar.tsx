// src/ui/ProgressBar.tsx
//Used to create progress bar and is reusable across the UI implementation

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { lightColors as colors } from '../theme/colors';

interface ProgressBarProps {
  total: number;
  current: number; // This is where you are at on the progress bar
}

export default function ProgressBar({ total, current }: ProgressBarProps) {
  return (
    <View style={styles.row}>
      {Array.from({ length: total }, (_, i) => {
        const segmentIndex = i + 1;
        const isActive = segmentIndex === current;
        const isComplete = segmentIndex < current;
        return (
          <View
            key={i}
            style={[
              styles.segment,
              isActive && styles.segmentActive,
              isComplete && styles.segmentComplete,
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 24,
    marginBottom: 28,
  },
  segment: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
  },
  segmentActive: {
    flex: 2, // active segment is visually wider than the rest
    backgroundColor: colors.accent,
  },
  segmentComplete: {
    backgroundColor: colors.accent,
    opacity: 0.4,
  },
});