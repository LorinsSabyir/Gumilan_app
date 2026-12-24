import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';

import { supabase } from '@/lib/supabase';

export function useSupabaseAuthLifecycle(): void {
  useEffect(() => {
    const supabaseClient = supabase;

    if (Platform.OS === 'web' || !supabaseClient) {
      return;
    }

    const updateAutoRefresh = (state: string | null | undefined) => {
      if (state === 'active') {
        supabaseClient.auth.startAutoRefresh();
      } else {
        supabaseClient.auth.stopAutoRefresh();
      }
    };

    updateAutoRefresh(AppState.currentState);
    const subscription = AppState.addEventListener('change', updateAutoRefresh);

    return () => {
      subscription.remove();
      supabaseClient.auth.stopAutoRefresh();
    };
  }, []);
}
