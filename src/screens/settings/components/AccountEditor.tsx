// Email and password changes. Name and region stay on ProfileEditor.

import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput } from 'react-native';
import { lightColors as colors } from '../../../theme/colors';
import { fonts } from '../../../theme/typography';
import { changeEmail, changePassword } from '../../../services/user';
import { EMAIL_PATTERN, PASSWORD_HINT, passwordProblem } from '../../../utils/validation';
import EditSheet from '../../profile/components/EditSheet';

export type AccountField = 'email' | 'password';

interface AccountEditorProps {
  field: AccountField | null;
  email: string;
  token: string;
  onClose: () => void;
  onSaved: () => void;
}

export default function AccountEditor({
  field,
  email,
  token,
  onClose,
  onSaved,
}: AccountEditorProps) {
  const [nextEmail, setNextEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [nextPassword, setNextPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (field === null) return;
    setNextEmail('');
    setCurrentPassword('');
    setNextPassword('');
    setConfirmPassword('');
    setError(null);
  }, [field]);

  const canSave =
    field === 'email'
      ? nextEmail.trim() !== '' && currentPassword !== ''
      : currentPassword !== '' && nextPassword !== '' && confirmPassword !== '';

  const handleSave = async () => {
    if (field === null) return;

    const trimmedEmail = nextEmail.trim();
    if (field === 'email') {
      if (!EMAIL_PATTERN.test(trimmedEmail)) {
        setError('Enter a valid email address.');
        return;
      }
      if (trimmedEmail.toLowerCase() === email.toLowerCase()) {
        setError('That is already your email.');
        return;
      }
      if (currentPassword === '') {
        setError('Enter your current password.');
        return;
      }
    } else {
      if (currentPassword === '') {
        setError('Enter your current password.');
        return;
      }
      const problem = passwordProblem(nextPassword);
      if (problem) {
        setError(problem);
        return;
      }
      if (nextPassword !== confirmPassword) {
        setError('Those new passwords do not match.');
        return;
      }
      if (nextPassword === currentPassword) {
        setError('Choose a password different from your current one.');
        return;
      }
    }

    setError(null);
    setSaving(true);
    try {
      if (field === 'email') {
        await changeEmail(token, trimmedEmail, currentPassword);
      } else {
        await changePassword(token, currentPassword, nextPassword);
      }
      onSaved();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <EditSheet
      visible={field !== null}
      title={field === 'password' ? 'Change password' : 'Change email'}
      onClose={onClose}
      onSave={handleSave}
      saving={saving}
      canSave={canSave}
      error={error}
    >
      {field === 'email' && (
        <>
          <TextInput
            value={nextEmail}
            onChangeText={setNextEmail}
            placeholder="you@example.com"
            placeholderTextColor={colors.textSecondary}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.input}
          />
          <TextInput
            value={currentPassword}
            onChangeText={setCurrentPassword}
            placeholder="Current password"
            placeholderTextColor={colors.textSecondary}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.input}
          />
        </>
      )}

      {field === 'password' && (
        <>
          <TextInput
            value={currentPassword}
            onChangeText={setCurrentPassword}
            placeholder="Current password"
            placeholderTextColor={colors.textSecondary}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.input}
          />
          <TextInput
            value={nextPassword}
            onChangeText={setNextPassword}
            placeholder="New password"
            placeholderTextColor={colors.textSecondary}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.input}
          />
          <Text style={styles.hint}>{PASSWORD_HINT}</Text>
          <TextInput
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Confirm new password"
            placeholderTextColor={colors.textSecondary}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.input}
          />
        </>
      )}
    </EditSheet>
  );
}

const styles = StyleSheet.create({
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
  hint: {
    fontFamily: fonts.text,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
    marginTop: -8,
    marginBottom: 16,
  },
});
