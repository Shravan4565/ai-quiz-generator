import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { syncUserProfile } from '../lib/auth';
import type { Database } from '../lib/supabase';

type UserProfile = Database['public']['Tables']['users']['Row'];

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    // Set up auth state change listener FIRST - this handles OAuth callbacks and session changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!isMounted) return;

      const currentUser = session?.user ?? null;
      setUser(currentUser);

      if (currentUser && (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED')) {
        // Sync profile in background - don't block
        syncUserProfile()
          .then((profile) => {
            if (isMounted) {
              setUserProfile(profile);
            }
          })
          .catch((error) => {
            console.error('Failed to sync user profile:', error);
          });
      } else if (event === 'SIGNED_OUT') {
        setUserProfile(null);
      }
    });

    // Initialize auth - get existing session from localStorage (fast, no network call)
    const initializeAuth = async () => {
      try {
        // getSession() reads from localStorage - it's instant and doesn't make a network call
        // This is the key to persisting sessions across page refreshes
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();

        if (sessionError) {
          console.error('Session error:', sessionError);
        }

        const currentUser = session?.user ?? null;

        if (isMounted) {
          setUser(currentUser);

          // Sync profile in background - don't block loading
          if (currentUser) {
            syncUserProfile()
              .then((profile) => {
                if (isMounted) {
                  setUserProfile(profile);
                }
              })
              .catch((error) => {
                console.error('Failed to sync user profile:', error);
              });
          }
        }
      } catch (error) {
        console.error('Failed to initialize auth:', error);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    initializeAuth();

    return () => {
      isMounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  const value: AuthContextType = {
    user,
    userProfile,
    isLoading,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
