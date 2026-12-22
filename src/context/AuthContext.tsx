import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import {
  UserProfile,
  getProfile,
  createProfile,
  signOut as serviceSignOut,
} from '../services/authService';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  isAdmin: boolean;
  profile: UserProfile | null;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  setSessionProfile: (profile: UserProfile) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  const loadProfile = useCallback(async (authUser: User) => {
    const { data } = await getProfile(authUser.id);
    if (data) {
      setProfile(data);
      return;
    }

    // Profile row missing (e.g. trigger delayed): create with metadata-derived
    // defaults. Role is never accepted from client data; DB defaults to 'user'.
    const meta = (authUser.user_metadata || {}) as Record<string, unknown>;
    const fullName =
      (typeof meta.full_name === 'string' && meta.full_name) ||
      (typeof meta.name === 'string' && meta.name) ||
      '';
    const avatarUrl =
      (typeof meta.avatar_url === 'string' && meta.avatar_url) ||
      (typeof meta.picture === 'string' && meta.picture) ||
      null;

    const created = await createProfile(authUser.id, {
      full_name: fullName,
      email: authUser.email || '',
      avatar_url: avatarUrl,
      role: 'user',
    });

    if (created.success) {
      const { data: refreshed } = await getProfile(authUser.id);
      if (refreshed) {
        setProfile(refreshed);
        return;
      }
    }

    setProfile({
      user_id: authUser.id,
      full_name: fullName,
      email: authUser.email || '',
      avatar_url: avatarUrl,
      role: 'user',
    });
  }, []);

  const setSessionProfile = useCallback((newProfile: UserProfile) => {
    setProfile(newProfile);
  }, []);

  useEffect(() => {
    let isMounted = true;

    const initAuth = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (isMounted && data.session?.user) {
          setSession(data.session);
          setUser(data.session.user);
          await loadProfile(data.session.user);
        }
      } catch {
        // Supabase offline or not configured; remain signed out.
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    initAuth();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, currentSession) => {
        if (!isMounted) return;
        setSession(currentSession);
        if (currentSession?.user) {
          const authUser = currentSession.user;
          setUser(authUser);
          // Defer Supabase calls out of the auth callback to avoid lock issues.
          setTimeout(() => {
            if (isMounted) void loadProfile(authUser);
          }, 0);
        } else if (event === 'SIGNED_OUT' || !currentSession) {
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
    if (user) {
      await loadProfile(user);
    }
  };

  // Administrator status comes ONLY from profiles.role = 'admin' in the
  // database (enforced server-side by public.is_admin() RLS helper).
  const isAdmin = profile?.role === 'admin';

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
