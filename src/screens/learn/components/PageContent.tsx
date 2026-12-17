// src/screens/learn/components/PageContent.tsx
// One page of a lesson: its heading, text blocks and video cards.

import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { lightColors as colors } from '../../../theme/colors';
import { fonts } from '../../../theme/typography';
import { Block, LessonPage } from '../../../services/lessons';
import BulletList from './BulletList';
import VideoCard from './VideoCard';

function BlockView({ block }: { block: Block }) {
  if (block.type === 'bullets') return <BulletList items={block.items} />;
  if (block.type === 'paragraph') return <Text style={styles.paragraph}>{block.text}</Text>;

  const warning = block.type === 'warning';
  return (
    <View style={[styles.callout, warning && styles.calloutWarning]}>
      <Text style={[styles.calloutLabel, warning && styles.calloutLabelWarning]}>
        {warning ? 'WATCH OUT' : 'TIP'}
      </Text>
      <Text style={styles.calloutText}>{block.text}</Text>
    </View>
  );
}

export default function PageContent({ page, width }: { page: LessonPage; width: number }) {
  return (
    <ScrollView style={{ width }} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{page.title}</Text>
      {page.blocks.map((block, i) => (
        <BlockView key={i} block={block} />
      ))}
      {page.videos.map((video) => (
        <VideoCard key={video.url} video={video} />
      ))}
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
  paragraph: {
    fontFamily: fonts.text,
    fontSize: 17,
    lineHeight: 26,
    color: colors.textPrimary,
    marginBottom: 14,
  },
  callout: {
    backgroundColor: colors.accentSurface,
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
  },
  calloutWarning: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.error,
  },
  calloutLabel: {
    fontFamily: fonts.textBold,
    fontSize: 13,
    letterSpacing: 1.5,
    color: colors.accent,
    marginBottom: 4,
  },
  calloutLabelWarning: { color: colors.error },
  calloutText: {
    fontFamily: fonts.text,
    fontSize: 16,
    lineHeight: 24,
    color: colors.textPrimary,
  },
});