// src/screens/auth/SignupScreen.tsx
// Creates an account (name, email + password). On success, goes to Onboarding.
// Font rule: Sedgwick for headings (fonts.display), buttons, and big numbers (fonts.body). Nunito for readable copy (fonts.text, fonts.textBold).

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Keyboard,
  TouchableWithoutFeedback,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../navigation/RootNavigator';
import { Button } from '../../ui';
import { lightColors as colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { signup } from '../../services/auth';
import { useAuth } from '../../context/AuthContext';
import { EMAIL_PATTERN, PASSWORD_HINT, passwordProblem } from '../../utils/validation';

type Props = NativeStackScreenProps<RootStackParamList, 'Signup'>;

export default function SignupScreen({ navigation }: Props) {
  // Controlled inputs: React state is the single source of truth for what's typed.
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();

  // Returns an error message, or null if the form is valid.
  const validate = (): string | null => {
    if (name.trim() === '') return 'Enter your name.';
    if (name.trim().length > 50) return 'Name must be 50 characters or fewer.';
    if (!EMAIL_PATTERN.test(email.trim())) return 'Enter a valid email address.';
    const passwordIssue = passwordProblem(password);
    if (passwordIssue) return passwordIssue;
    return null;
  };

  // Handles the signup process.
  const handleSignup = async () => {
    const problem = validate();
    if (problem) {
      setError(problem);
      return; // stop here; never call the service with bad input
    }

    setError(null);
    setLoading(true); // Button shows its loading state, blocking double taps
    try {
      const result = await signup(email.trim(), password, name.trim());
      await signIn({ userId: result.userId, token: result.token });
    } catch (e) {
      // The service throws Error('Email already in use') etc.
      setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
    } finally {
      // Runs whether it succeeded or failed.
      setLoading(false);
    }
  };

  return (
    // Tapping outside an input dismisses the keyboard (same pattern as Onboarding).
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <SafeAreaView style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>Create your account</Text>
          <Text style={styles.subtitle}>Sign up to get gear and spots matched to you</Text>
          
          <Text style={styles.label}>Name</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="What should we call you?"
            placeholderTextColor={colors.textSecondary}
            autoCapitalize="words"
            autoCorrect={false}
            maxLength={50}
          />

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

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={[styles.input, styles.passwordInput]}
            value={password}
            onChangeText={setPassword}
            placeholder="At least 8 characters"
            placeholderTextColor={colors.textSecondary}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Text style={styles.hint}>{PASSWORD_HINT}</Text>

          {/* Only rendered when there is an error message */}
          {error && <Text style={styles.error}>{error}</Text>}

          <View style={styles.buttonWrap}>
            <Button label="Sign Up" onPress={handleSignup} loading={loading} />
          </View>
          <View style={styles.switchRow}>
  <Text style={styles.switchText}>Already have an account? </Text>
  <TouchableOpacity onPress={() => navigation.navigate('Login')}>
    <Text style={styles.linkBold}>Log in</Text>
  </TouchableOpacity>
</View>
        </ScrollView>
      </SafeAreaView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 24, paddingTop: 48 },
  // Display font + lineHeight 48, per the font rule.
  title: {
    fontFamily: fonts.display,
    fontSize: 32,
    lineHeight: 48,
    color: colors.textPrimary,
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: fonts.text,
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: 32,
  },
  label: {
    fontFamily: fonts.text,
    fontSize: 14,
    color: colors.textPrimary,
    marginBottom: 6,
  },
  // TextInput does not inherit fonts, so fontFamily is set here explicitly.
  input: {
    fontFamily: fonts.text,
    fontSize: 16,
    color: colors.textPrimary,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 20,
  },
  passwordInput: { marginBottom: 8 },
  hint: {
    fontFamily: fonts.text,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
    marginBottom: 20,
  },
  error: {
    fontFamily: fonts.text,
    fontSize: 14,
    color: colors.error,
    marginBottom: 16,
  },
  buttonWrap: { marginTop: 8 },
  switchRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
switchText: { fontFamily: fonts.text, fontSize: 14, color: colors.textSecondary },
linkBold: { fontFamily: fonts.textBold, fontSize: 14, color: colors.accent },
});