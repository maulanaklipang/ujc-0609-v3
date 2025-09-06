
import React, { createContext, useContext, useEffect, useState, useRef, useCallback } from 'react';
import { User, Session, AuthError } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { cleanupAuthState } from '@/utils/authCleanup';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  userRole: string | null;
  signIn: (email: string, password: string) => Promise<{ error: AuthError | null }>;
  signUp: (email: string, password: string) => Promise<{ error: AuthError | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<string | null>(null);

  // Cache for user roles to prevent multiple fetches
  const roleCache = useRef<Map<string, string>>(new Map());
  const fetchingRoles = useRef<Set<string>>(new Set());

  const fetchUserRole = useCallback(async (userId: string) => {
    // Check cache first
    if (roleCache.current.has(userId)) {
      const cachedRole = roleCache.current.get(userId)!;
      setUserRole(cachedRole);
      return;
    }

    // Prevent duplicate requests
    if (fetchingRoles.current.has(userId)) {
      return;
    }

    try {
      fetchingRoles.current.add(userId);
      console.log('Fetching user role for user:', userId);
      
      const { data, error } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching user role:', error);
        const defaultRole = 'user';
        roleCache.current.set(userId, defaultRole);
        setUserRole(defaultRole);
      } else {
        const role = data?.role || 'user';
        console.log('User role fetched:', role);
        roleCache.current.set(userId, role);
        setUserRole(role);
      }
    } catch (error) {
      console.error('Error fetching user role:', error);
      const defaultRole = 'user';
      roleCache.current.set(userId, defaultRole);
      setUserRole(defaultRole);
    } finally {
      fetchingRoles.current.delete(userId);
    }
  }, []);

  useEffect(() => {
    console.log('Setting up auth state listener...');
    let mounted = true;
    
    // Set up auth state listener FIRST to avoid missing events
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (!mounted) return;
        
        console.log('Auth state changed:', event, session?.user?.email);
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          // Defer role fetching to avoid blocking auth state
          setTimeout(() => {
            if (mounted) fetchUserRole(session.user.id);
          }, 0);
        } else {
          setUserRole(null);
          roleCache.current.clear(); // Clear cache on logout
        }
        
        setLoading(false);
      }
    );

    // THEN get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!mounted) return;
      
      console.log('Initial session check:', session ? 'Session exists' : 'No session');
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        fetchUserRole(session.user.id);
      }
      
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [fetchUserRole]);

  const signIn = async (email: string, password: string) => {
    try {
      console.log('Attempting to sign in with email:', email);
      setLoading(true);

      // Clean up any existing auth state to prevent limbo
      cleanupAuthState();
      try {
        await supabase.auth.signOut({ scope: 'global' });
      } catch (e) {
        // Ignore errors from global sign out
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        console.error('Sign in error:', error);
        setLoading(false);
        return { error };
      }

      console.log('Sign in successful:', data.user?.email);

      // Force full refresh to ensure clean state
      window.location.href = '/';
      return { error: null };
    } catch (err) {
      console.error('Unexpected sign in error:', err);
      setLoading(false);
      return {
        error: {
          message: 'An unexpected error occurred during sign in',
          name: 'UnexpectedError'
        } as AuthError
      };
    }
  };

  const signUp = async (email: string, password: string) => {
    try {
      const redirectUrl = `${window.location.origin}/`;
      
      const { error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: redirectUrl
        }
      });
      
      return { error };
    } catch (err) {
      console.error('Unexpected sign up error:', err);
      return { 
        error: { 
          message: 'An unexpected error occurred during sign up',
          name: 'UnexpectedError'
        } as AuthError 
      };
    }
  };

  const signOut = async () => {
    try {
      console.log('Signing out user...');

      // Clean up local auth state first
      cleanupAuthState();

      // Attempt global sign out
      try {
        await supabase.auth.signOut({ scope: 'global' });
      } catch (e) {
        // Ignore errors
      }

      setUserRole(null);
      console.log('Sign out successful');

      // Force redirect to auth for a clean state
      window.location.href = '/auth';
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const value = {
    user,
    session,
    loading,
    userRole,
    signIn,
    signUp,
    signOut,
  };

  return (
    <AuthContext.Provider value={value}>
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
