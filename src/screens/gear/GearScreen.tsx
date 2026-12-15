import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { lightColors as colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { useAuth } from '../../context/AuthContext';
import { ApiError } from '../../services/api';
import {
  getGearRecommendation,
  GearOption,
  GearRecommendation,
} from '../../services/gear';
import { formatLengthRange, formatVolumeRange } from '../../utils/gear';
import { Button } from '../../ui';

type ErrorKind = 'no-profile' | 'offline' | 'other';

const ERROR_MESSAGES: Record<ErrorKind, string> = {
  'no-profile': 'Complete your profile to get gear recommendations.',
  offline: "Can't reach the server.",
  other: 'Something went wrong loading your gear.',
};

type OptionPageProps = {
  option: GearOption;
  width: number;
  index: number;
  total: number;
};

// One swipeable page: a grid of tiles for a single gear option
function OptionPage({ option, width, index, total }: OptionPageProps) {
  const { board, fins, leash } = option;
  const cordLabel = leash.cord === 'comp' ? 'Competition cord' : 'Standard cord';

  return (
    <View style={{ width }}>
      <ScrollView
        contentContainerStyle={styles.pageContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.optionLabel}>
          Option {index + 1} of {total}
        </Text>

        {/* Board tile (the big one) */}
        <View style={[styles.tile, styles.boardTile]}>
          <Text style={styles.tileLabel}>BOARD</Text>
          <Text style={styles.boardType}>{board.type}</Text>

          <View style={styles.statRow}>
            <View style={styles.stat}>
              <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
                {formatLengthRange(board.lengthIn)}
              </Text>
              <Text style={styles.statLabel}>Length</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
                {formatVolumeRange(board.volumeL)}
              </Text>
              <Text style={styles.statLabel}>Volume</Text>
            </View>
          </View>

          <Text style={styles.boardWhy}>{board.why}</Text>
        </View>

        {/* Fins and leash tiles, side by side */}
        <View style={styles.row}>
          <View style={[styles.tile, styles.halfTile]}>
            <Text style={styles.tileLabel}>FINS</Text>
            <Text style={styles.finsValue}>{fins.setup}</Text>
            <Text style={styles.why}>{fins.why}</Text>
          </View>

          <View style={[styles.tile, styles.halfTile]}>
            <Text style={styles.tileLabel}>LEASH</Text>
            <Text style={styles.leashValue}>{leash.lengthFt} ft</Text>
            <Text style={styles.cordLabel}>{cordLabel}</Text>
            <Text style={styles.why}>{leash.why}</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

export default function GearScreen() {
  const { session, signOut } = useAuth();
  const { width } = useWindowDimensions();

  const [data, setData] = useState<GearRecommendation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ErrorKind | null>(null);
  const [page, setPage] = useState(0);

  const token = session?.token;

  const load = useCallback(async () => {
    if (!token) return;
    try {
      const result = await getGearRecommendation(token);
      setData(result);
      setError(null);
    } catch (e) {
      setData(null);
      if (e instanceof ApiError) {
        if (e.status === 401) {
          signOut();
          return;
        }
        if (e.status === 404) {
          setError('no-profile');
          return;
        }
        if (e.status === 0) {
          setError('offline');
          return;
        }
      }
      setError('other');
    } finally {
      setLoading(false);
    }
  }, [token, signOut]);

  // Refetch whenever the tab comes into focus, so profile changes show up
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const retry = () => {
    setLoading(true);
    load();
  };

  const onSwipeEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setPage(Math.round(e.nativeEvent.contentOffset.x / width));
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={colors.accent} />
      </SafeAreaView>
    );
  }

  if (error || !data) {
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

  const skillLabel = data.skill.charAt(0).toUpperCase() + data.skill.slice(1);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Gear recommendation</Text>
        <Text style={styles.subtitle}>Based on your profile * {skillLabel}</Text>
      </View>

      <FlatList
        style={styles.list}
        data={data.options}
        keyExtractor={(o) => o.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onSwipeEnd}
        renderItem={({ item, index }) => (
          <OptionPage
            option={item}
            width={width}
            index={index}
            total={data.options.length}
          />
        )}
      />

      <View style={styles.dots}>
        {data.options.map((o, i) => (
          <View key={o.id} style={[styles.dot, i === page && styles.dotActive]} />
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  centered: { alignItems: 'center', justifyContent: 'center', padding: 24 },

  message: {
    fontFamily: fonts.text,
    fontSize: 18,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  retry: { marginTop: 20, alignSelf: 'stretch' },

  header: { paddingHorizontal: 20, paddingTop: 8 },
  title: {
    fontFamily: fonts.display,
    fontSize: 34,
    lineHeight: 48,
    color: colors.textPrimary,
  },
  subtitle: {
    fontFamily: fonts.text,
    fontSize: 16,
    color: colors.textSecondary,
  },

  list: { flex: 1, marginTop: 8 },
  pageContent: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 },
  optionLabel: {
    fontFamily: fonts.text,
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 10,
  },

  tile: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    padding: 18,
  },
  tileLabel: {
    fontFamily: fonts.text,
    fontSize: 13,
    letterSpacing: 1.5,
    color: colors.textSecondary,
    marginBottom: 6,
  },

  boardTile: {
    backgroundColor: colors.accentSurface,
    borderColor: colors.accent,
    marginBottom: 12,
  },
  boardType: {
    fontFamily: fonts.body,
    fontSize: 28,
    lineHeight: 42,
    color: colors.textPrimary,
    marginBottom: 14,
  },
  statRow: { flexDirection: 'row', gap: 12, marginBottom: 14 },
  stat: { flex: 1 },
  statValue: {
    fontFamily: fonts.body,
    fontSize: 28,
    lineHeight: 38,
    color: colors.accent,
  },
  statLabel: {
    fontFamily: fonts.text,
    fontSize: 14,
    color: colors.textSecondary,
  },
  boardWhy: {
    fontFamily: fonts.text,
    fontSize: 15,
    lineHeight: 21,
    color: colors.textPrimary,
  },

  row: { flexDirection: 'row', gap: 12 },
  halfTile: { flex: 1 },
  finsValue: {
    fontFamily: fonts.body,
    fontSize: 20,
    lineHeight: 28,
    color: colors.textPrimary,
    marginBottom: 8,
  },
  leashValue: {
    fontFamily: fonts.body,
    fontSize: 34,
    lineHeight: 46,
    color: colors.accent,
  },
  cordLabel: {
    fontFamily: fonts.text,
    fontSize: 15,
    color: colors.textPrimary,
    marginBottom: 8,
  },
  why: {
    fontFamily: fonts.text,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
  },

  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.border,
  },
  dotActive: { backgroundColor: colors.accent },
});