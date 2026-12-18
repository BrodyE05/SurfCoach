import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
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
import { getMe, User } from '../../services/user';
import { getProfile, Profile } from '../../services/profile';
import { Button } from '../../ui';
import ProfileEditor from '../profile/components/ProfileEditor';
import AccountEditor, { AccountField } from './components/AccountEditor';
import DeleteAccountSheet from './components/DeleteAccountSheet';
import type { RootStackParamList } from '../../navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

type ErrorKind = 'offline' | 'other';

const ERROR_MESSAGES: Record<ErrorKind, string> = {
  offline: "Can't reach the server.",
  other: 'Something went wrong loading your settings.',
};

type Editing = 'name' | 'region' | AccountField | null;

type RowProps = {
  label: string;
  value: string;
  onPress: () => void;
  last?: boolean;
};

function SettingRow({ label, value, onPress, last = false }: RowProps) {
  return (
    <View style={[styles.row, !last && styles.rowBorder]}>
      <View style={styles.rowText}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowValue} numberOfLines={1}>
          {value}
        </Text>
      </View>
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.7}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Text style={styles.change}>Change</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function SettingsScreen({ navigation }: Props) {
  const { session, signOut } = useAuth();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ErrorKind | null>(null);
  const [editing, setEditing] = useState<Editing>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const token = session?.token;

  const load = useCallback(async () => {
    if (!token) return;
    try {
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

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const retry = () => {
    setLoading(true);
    load();
  };

  const closeAndReload = () => {
    setEditing(null);
    load();
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={colors.accent} />
      </SafeAreaView>
    );
  }

  if (error || !user || !token) {
    return (
      <SafeAreaView style={[styles.container, styles.centered]}>
        <Text style={styles.message}>{ERROR_MESSAGES[error ?? 'other']}</Text>
        <View style={styles.retry}>
          <Button label="Try again" onPress={retry} />
        </View>
      </SafeAreaView>
    );
  }

  const profileField = editing === 'name' || editing === 'region' ? editing : null;
  const accountField = editing === 'email' || editing === 'password' ? editing : null;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
            accessibilityLabel="Back"
          >
            <Ionicons name="chevron-back" size={22} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.title}>Settings</Text>
        </View>

        <View style={styles.card}>
          <SettingRow
            label="Name"
            value={user.name}
            onPress={() => profile && setEditing('name')}
          />
          <SettingRow
            label="Region"
            value={profile ? profile.region : 'Not set'}
            onPress={() => profile && setEditing('region')}
          />
          <SettingRow
            label="Email"
            value={user.email}
            onPress={() => setEditing('email')}
          />
          <SettingRow
            label="Password"
            value="••••••••"
            onPress={() => setEditing('password')}
            last
          />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          label="Delete account"
          variant="danger"
          onPress={() => setConfirmingDelete(true)}
        />
      </View>

      {profile && (
        <ProfileEditor
          field={profileField}
          user={user}
          profile={profile}
          token={token}
          onClose={() => setEditing(null)}
          onSaved={closeAndReload}
        />
      )}

      <AccountEditor
        field={accountField}
        email={user.email}
        token={token}
        onClose={() => setEditing(null)}
        onSaved={closeAndReload}
      />

      <DeleteAccountSheet
        visible={confirmingDelete}
        token={token}
        onClose={() => setConfirmingDelete(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24 },
  centered: { alignItems: 'center', justifyContent: 'center', padding: 24 },
  footer: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 },

  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  title: {
    flex: 1,
    fontFamily: fonts.display,
    fontSize: 34,
    lineHeight: 54,
    color: colors.textPrimary,
  },

  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingHorizontal: 18,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowText: { flex: 1, marginRight: 12 },
  rowLabel: {
    fontFamily: fonts.text,
    fontSize: 12,
    letterSpacing: 1,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  rowValue: {
    fontFamily: fonts.text,
    fontSize: 16,
    color: colors.textPrimary,
  },
  change: {
    fontFamily: fonts.textBold,
    fontSize: 11,
    letterSpacing: 1,
    color: colors.accent,
    textTransform: 'uppercase',
  },

  message: {
    fontFamily: fonts.text,
    fontSize: 18,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  retry: { marginTop: 20, alignSelf: 'stretch' },
});