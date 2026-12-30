import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { Button, Text, useColorScheme, View } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import { getLocalDatabase } from '@/database/local-database';
import { useSupabaseAuthLifecycle } from '@/hooks/use-supabase-auth-lifecycle';

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  useSupabaseAuthLifecycle();
  const colorScheme = useColorScheme();
  const [databaseState, setDatabaseState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    getLocalDatabase().then(
      () => {
        if (active) setDatabaseState('ready');
      },
      (error) => {
        console.error('Unable to initialize local database:', error);
        if (active) {
          setDatabaseState('error');
          SplashScreen.hideAsync().catch((hideError) => {
            console.error('Unable to hide splash screen:', hideError);
          });
        }
      },
    );

    return () => {
      active = false;
    };
  }, [attempt]);

  if (databaseState === 'loading') {
    return null;
  }

  if (databaseState === 'error') {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Text>Local data could not be opened.</Text>
        <Button
          title="Try again"
          onPress={() => {
            setDatabaseState('loading');
            setAttempt((current) => current + 1);
          }}
        />
      </View>
    );
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AnimatedSplashOverlay />
      <AppTabs />
    </ThemeProvider>
  );
}
