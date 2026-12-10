// src/navigation/RootNavigator.tsx
//This is a stack navigator to either pop or push screen onto the display stack
//Onboarding is the first screen and is .replaced out of the stackwhen user is done

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SignupScreen from '../screens/auth/SignupScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import OnboardingScreen from '../screens/onboarding/OnboardingScreen';
import MainTabs from './MainTabs';
import { useAuth } from '../context/AuthContext';


export type RootStackParamList = {
  Signup: undefined;
  Login: undefined;           
  ForgotPassword: undefined;  
  Onboarding: undefined;
  MainTabs: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const { session } = useAuth();
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {session ? ( // If the user is logged in, show the onboarding screen and the main tabs
      // Logged in
      <>
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="MainTabs" component={MainTabs} />
      </>
    ) : (
      // Logged out
      <>
        <Stack.Screen name="Signup" component={SignupScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      </>
    )}
  </Stack.Navigator>
  );
}