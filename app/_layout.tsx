import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { Platform, Text } from 'react-native';
import AuthScreen from '../components/AuthScreen';
import SplashScreenComponent from '../components/SplashScreen';
import { I18nProvider } from '../constants/i18n';
import { ThemeProvider, useTheme } from '../constants/theme';
import { CartProvider, useCart } from '../context/CartContext';
import { DataProvider } from '../context/DataContext';

// Force English/Western digits on Android (Arabic locale shows ٠١٢ instead of 012)
if (Platform.OS === 'android') {
  const originalRender = (Text as any).render;
  if (originalRender) {
    (Text as any).render = function (props: any, ref: any) {
      let { children, ...rest } = props;
      if (typeof children === 'string') {
        children = children.replace(/[٠-٩]/g, (d: string) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
      } else if (typeof children === 'number') {
        children = String(children);
      }
      return originalRender.call(this, { ...rest, children }, ref);
    };
  }
}

function AppContent() {
  const { colors, isDark } = useTheme();
  const { user } = useCart();
  const [showSplash, setShowSplash] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // When user is cleared (logout), go back to login
  useEffect(() => {
    if (!user && isAuthenticated) {
      setIsAuthenticated(false);
    }
  }, [user]);

  if (showSplash) {
    return <SplashScreenComponent onFinish={() => setShowSplash(false)} />;
  }

  if (!isAuthenticated) {
    return <AuthScreen onAuthenticated={() => setIsAuthenticated(true)} />;
  }

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: 'slide_from_bottom',
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="course/[id]" options={{ headerShown: false, animation: 'slide_from_right', presentation: 'card', gestureEnabled: true }} />
        <Stack.Screen name="search" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="notifications-settings" options={{ headerShown: false, animation: 'slide_from_right' }} />
        <Stack.Screen name="privacy-security" options={{ headerShown: false, animation: 'slide_from_right' }} />
        <Stack.Screen name="support-chat" options={{ headerShown: false, animation: 'slide_from_right' }} />
        <Stack.Screen name="about-app" options={{ headerShown: false, animation: 'slide_from_right' }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <I18nProvider>
        <DataProvider>
          <CartProvider>
            <AppContent />
          </CartProvider>
        </DataProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}
