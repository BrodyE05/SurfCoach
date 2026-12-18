// src/screens/auth/ResetPasswordScreen.tsx
// Step 2 of "forgot password": the 6-digit code from the email plus a new
// password. On success the person goes back to Login with the new password.

import React, { useState } from 'react';
import {
  Alert, View, Text, TextInput, StyleSheet, ScrollView, Keyboard,
  TouchableWithoutFeedback, TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../navigation/RootNavigator';
import { Button } from '../../ui';
import { lightColors as colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { requestPasswordReset, resetPassword } from '../../services/auth';
import { PASSWORD_HINT, passwordProblem } from '../../utils/validation';

type Props = NativeStackScreenProps<RootStackParamList, 'ResetPassword'>;

export default function ResetPasswordScreen({ navigation, route }: Props) {
  const { email } = route.params;
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const handleReset = async () => {
    if (!/^[0-9]{6}$/.test(code)) {
      setError('Enter the 6-digit code from the email.');
      return;
    }
    const problem = passwordProblem(password);
    if (problem) {
      setError(problem);
      return;
    }
    if (password !== confirm) {
      setError('Those passwords do not match.');
      return;
    }
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      await resetPassword(email, code, password);
      Alert.alert(
        'Password updated',
        'Log in with your new password.',
        [{ text: 'OK', onPress: () => navigation.navigate('Login') }],
        { cancelable: false },
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError(null);
    setNotice(null);
    setResending(true);
    try {
      await requestPasswordReset(email);
      setNotice('A new code is on its way. The old one no longer works.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
    } finally {
      setResending(false);
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <SafeAreaView style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>Enter your code</Text>
          <Text style={styles.subtitle}>
            If {email} has an account, we sent it a 6-digit code. It expires in 15 minutes.
          </Text>

          <Text style={styles.label}>6-digit code</Text>
          <TextInput
            style={[styles.input, styles.codeInput]}
            value={code}
            onChangeText={(text) => setCode(text.replace(/[^0-9]/g, '').slice(0, 6))}
            placeholder="123456"
            placeholderTextColor={colors.textSecondary}
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            autoComplete="one-time-code"
            maxLength={6}
          />

          <Text style={styles.label}>New password</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="New password"
            placeholderTextColor={colors.textSecondary}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Text style={styles.hint}>{PASSWORD_HINT}</Text>

          <Text style={styles.label}>Confirm new password</Text>
          <TextInput
            style={styles.input}
            value={confirm}
            onChangeText={setConfirm}
            placeholder="Confirm new password"
            placeholderTextColor={colors.textSecondary}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
          />

          {error && <Text style={styles.error}>{error}</Text>}
          {notice && <Text style={styles.notice}>{notice}</Text>}

          <View style={styles.buttonWrap}>
            <Button label="Reset Password" onPress={handleReset} loading={loading} />
          </View>

          <TouchableOpacity
            onPress={handleResend}
            disabled={resending}
            style={styles.linkWrap}
          >
            <Text style={styles.linkBold}>
              {resending ? 'Sending...' : 'Send a new code'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.linkWrap}>
            <Text style={styles.linkBold}>Back to log in</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 24, paddingTop: 48 },
  title: { fontFamily: fonts.display, fontSize: 34, lineHeight: 48, color: colors.textPrimary, marginBottom: 8 },
  subtitle: { fontFamily: fonts.text, fontSize: 16, color: colors.textSecondary, marginBottom: 32 },
  label: { fontFamily: fonts.text, fontSize: 14, color: colors.textPrimary, marginBottom: 6 },
  input: {
    fontFamily: fonts.text, fontSize: 16, color: colors.textPrimary,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, marginBottom: 20,
  },
  codeInput: { fontSize: 24, letterSpacing: 8, textAlign: 'center' },
  hint: {
    fontFamily: fonts.text, fontSize: 13, lineHeight: 18, color: colors.textSecondary,
    marginTop: -12, marginBottom: 20,
  },
  error: { fontFamily: fonts.text, fontSize: 14, color: colors.error, marginBottom: 16 },
  notice: { fontFamily: fonts.text, fontSize: 14, color: colors.textPrimary, marginBottom: 16 },
  buttonWrap: { marginTop: 8 },
  linkWrap: { alignItems: 'center', marginTop: 24 },
  linkBold: { fontFamily: fonts.textBold, fontSize: 14, color: colors.accent },
});