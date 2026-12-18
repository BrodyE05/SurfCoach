// Asks for the password, then permanently deletes the account and signs out.

import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput } from 'react-native';
import { lightColors as colors } from '../../../theme/colors';
import { fonts } from '../../../theme/typography';
import { useAuth } from '../../../context/AuthContext';
import { ApiError } from '../../../services/api';
import { deleteAccount } from '../../../services/user';
import EditSheet from '../../profile/components/EditSheet';

interface DeleteAccountSheetProps {
  visible: boolean;
  token: string;
  onClose: () => void;
}

export default function DeleteAccountSheet({
  visible,
  token,
  onClose,
}: DeleteAccountSheetProps) {
  const { signOut } = useAuth();
  const [password, setPassword] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Start empty every time the sheet opens.
  useEffect(() => {
    if (!visible) return;
    setPassword('');
    setError(null);
  }, [visible]);

  const handleDelete = async () => {
    setError(null);
    setDeleting(true);
    try {
      await deleteAccount(token, password);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        signOut(); // the login had already expired
        return;
      }
      setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
      setDeleting(false);
      return;
    }
    // The account is gone, so leave. The app swaps back to the login screens.
    await signOut();
  };

  return (
    <EditSheet
      visible={visible}
      title="Delete account"
      onClose={onClose}
      onSave={handleDelete}
      saving={deleting}
      canSave={password !== ''}
      error={error}
      saveLabel="Delete account"
      saveVariant="danger"
    >
      <Text style={styles.warning}>
        This permanently deletes your account, your profile and your lesson progress.
        It cannot be undone. Enter your password to confirm.
      </Text>
      <TextInput
        value={password}
        onChangeText={setPassword}
        placeholder="Password"
        placeholderTextColor={colors.textSecondary}
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
        style={styles.input}
      />
    </EditSheet>
  );
}

const styles = StyleSheet.create({
  warning: {
    fontFamily: fonts.text,
    fontSize: 16,
    lineHeight: 22,
    color: colors.textSecondary,
    marginBottom: 16,
  },
  input: {
    width: '100%',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    fontSize: 20,
    fontFamily: fonts.text,
    color: colors.textPrimary,
    marginBottom: 16,
  },
});