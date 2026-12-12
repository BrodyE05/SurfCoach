// src/screens/auth/LoginScreen.tsx
// Email + password login for existing accounts.

import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, ScrollView, Keyboard,
  TouchableWithoutFeedback, TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../navigation/RootNavigator';
import { Button } from '../../ui';
import { lightColors as colors } from '../../theme/colors';
import { fonts } from '../../theme/typography';
import { login } from '../../services/auth';
import { useAuth } from '../../context/AuthContext';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
  //Hooks and state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();

  const handleLogin = async () => {
    // Login only checks that both fields are filled. Format and length rules
    // belong to signup; here the server decides if the credentials are right.
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const result = await login(email.trim(), password);
      await signIn({ userId: result.userId, token: result.token });
      // No navigation call: signIn changes the session and the navigator swaps
      // to the logged-in screens on its own.
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
    } finally {
      setLoading(false);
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
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Log in to pick up where you left off.</Text>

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
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="Your password"
            placeholderTextColor={colors.textSecondary}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
          />

          <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')}>
            <Text style={styles.link}>Forgot password?</Text>
          </TouchableOpacity>

          {error && <Text style={styles.error}>{error}</Text>}

          <View style={styles.buttonWrap}>
            <Button label="Log In" onPress={handleLogin} loading={loading} />
          </View>

          <View style={styles.switchRow}>
            <Text style={styles.switchText}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
              <Text style={styles.linkBold}>Sign up</Text>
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
  title: { fontFamily: fonts.display, fontSize: 34, lineHeight: 48, color: colors.textPrimary, marginBottom: 8 },
  subtitle: { fontFamily: fonts.text, fontSize: 16, color: colors.textSecondary, marginBottom: 32 },
  label: { fontFamily: fonts.text, fontSize: 14, color: colors.textPrimary, marginBottom: 6 },
  input: {
    fontFamily: fonts.text, fontSize: 16, color: colors.textPrimary,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, marginBottom: 20,
  },
  link: { fontFamily: fonts.text, fontSize: 14, color: colors.accent, marginBottom: 16, alignSelf: 'flex-end' },
  error: { fontFamily: fonts.text, fontSize: 14, color: colors.error, marginBottom: 16 },
  buttonWrap: { marginTop: 8 },
  switchRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
  switchText: { fontFamily: fonts.text, fontSize: 14, color: colors.textSecondary },
  linkBold: { fontFamily: fonts.textBold, fontSize: 14, color: colors.accent },
});