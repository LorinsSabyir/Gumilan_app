import { supabase } from '@/lib/supabase';

/** Clears this device's session immediately and attempts server revocation. */
export async function signOutCurrentDevice() {
  if (!supabase) {
    throw new Error(
      'Missing EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_KEY.',
    );
  }

  return supabase.auth.signOut({ scope: 'local' });
}
