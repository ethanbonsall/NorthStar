'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Profile, FinanceSuggestion } from '@/types';

interface AuthContextType {
  sessionKey: string | null;
  profile: Profile | null;
  suggestion: FinanceSuggestion | null;
  isOnboarded: boolean;
  isBankConnected: boolean;
  isLoading: boolean;
  updateProfile: (profile: Profile, suggestion: FinanceSuggestion) => Promise<void>;
  connectBank: () => void;
  resetDemo: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [sessionKey, setSessionKey] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [suggestion, setSuggestion] = useState<FinanceSuggestion | null>(null);
  const [isBankConnected, setIsBankConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Initialize session key on client side
    const initializeSession = async () => {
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
        const savedBankConnected = localStorage.getItem('ns:bankConnected');

        if (savedProfile) {
          const parsedProfile = JSON.parse(savedProfile);
          setProfile(parsedProfile);
          
          // Also sync to backend if we have both profile and suggestion
          if (savedSuggestion) {
            const parsedSuggestion = JSON.parse(savedSuggestion);
            setSuggestion(parsedSuggestion);
            
            // Sync to backend session
            try {
              await fetch('/api/session/profile', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'x-ns-session': key,
                },
                body: JSON.stringify({
                  profile: parsedProfile,
                  suggestion: parsedSuggestion,
                }),
              });
            } catch (error) {
              console.error('Failed to sync profile to backend on init:', error);
            }
          }
        }
        
        if (savedBankConnected === 'true') {
          setIsBankConnected(true);
        }
      }
      
      setIsLoading(false);
    };
    
    initializeSession();
  }, []);

  const updateProfile = async (newProfile: Profile, newSuggestion: FinanceSuggestion) => {
    setProfile(newProfile);
    setSuggestion(newSuggestion);
    
    if (typeof window !== 'undefined') {
      localStorage.setItem('ns:profile', JSON.stringify(newProfile));
      localStorage.setItem('ns:suggestion', JSON.stringify(newSuggestion));
      
      // Also save to backend session
      const sessionKey = localStorage.getItem('ns:sessionKey');
      if (sessionKey) {
        try {
          const response = await fetch('/api/session/profile', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-ns-session': sessionKey,
            },
            body: JSON.stringify({
              profile: newProfile,
              suggestion: newSuggestion,
            }),
          });
          
          if (!response.ok) {
            throw new Error(`Failed to save profile: ${response.status}`);
          }
        } catch (error) {
          console.error('Failed to save profile to backend:', error);
          throw error; // Propagate error so caller knows it failed
        }
      }
    }
  };

  const connectBank = () => {
    setIsBankConnected(true);
    if (typeof window !== 'undefined') {
      localStorage.setItem('ns:bankConnected', 'true');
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
        isBankConnected,
        isLoading,
        updateProfile,
        connectBank,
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
