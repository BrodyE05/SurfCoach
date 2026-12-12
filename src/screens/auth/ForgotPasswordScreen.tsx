// src/screens/auth/ForgotPasswordScreen.tsx
// Asks for an email and requests a reset link. Always shows the same
// confirmation so it never reveals which emails have accounts.

import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, Keyboard,
  TouchableWithoutFeedback, TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../navigation/RootNavigator';
import { Button } from '../../ui';
import { lightColors as colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { requestPasswordReset } from '../../services/auth';

type Props = NativeStackScreenProps<RootStackParamList, 'ForgotPassword'>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPasswordScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false); // true after the request is made

  const handleSend = async () => {
    if (!EMAIL_PATTERN.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await requestPasswordReset(email.trim());
      setSent(true);
    } catch {
      setError('Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.title}>Reset password</Text>
          <Text style={styles.subtitle}>
            Enter your email and we'll send you a link to reset your password.
          </Text>

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            placeholderTextColor={colors.textSecondary}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          {error && <Text style={styles.error}>{error}</Text>}
          {sent && (
            <Text style={styles.success}>
              If an account exists for that email, a reset link is on its way.
            </Text>
          )}

          <View style={styles.buttonWrap}>
            <Button label="Send Reset Link" onPress={handleSend} loading={loading} />
          </View>

          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backWrap}>
            <Text style={styles.linkBold}>Back to log in</Text>
          </TouchableOpacity>
        </View>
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
  error: { fontFamily: fonts.text, fontSize: 14, color: colors.error, marginBottom: 16 },
  success: { fontFamily: fonts.text, fontSize: 14, color: colors.textPrimary, marginBottom: 16 },
  buttonWrap: { marginTop: 8 },
  backWrap: { alignItems: 'center', marginTop: 24 },
  linkBold: { fontFamily: fonts.textBold, fontSize: 14, color: colors.accent },
});