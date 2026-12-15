import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { lightColors as colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { useAuth } from '../../context/AuthContext';
import { ApiError } from '../../services/api';
import { getMe, User } from '../../services/user';
import { getProfile, Profile } from '../../services/profile';
import {
  formatHeight,
  formatWeight,
  formatSkill,
  getInitials,
} from '../../utils/profile';
import { Button } from '../../ui';
import ProfileEditor, { EditableField } from './components/ProfileEditor';

type ErrorKind = 'offline' | 'other';

const ERROR_MESSAGES: Record<ErrorKind, string> = {
  offline: "Can't reach the server.",
  other: 'Something went wrong loading your profile.',
};

type StatTileProps = {
  label: string;
  value: string;
  sub?: string;
  onPress: () => void;
};

function StatTile({ label, value, sub, onPress }: StatTileProps) {
  return (
    <TouchableOpacity style={styles.tile} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.tileTop}>
        <Text style={styles.tileLabel}>{label}</Text>
        <Text style={styles.tileValue} numberOfLines={1} adjustsFontSizeToFit>
          {value}
        </Text>
        {sub ? <Text style={styles.tileSub}>{sub}</Text> : null}
      </View>
      <Text style={styles.tileAction}>Change</Text>
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const { session, signOut } = useAuth();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ErrorKind | null>(null);
  const [editing, setEditing] = useState<EditableField | null>(null);

  const token = session?.token;

  const load = useCallback(async () => {
    if (!token) return;
    try {
      // Account info (users table) and surf stats (profiles table), in parallel
      const [me, prof] = await Promise.all([getMe(token), getProfile(token)]);
      setUser(me);
      setProfile(prof);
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

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={colors.accent} />
      </SafeAreaView>
    );
  }

  if (error || !user) {
    return (
      <SafeAreaView style={[styles.container, styles.centered]}>
        <Text style={styles.message}>{ERROR_MESSAGES[error ?? 'other']}</Text>
        <View style={styles.retry}>
          <Button label="Try again" onPress={retry} />
        </View>
        {/* Still lets the user log out while the API is unreachable */}
        <TouchableOpacity onPress={confirmLogOut} style={styles.fallbackLogOut}>
          <Text style={styles.fallbackLogOutText}>Log Out</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Profile</Text>

        {/* Identity: avatar; name, Change button, then region + skill bubble below */}
        <View style={styles.identity}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials(user.name)}</Text>
          </View>
          <View style={styles.identityText}>
            <Text style={styles.name} numberOfLines={1}>
              {user.name}
            </Text>
            <TouchableOpacity
              style={styles.changeTap}
              onPress={() => setEditing('name')}
              activeOpacity={0.7}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Text style={styles.changeLink}>Change</Text>
            </TouchableOpacity>
            {profile && (
              <View style={styles.metaRow}>
                <TouchableOpacity
                  style={styles.regionTap}
                  onPress={() => setEditing('region')}
                  activeOpacity={0.7}
                >
                  <Text style={styles.region} numberOfLines={1}>
                    {profile.region}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.badge}
                  onPress={() => setEditing('skill')}
                  activeOpacity={0.7}
                >
                  <Text style={styles.badgeText}>
                    {profile.skill.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>

        {/* Stats card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Your stats</Text>
          {profile ? (
            <View style={styles.tilesRow}>
              <StatTile
                label="Height"
                value={formatHeight(profile.heightCm).primary}
                sub={formatHeight(profile.heightCm).secondary}
                onPress={() => setEditing('height')}
              />
              <StatTile
                label="Weight"
                value={formatWeight(profile.weightKg).primary}
                sub={formatWeight(profile.weightKg).secondary}
                onPress={() => setEditing('weight')}
              />
              <StatTile
                label="Skill"
                value={formatSkill(profile.skill)}
                onPress={() => setEditing('skill')}
              />
            </View>
          ) : (
            <Text style={styles.message}>No profile saved yet.</Text>
          )}
        </View>

        <View style={styles.logOutWrap}>
          <Button label="Log Out" variant="danger" onPress={confirmLogOut} />
        </View>
      </ScrollView>

      {profile && token && (
        <ProfileEditor
          field={editing}
          user={user}
          profile={profile}
          token={token}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24 },
  centered: { alignItems: 'center', justifyContent: 'center', padding: 24 },

  title: {
    fontFamily: fonts.display,
    fontSize: 34,
    lineHeight: 48,
    color: colors.textPrimary,
    marginBottom: 8,
  },

  identity: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  avatar: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: colors.accentSurface,
    borderWidth: 2,
    borderColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  avatarText: {
    fontFamily: fonts.body,
    fontSize: 36,
    lineHeight: 52,
    color: colors.accent,
  },
  identityText: { flex: 1 },
  name: {
    fontFamily: fonts.body,
    fontSize: 26,
    lineHeight: 38,
    color: colors.textPrimary,
  },
  changeTap: { alignSelf: 'flex-start' },
  changeLink: {
    fontFamily: fonts.textBold,
    fontSize: 11,
    letterSpacing: 1,
    color: colors.accent,
    textTransform: 'uppercase',
  },
  // Holds the region and the skill bubble so they sit side by side
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
  },
  regionTap: { flexShrink: 1 },
  region: {
    fontFamily: fonts.textBold,
    fontSize: 17,
    color: colors.textSecondary,
  },
  badge: {
    flexShrink: 0,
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

  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
  },
  cardTitle: {
    fontFamily: fonts.body,
    fontSize: 20,
    lineHeight: 28,
    color: colors.textPrimary,
    marginBottom: 14,
  },

  tilesRow: { flexDirection: 'row', gap: 10 },
  tile: {
    flex: 1,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tileTop: { alignItems: 'center' },
  tileLabel: {
    fontFamily: fonts.text,
    fontSize: 12,
    letterSpacing: 1,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  tileValue: {
    fontFamily: fonts.body,
    fontSize: 22,
    lineHeight: 30,
    color: colors.textPrimary,
  },
  tileSub: {
    fontFamily: fonts.text,
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  tileAction: {
    fontFamily: fonts.textBold,
    fontSize: 11,
    letterSpacing: 1,
    color: colors.accent,
    textTransform: 'uppercase',
    marginTop: 10,
  },

  logOutWrap: { marginTop: 8 },

  message: {
    fontFamily: fonts.text,
    fontSize: 18,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  retry: { marginTop: 20, alignSelf: 'stretch' },
  fallbackLogOut: { marginTop: 20, padding: 8 },
  fallbackLogOutText: {
    fontFamily: fonts.textBold,
    fontSize: 14,
    color: colors.accent,
  },
});