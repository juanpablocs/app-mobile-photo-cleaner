import { ThemeProvider as RestyleThemeProvider } from '@shopify/restyle';
import { DarkTheme, DefaultTheme, ThemeProvider as NavigationThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import { darkTheme, lightTheme } from '@/theme/restyle';

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <RestyleThemeProvider theme={isDark ? darkTheme : lightTheme}>
        <NavigationThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
          <AnimatedSplashOverlay />
          <AppTabs />
        </NavigationThemeProvider>
      </RestyleThemeProvider>
    </GestureHandlerRootView>
  );
}
