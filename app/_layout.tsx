import '../global.css';

import { useFonts } from 'expo-font';
import { Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { DisclaimerModal } from '@/components/DisclaimerModal';
import { MonetizationBootstrap } from '@/monetization/bootstrap';
import { HUD, hudNavigationTheme } from '@/theme/hud';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  anchor: '(tabs)',
};

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);

  if (!loaded) return null;

  // The app is dark-only: an MFD/HUD look has no light variant.
  return (
    <ThemeProvider value={hudNavigationTheme}>
      <StatusBar style="light" />
      <MonetizationBootstrap />
      <DisclaimerModal />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: HUD.panel },
          headerTintColor: HUD.primary,
          headerTitleStyle: { fontFamily: 'SpaceMono' },
          contentStyle: { backgroundColor: HUD.bg },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </ThemeProvider>
  );
}
