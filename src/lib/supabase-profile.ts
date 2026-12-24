import type { User } from 'firebase/auth';

import { supabase } from '@/lib/supabase';

export async function syncFirebaseProfile(
  firebaseUser: User,
  fullName: string,
): Promise<void> {
  if (!supabase) {
    throw new Error(
      'Missing EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_KEY.',
    );
  }

  const idToken = await firebaseUser.getIdToken();
  const { data, error } = await supabase.functions.invoke('firebase-profile', {
    body: {
      fullName: fullName.trim(),
      email: firebaseUser.email?.trim().toLowerCase() ?? '',
    },
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
  });

  if (error) {
    throw new Error(error.message || 'Unable to store the user profile.');
  }

  if (!data?.success) {
    throw new Error('Supabase did not confirm profile storage.');
  }
}
