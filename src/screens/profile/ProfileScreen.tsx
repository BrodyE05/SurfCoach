import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { lightColors as colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { useAuth } from '../../context/AuthContext';
import { ApiError } from '../../services/api';
import { getProfile, Profile } from '../../services/profile';
import { formatHeight, formatWeight, formatSkill } from '../../utils/profile';
import { Button } from '../../ui';

type ErrorKind = 'offline' | 'other';

const ERROR_MESSAGES: Record<ErrorKind, string> = {
  offline: "Can't reach the server.",
  other: 'Something went wrong loading your profile.',
};

type RowProps = { label: string; value: string; last?: boolean };

function Row({ label, value, last }: RowProps) {
  return (
    <View style={[styles.row, !last && styles.rowDivider]}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

export default function ProfileScreen() {
  const { session, signOut } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ErrorKind | null>(null);

  const token = session?.token;

  const load = useCallback(async () => {
    if (!token) return;
    try {
      setProfile(await getProfile(token));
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

  // Refetch whenever the tab comes into focus
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const retry = () => {
    setLoading(true);
    load();
  };

  const confirmLogOut = () => {
    Alert.alert('Log out?', "You'll need to sign in again.", [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log Out', style: 'destructive', onPress: signOut },
    ]);
  };

  let content: React.ReactNode;

  if (loading) {
    content = (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  } else if (error) {
    content = (
      <View style={styles.centered}>
        <Text style={styles.message}>{ERROR_MESSAGES[error]}</Text>
        <View style={styles.retry}>
          <Button label="Try again" onPress={retry} />
        </View>
      </View>
    );
  } else if (!profile) {
    content = (
      <View style={styles.centered}>
        <Text style={styles.message}>No profile saved yet</Text>
      </View>
    );
  } else {
    content = (
      <View style={styles.body}>
        <Text style={styles.subtitle}>
          This is what we use to recommend your gear
        </Text>
        <View style={styles.card}>
          <Row label="Height" value={formatHeight(profile.heightCm)} />
          <Row label="Weight" value={formatWeight(profile.weightKg)} />
          <Row label="Skill level" value={formatSkill(profile.skill)} />
          <Row label="Region" value={profile.region} last />
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Profile</Text>
      </View>

      <View style={styles.content}>{content}</View>

      <View style={styles.bottom}>
        <Button label="Log Out" onPress={confirmLogOut} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },

  header: { paddingHorizontal: 20, paddingTop: 8 },
  title: {
    fontFamily: fonts.display,
    fontSize: 34,
    lineHeight: 48,
    color: colors.textPrimary,
  },

  content: { flex: 1 },
  body: { paddingHorizontal: 20, paddingTop: 8 },
  subtitle: {
    fontFamily: fonts.text,
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: 16,
  },

  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingHorizontal: 18,
  },
  row: { paddingVertical: 16 },
  rowDivider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  rowLabel: {
    fontFamily: fonts.text,
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  rowValue: {
    fontFamily: fonts.body,
    fontSize: 24,
    color: colors.textPrimary,
  },

  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  message: {
    fontFamily: fonts.text,
    fontSize: 18,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  retry: { marginTop: 20, alignSelf: 'stretch' },

  bottom: { paddingHorizontal: 20, paddingBottom: 16 },
});