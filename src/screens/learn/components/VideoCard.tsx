// src/screens/learn/components/VideoCard.tsx
// A video to watch. It opens in YouTube; there is no in-app player.

import React from 'react';
import { Alert, Linking, StyleSheet, Text, View } from 'react-native';
import { lightColors as colors } from '../../../theme/colors';
import { fonts } from '../../../theme/typography';
import { Video } from '../../../services/lessons';
import { Button } from '../../../ui';

export default function VideoCard({ video }: { video: Video }) {
  const watch = () => {
    Linking.openURL(video.url).catch(() =>
      Alert.alert("Couldn't open the video", 'Check your connection and try again.'),
    );
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{video.title}</Text>
      <Text style={styles.note}>{video.note}</Text>
      <Button label="Watch on YouTube" variant="secondary" onPress={watch} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
  },
  title: {
    fontFamily: fonts.textBold,
    fontSize: 16,
    lineHeight: 22,
    color: colors.textPrimary,
    marginBottom: 6,
  },
  note: {
    fontFamily: fonts.text,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
    marginBottom: 12,
  },
});