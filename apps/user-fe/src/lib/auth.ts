import { supabase, type Database } from './supabase';

type User = Database['public']['Tables']['users']['Row'];

export async function signInWithGoogle() {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}`,
      queryParams: {
        access_type: 'offline',
        prompt: 'consent',
      },
    },
  });

  if (error) {
    throw new Error(`Failed to sign in with Google: ${error.message}`);
  }

  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw new Error(`Failed to sign out: ${error.message}`);
  }
}

export async function getCurrentUser() {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export async function getUserProfile(userId: string): Promise<User | null> {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    console.error('Failed to fetch user profile:', error);
    return null;
  }

  return data;
}

export async function createOrUpdateUserProfile(userId: string, profile: {
  email: string;
  full_name?: string | null;
  avatar_url?: string | null;
}): Promise<User | null> {
  const { data, error } = await supabase
    .from('users')
    .upsert({
      id: userId,
      email: profile.email,
      full_name: profile.full_name || null,
      avatar_url: profile.avatar_url || null,
      updated_at: new Date().toISOString(),
    })
    .select()
    .maybeSingle();

  if (error) {
    console.error('Failed to create/update user profile:', error);
    return null;
  }

  return data;
}

export async function syncUserProfile() {
  const user = await getCurrentUser();

  if (!user) {
    return null;
  }

  const existingProfile = await getUserProfile(user.id);

  if (existingProfile) {
    return existingProfile;
  }

  const userMetadata = user.user_metadata || {};
  const profile = await createOrUpdateUserProfile(user.id, {
    email: user.email || '',
    full_name: userMetadata.full_name || userMetadata.name || null,
    avatar_url: userMetadata.avatar_url || null,
  });

  return profile;
}
