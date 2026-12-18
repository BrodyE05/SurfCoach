// src/screens/auth/ForgotPasswordScreen.tsx
// Step 1 of "forgot password": ask for the email, have the API send a 6-digit
// code, then move on to the screen where the code is entered. The API answers
// the same whether or not the email has an account, so this never reveals
// which emails do.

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
import { EMAIL_PATTERN } from '../../utils/validation';

type Props = NativeStackScreenProps<RootStackParamList, 'ForgotPassword'>;

export default function ForgotPasswordScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    const trimmed = email.trim();
    if (!EMAIL_PATTERN.test(trimmed)) {
      setError('Enter a valid email address.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await requestPasswordReset(trimmed);
      navigation.navigate('ResetPassword', { email: trimmed });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  };

  // For someone who already has a code, for example after closing the app.
  const handleHaveCode = () => {
    const trimmed = email.trim();
    if (!EMAIL_PATTERN.test(trimmed)) {
      setError('Enter the email the code was sent to.');
      return;
    }
    setError(null);
    navigation.navigate('ResetPassword', { email: trimmed });
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.title}>Reset password</Text>
          <Text style={styles.subtitle}>
            Enter your email and we'll send you a 6-digit code to reset your password.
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

          <View style={styles.buttonWrap}>
            <Button label="Send Code" onPress={handleSend} loading={loading} />
          </View>

          <TouchableOpacity onPress={handleHaveCode} style={styles.linkWrap}>
            <Text style={styles.linkBold}>I already have a code</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.linkWrap}>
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
  buttonWrap: { marginTop: 8 },
  linkWrap: { alignItems: 'center', marginTop: 24 },
  linkBold: { fontFamily: fonts.textBold, fontSize: 14, color: colors.accent },
});