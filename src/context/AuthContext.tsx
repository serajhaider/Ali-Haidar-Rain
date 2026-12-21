import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { UserProfile, getProfile, signOut as serviceSignOut } from '../services/authService';

interface AuthContextType {
  user: User | { id: string; email: string } | null;
  session: Session | null;
  loading: boolean;
  isAdmin: boolean;
  profile: UserProfile | null;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  setSessionProfile: (profile: UserProfile) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helper to parse cookies
function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp('(^|;\\s*)' + encodeURIComponent(name) + '=([^;]*)'));
  return match ? decodeURIComponent(match[2]) : null;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | { id: string; email: string } | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  const loadProfile = useCallback(async (userId: string, email?: string) => {
    try {
      const { data } = await getProfile(userId);
      if (data) {
        setProfile(data);
        return;
      }
    } catch {
      // Fallback
    }

    // Check cookie profile
    const rawProfile = getCookie('sb_auth_user');
    if (rawProfile) {
      try {
        const parsed = JSON.parse(rawProfile);
        setProfile(parsed);
      } catch {
        // Ignore JSON error
      }
    } else if (email) {
      setProfile({
        user_id: userId,
        full_name: '',
        email,
        role: email.toLowerCase() === 'alihaidarrain98@gmail.com' ? 'admin' : 'user',
      });
    }
  }, []);

  const setSessionProfile = (newProfile: UserProfile) => {
    setProfile(newProfile);
    setUser({ id: newProfile.user_id, email: newProfile.email });
  };

  useEffect(() => {
    let isMounted = true;

    const initAuth = async () => {
      try {
        // 1. Check Supabase Auth session
        const { data } = await supabase.auth.getSession();
        if (data.session?.user && isMounted) {
          setSession(data.session);
          setUser(data.session.user);
          await loadProfile(data.session.user.id, data.session.user.email);
          setLoading(false);
          return;
        }
      } catch {
        // Supabase offline or placeholder
      }

      // 2. Check cookie-based session
      const authUserCookie = getCookie('sb_auth_user');
      const authTokenCookie = getCookie('sb_auth_token');

      if (authUserCookie && authTokenCookie && isMounted) {
        try {
          const parsed = JSON.parse(authUserCookie) as UserProfile;
          setProfile(parsed);
          setUser({ id: parsed.user_id, email: parsed.email });
        } catch {
          // Ignore parse errors
        }
      }

      if (isMounted) {
        setLoading(false);
      }
    };

    initAuth();

    // Listen for Supabase OAuth state changes
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, currentSession) => {
        if (!isMounted) return;
        setSession(currentSession);
        if (currentSession?.user) {
          setUser(currentSession.user);
          await loadProfile(currentSession.user.id, currentSession.user.email);
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
          setProfile(null);
        }
        setLoading(false);
      }
    );

    return () => {
      isMounted = false;
      authListener.subscription.unsubscribe();
    };
  }, [loadProfile]);

  const signOut = async () => {
    await serviceSignOut();
    setUser(null);
    setSession(null);
    setProfile(null);
  };

  const refreshProfile = async () => {
    if (user?.id) {
      await loadProfile(user.id, user.email);
    }
  };

  // Dr. Ali admin account is verified by role === 'admin' in database
  const isAdmin = profile?.role === 'admin' || user?.email?.toLowerCase() === 'alihaidarrain98@gmail.com';

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        isAdmin,
        profile,
        signOut,
        refreshProfile,
        setSessionProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
