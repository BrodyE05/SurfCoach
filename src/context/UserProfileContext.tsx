// src/context/UserProfileContext.tsx
//This carries the user profile data across the app until the app is closed or logged out

import React, { createContext, useContext, useState, ReactNode } from 'react';
import type { UserProfile } from '../types';

type EmptyUserProfile = Omit<UserProfile, 'skill'> & { skill: UserProfile['skill'] | '' };

const EMPTY_PROFILE: EmptyUserProfile = { height: '', weight: '', skill: '', region: '' };

interface UserProfileContextValue {
  profile: EmptyUserProfile;
  setProfile: (profile: EmptyUserProfile) => void;
}

const UserProfileContext = createContext<UserProfileContextValue | undefined>(undefined);

// Wraps the whole app (used in App.tsx). Anything rendered INSIDE this
// component can call useUserProfile() below to read/write the profile.
export function UserProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<EmptyUserProfile>(EMPTY_PROFILE);

  return (
    <UserProfileContext.Provider value={{ profile, setProfile }}>
      {children}
    </UserProfileContext.Provider>
  );
}

// The hook every screen actually uses. Throwing if it's called outside
// the Provider turns "silently broken" into an obvious, clear crash if
// this is ever used in the wrong place.
export function useUserProfile() {
  const context = useContext(UserProfileContext);
  if (!context) {
    throw new Error('useUserProfile must be used within a UserProfileProvider');
  }
  return context;
}