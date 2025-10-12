'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Profile, FinanceSuggestion } from '@/types';

interface AuthContextType {
  sessionKey: string | null;
  profile: Profile | null;
  suggestion: FinanceSuggestion | null;
  isOnboarded: boolean;
  isLoading: boolean;
  updateProfile: (profile: Profile, suggestion: FinanceSuggestion) => void;
  resetDemo: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [sessionKey, setSessionKey] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [suggestion, setSuggestion] = useState<FinanceSuggestion | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Initialize session key on client side
    if (typeof window !== 'undefined') {
      let key = localStorage.getItem('ns:sessionKey');
      
      if (!key) {
        // Generate new session key
        key = `ns:session:${crypto.randomUUID()}`;
        localStorage.setItem('ns:sessionKey', key);
      }
      
      setSessionKey(key);

      // Load profile and suggestion if they exist
      const savedProfile = localStorage.getItem('ns:profile');
      const savedSuggestion = localStorage.getItem('ns:suggestion');

      if (savedProfile) {
        setProfile(JSON.parse(savedProfile));
      }
      if (savedSuggestion) {
        setSuggestion(JSON.parse(savedSuggestion));
      }
    }
    
    setIsLoading(false);
  }, []);

  const updateProfile = (newProfile: Profile, newSuggestion: FinanceSuggestion) => {
    setProfile(newProfile);
    setSuggestion(newSuggestion);
    
    if (typeof window !== 'undefined') {
      localStorage.setItem('ns:profile', JSON.stringify(newProfile));
      localStorage.setItem('ns:suggestion', JSON.stringify(newSuggestion));
    }
  };

  const resetDemo = () => {
    if (typeof window !== 'undefined') {
      localStorage.clear();
      window.location.href = '/';
    }
  };

  const isOnboarded = profile !== null && suggestion !== null;

  return (
    <AuthContext.Provider
      value={{
        sessionKey,
        profile,
        suggestion,
        isOnboarded,
        isLoading,
        updateProfile,
        resetDemo,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
