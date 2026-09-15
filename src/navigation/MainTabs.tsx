// src/navigation/MainTabs.tsx
//
// The bottom tab bar shown across the whole main app so how to move around the app

import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { lightColors as colors } from '../theme/colors';
import SpotsScreen from '../screens/spots/SpotsScreen';
import LearnScreen from '../screens/learn/LearnScreen';
import GearScreen from '../screens/gear/GearScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';

export type MainTabsParamList = {
  Spots: undefined;
  Learn: undefined;
  Gear: undefined;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<MainTabsParamList>();

const TAB_ICONS: Record<keyof MainTabsParamList, keyof typeof Ionicons.glyphMap> = {
  Spots: 'location-outline',
  Learn: 'book-outline',
  Gear: 'bag-outline',
  Profile: 'person-outline',
};


//This is for the bottom navigation bar that allows the user to move thru the spots on the app
export default function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        tabBarIcon: ({ color, size }) => (
          <Ionicons name={TAB_ICONS[route.name as keyof MainTabsParamList]} size={size} color={color} />
        ),
      })}
    >
      <Tab.Screen name="Spots" component={SpotsScreen} />
      <Tab.Screen name="Learn" component={LearnScreen} />
      <Tab.Screen name="Gear" component={GearScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}