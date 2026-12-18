// src/navigation/RootNavigator.tsx
// Logged out: Signup / Login / ForgotPassword / ResetPassword.
// Logged in: Onboarding or the tabs, depending on whether a profile exists.

import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SignupScreen from '../screens/auth/SignupScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import ResetPasswordScreen from '../screens/auth/ResetPasswordScreen';
import OnboardingScreen from '../screens/onboarding/OnboardingScreen';
import SettingsScreen from '../screens/settings/SettingsScreen';
import LessonScreen from '../screens/learn/LessonScreen';
import MainTabs from './MainTabs';
import { Button } from '../ui';
import { useAuth } from '../context/AuthContext';
import { getProfile } from '../services/profile';
import { ApiError } from '../services/api';
import { lightColors as colors } from '../theme/colors';
import { fonts } from '../theme/typography';

export type RootStackParamList = {
  Signup: undefined;
  Login: undefined;
  ForgotPassword: undefined;
  ResetPassword: { email: string };
  Onboarding: undefined;
  MainTabs: undefined;
  Settings: undefined;
  Lesson: { slug: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const { session, loading, signOut } = useAuth();
  const [hasProfile, setHasProfile] = useState<boolean | null>(null); // null = still checking
  const [checkFailed, setCheckFailed] = useState(false);
  const [attempt, setAttempt] = useState(0); // bumped by "Try again" to re-run the check

  useEffect(() => {
    if (!session) {
      setHasProfile(null);
      setCheckFailed(false);
      return;
    }
    let cancelled = false;
    setCheckFailed(false);
    getProfile(session.token)
      .then((profile) => {
        if (!cancelled) setHasProfile(profile !== null);
      })
      .catch((e) => {
        if (cancelled) return;
        if (e instanceof ApiError && e.status === 401) {
          signOut(); // the token expired or is invalid: back to Login
        } else {
          setCheckFailed(true); // network trouble: offer a retry
        }
      });
    return () => {
      cancelled = true;
    };
  }, [session, attempt]);

  if (loading) return null;

  if (session && checkFailed) {
    return (
      <View style={styles.center}>
        <Text style={styles.text}>Can't reach the server.</Text>
        <Button label="Try again" onPress={() => setAttempt((a) => a + 1)} />
      </View>
    );
  }

  // Wait for the profile check so a returning user never flashes Onboarding.
  if (session && hasProfile === null) return null;

  return (
    <Stack.Navigator
      initialRouteName={session ? (hasProfile ? 'MainTabs' : 'Onboarding') : 'Signup'}
      screenOptions={{ headerShown: false }}
    >
      {session ? (
        <>
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen name="Settings" component={SettingsScreen} />
          <Stack.Screen name="Lesson" component={LessonScreen} />
        </>
      ) : (
        <>
          <Stack.Screen name="Signup" component={SignupScreen} />
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
          <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background, padding: 24 },
  text: { fontFamily: fonts.text, fontSize: 16, color: colors.textPrimary, marginBottom: 16 },
});