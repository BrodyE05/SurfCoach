// src/screens/learn/LessonScreen.tsx
// Reads one lesson like a book: Back / Next or swipe, ending on the recap.

import React, { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { lightColors as colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { useAuth } from '../../context/AuthContext';
import { ApiError } from '../../services/api';
import { getLesson, Lesson, markLessonDone, skipLesson } from '../../services/lessons';
import { TOPIC_LABELS } from '../../utils/topics';
import { Button, ProgressBar } from '../../ui';
import type { RootStackParamList } from '../../navigation/RootNavigator';
import LessonCover from './components/LessonCover';
import PageContent from './components/PageContent';
import RecapPage from './components/RecapPage';

type Props = NativeStackScreenProps<RootStackParamList, 'Lesson'>;

export default function LessonScreen({ route, navigation }: Props) {
  const { slug } = route.params;
  const { session, signOut } = useAuth();
  const { width } = useWindowDimensions();
  const listRef = useRef<FlatList>(null);

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Only matters for lessons that can be skipped: true after "Start lesson".
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [saving, setSaving] = useState(false);

  const token = session?.token;

  const load = useCallback(async () => {
    if (!token) return;
    try {
      setLesson(await getLesson(token, slug));
      setError(null);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        signOut();
        return;
      }
      // The API's own message covers a locked or missing lesson.
      setError(e instanceof ApiError ? e.message : 'Something went wrong loading this lesson.');
    }
  }, [token, slug, signOut]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const close = () => navigation.goBack();

  // Mark as done and Skip both save, then return to the list.
  const save = async (action: typeof markLessonDone) => {
    if (!token) return;
    setSaving(true);
    try {
      await action(token, slug);
      close();
    } catch (e) {
      setSaving(false);
      if (e instanceof ApiError && e.status === 401) {
        signOut();
        return;
      }
      Alert.alert(
        "Couldn't save your progress",
        e instanceof ApiError ? e.message : 'Try again.',
      );
    }
  };

  const goTo = (next: number) => {
    listRef.current?.scrollToIndex({ index: next, animated: true });
    setIndex(next);
  };

  const onSwipeEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setIndex(Math.round(e.nativeEvent.contentOffset.x / width));
  };

  const closeButton = (
    <TouchableOpacity
      style={styles.closeButton}
      onPress={close}
      activeOpacity={0.7}
      accessibilityLabel="Close lesson"
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
    >
      <Ionicons name="close" size={22} color={colors.textSecondary} />
    </TouchableOpacity>
  );

  if (!lesson) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>{closeButton}</View>
        <View style={styles.centered}>
          {error ? (
            <>
              <Text style={styles.message}>{error}</Text>
              <View style={styles.retry}>
                <Button label="Try again" onPress={load} />
              </View>
            </>
          ) : (
            <ActivityIndicator size="large" color={colors.accent} />
          )}
        </View>
      </SafeAreaView>
    );
  }

  if (lesson.canSkip && !started) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>{closeButton}</View>
        <LessonCover
          lesson={lesson}
          saving={saving}
          onStart={() => setStarted(true)}
          onSkip={() => save(skipLesson)}
        />
      </SafeAreaView>
    );
  }

  // The lesson's pages, plus the recap page at the end (null).
  const pages = [...lesson.pages, null];
  const onRecap = index === pages.length - 1;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        {closeButton}
        <Text style={styles.topic}>{TOPIC_LABELS[lesson.topic]}</Text>
        <Text style={styles.counter}>
          {index + 1} / {pages.length}
        </Text>
      </View>
      <ProgressBar total={pages.length} current={index + 1} />

      <FlatList
        ref={listRef}
        style={styles.pages}
        data={pages}
        keyExtractor={(page) => (page ? String(page.position) : 'recap')}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        initialNumToRender={1}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        onMomentumScrollEnd={onSwipeEnd}
        renderItem={({ item }) =>
          item ? (
            <PageContent page={item} width={width} />
          ) : (
            <RecapPage
              width={width}
              keyPoints={lesson.keyPoints}
              alreadyRead={lesson.howCompleted === 'read'}
              saving={saving}
              onMarkDone={() => save(markLessonDone)}
              onClose={close}
            />
          )
        }
      />

      <View style={styles.footer}>
        <View style={styles.footerButton}>
          <Button
            label="Back"
            variant="secondary"
            disabled={index === 0}
            onPress={() => goTo(index - 1)}
          />
        </View>
        <View style={styles.footerButton}>
          <Button label="Next" disabled={onRecap} onPress={() => goTo(index + 1)} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 14,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topic: {
    flex: 1,
    fontFamily: fonts.textBold,
    fontSize: 14,
    color: colors.textSecondary,
  },
  counter: {
    fontFamily: fonts.textBold,
    fontSize: 14,
    color: colors.textSecondary,
  },

  pages: { flex: 1 },
  footer: { flexDirection: 'row', gap: 12, paddingHorizontal: 20, paddingVertical: 12 },
  footerButton: { flex: 1 },

  message: {
    fontFamily: fonts.text,
    fontSize: 18,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  retry: { marginTop: 20, alignSelf: 'stretch' },
});