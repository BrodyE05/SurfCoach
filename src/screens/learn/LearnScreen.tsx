// src/screens/learn/LearnScreen.tsx
// The list of lessons, grouped by topic, filtered by skill level.

import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, SectionList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { lightColors as colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { useAuth } from '../../context/AuthContext';
import { ApiError } from '../../services/api';
import { getProfile, Profile } from '../../services/profile';
import { getLessons, LessonSummary } from '../../services/lessons';
import { groupByTopic, TOPIC_LABELS } from '../../utils/topics';
import { Button, SkillDropdown, SkillFilter } from '../../ui';
import type { RootStackParamList } from '../../navigation/RootNavigator';
import LessonCard from './components/LessonCard';

type ErrorKind = 'no-profile' | 'offline' | 'other';

const ERROR_MESSAGES: Record<ErrorKind, string> = {
  'no-profile': 'Complete your profile to see lessons.',
  offline: "Can't reach the server.",
  other: 'Something went wrong loading lessons.',
};

export default function LearnScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { session, signOut } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [lessons, setLessons] = useState<LessonSummary[]>([]);
  // null means "use my saved skill". Once the user picks something it sticks.
  const [choice, setChoice] = useState<SkillFilter | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ErrorKind | null>(null);

  const token = session?.token;

  // Runs every time the tab is focused, so finished lessons and a changed
  // skill level show up.
  const load = useCallback(async () => {
    if (!token) return;
    try {
      const prof = await getProfile(token);
      setProfile(prof);
      if (!prof) {
        setError('no-profile');
        return;
      }
      setLessons(await getLessons(token));
      setError(null);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        signOut();
        return;
      }
      setError(e instanceof ApiError && e.status === 0 ? 'offline' : 'other');
    } finally {
      setLoading(false);
    }
  }, [token, signOut]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const retry = () => {
    setError(null);
    setLoading(true);
    load();
  };

  const openLesson = (lesson: LessonSummary) => {
    if (lesson.locked) {
      Alert.alert(
        'Learn the basics first',
        'To open this lesson, change your skill level in Profile.',
      );
      return;
    }
    navigation.navigate('Lesson', { slug: lesson.slug });
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={colors.accent} />
      </SafeAreaView>
    );
  }

  if (error || !profile) {
    const kind: ErrorKind = error ?? 'other';
    return (
      <SafeAreaView style={[styles.container, styles.centered]}>
        <Text style={styles.message}>{ERROR_MESSAGES[kind]}</Text>
        {kind !== 'no-profile' && (
          <View style={styles.retry}>
            <Button label="Try again" onPress={retry} />
          </View>
        )}
      </SafeAreaView>
    );
  }

  const filter: SkillFilter = choice ?? profile.skill;
  const shown = filter === 'all' ? lessons : lessons.filter((l) => l.skillLevel === filter);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Learn</Text>
        <View style={styles.subRow}>
          <Text style={styles.subtitle}>One lesson at a time</Text>
          <SkillDropdown
            title="Show lessons for"
            value={filter}
            mySkill={profile.skill}
            onChange={setChoice}
          />
        </View>
      </View>

      <SectionList
        sections={groupByTopic(shown)}
        keyExtractor={(l) => l.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        stickySectionHeadersEnabled={false}
        renderSectionHeader={({ section }) => (
          <Text style={styles.topic}>{TOPIC_LABELS[section.topic]}</Text>
        )}
        renderItem={({ item }) => <LessonCard lesson={item} onPress={() => openLesson(item)} />}
        ListEmptyComponent={
          <Text style={styles.message}>No lessons for this level yet. Try All levels.</Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  centered: { alignItems: 'center', justifyContent: 'center', padding: 24 },

  header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 6 },
  title: {
    fontFamily: fonts.display,
    fontSize: 34,
    lineHeight: 54,
    color: colors.textPrimary,
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  subtitle: {
    flex: 1,
    fontFamily: fonts.text,
    fontSize: 16,
    color: colors.textSecondary,
  },

  listContent: { paddingHorizontal: 16, paddingBottom: 24 },
  topic: {
    fontFamily: fonts.body,
    fontSize: 22,
    lineHeight: 36,
    color: colors.textPrimary,
    marginTop: 8,
    marginBottom: 8,
  },

  message: {
    fontFamily: fonts.text,
    fontSize: 18,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 12,
  },
  retry: { marginTop: 20, alignSelf: 'stretch' },
});