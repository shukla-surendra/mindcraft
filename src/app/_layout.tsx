import { Fraunces_600SemiBold } from '@expo-google-fonts/fraunces/600SemiBold';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect, useMemo } from 'react';
import { ActivityIndicator, useColorScheme, View } from 'react-native';
import { StoreProvider, useStore } from '../lib/store';
import { useTheme } from '../lib/theme';

function Nav({ fontsReady }: { fontsReady: boolean }) {
  const t = useTheme();
  const dark = useColorScheme() === 'dark';
  const { ready } = useStore();

  useEffect(() => { SystemUI.setBackgroundColorAsync(t.bg).catch(() => {}); }, [t.bg]);

  const navTheme = useMemo(() => {
    const base = dark ? DarkTheme : DefaultTheme;
    return { ...base, colors: { ...base.colors, background: t.bg, card: t.card, border: t.line, primary: t.bar, text: t.ink } };
  }, [dark, t]);

  if (!ready || !fontsReady) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: t.bg }}>
        <ActivityIndicator color={t.bar} />
      </View>
    );
  }
  return (
    <ThemeProvider value={navTheme}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: t.band },
          headerTintColor: '#ffffff',
          headerTitleStyle: { fontWeight: '600' },
          headerTransparent: false,
          contentStyle: { backgroundColor: t.bg },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="exercise/[id]" options={{ title: 'Exercise' }} />
        <Stack.Screen name="concept/[id]" options={{ title: 'Concept' }} />
      </Stack>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  // Don't block the app forever if a font fails to load: fall back to the system serif.
  const [loaded, error] = useFonts({ Fraunces_600SemiBold });
  return (
    <StoreProvider>
      <Nav fontsReady={loaded || !!error} />
    </StoreProvider>
  );
}
