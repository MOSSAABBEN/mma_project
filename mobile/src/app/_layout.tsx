import '../global.css';
import '@/lib/i18n';

import React, { useEffect, useState, useRef } from 'react';
import { Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { LogBox, View, StyleSheet, Alert } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { configureReanimatedLogger, ReanimatedLogLevel } from 'react-native-reanimated';
import { ClerkProvider, useUser } from '@clerk/expo';
import { tokenCache } from '@clerk/expo/token-cache';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SplashScreen from 'expo-splash-screen';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { OnboardingView } from '@/components/onboarding/onboarding-view';
import { fetchTimetableByCode, joinTimetableByCode, fetchUserTimetable } from '@/lib/api-client';
import { useTimetableStore } from '@/store/timetable-store';
import { FloatingTabBar } from '@/components/navigation/floating-tab-bar';

// Complete OAuth browser sessions when redirecting back
WebBrowser.maybeCompleteAuthSession();

// Hide floating dev warning banners (LogBox toast) that block the bottom navigation bar
LogBox.ignoreAllLogs(true);

configureReanimatedLogger({
  level: ReanimatedLogLevel.warn,
  strict: false,
});

SplashScreen.preventAutoHideAsync().catch(() => {});

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY || '';

function RootTabs({ isOnboarded, setIsOnboarded }: { isOnboarded: boolean; setIsOnboarded: (val: boolean) => void }) {
  const { t } = useTranslation();
  const { isSignedIn, user } = useUser();

  const prevSignedInRef = useRef<boolean | null>(null);

  // Global user timetable sync on login / auto-clean on logout
  useEffect(() => {
    if (prevSignedInRef.current === true && !isSignedIn) {
      // User logged out: clear timetable data immediately
      useTimetableStore.getState().clearUserTimetable();
    }
    prevSignedInRef.current = isSignedIn ?? false;

    if (isSignedIn && user?.id) {
      fetchUserTimetable(user.id)
        .then((res) => {
          if (res.success && res.timetable && res.sessions && res.sessions.length > 0) {
            useTimetableStore.getState().loadServerTimetable(res.timetable, res.sessions);
          } else if (res.success && (!res.timetable || res.sessions?.length === 0)) {
            // New account with no server timetable: reset to clean empty state (don't retain previous account's data)
            useTimetableStore.getState().clearUserTimetable();
          }
        })
        .catch((err) => {
          console.warn('Global auto-sync timetable failed:', err);
        });
    }
  }, [isSignedIn, user?.id]);

  // Universal deep linking listener (e.g. timetable://join/ABCDEF or web /t/ABCDEF)
  useEffect(() => {
    const handleUrl = async (url: string | null) => {
      if (!url) return;
      try {
        const parsed = Linking.parse(url);
        let code = '';
        if (parsed.hostname === 'join' && parsed.path) {
          code = parsed.path.replace(/^\//, '');
        } else if (parsed.path?.startsWith('join/')) {
          code = parsed.path.replace(/^join\//, '');
        } else if (parsed.path?.startsWith('t/')) {
          code = parsed.path.replace(/^t\//, '');
        } else if (parsed.queryParams?.code) {
          code = String(parsed.queryParams.code);
        }

        const cleanCode = code.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
        if (cleanCode.length === 6) {
          const res = await fetchTimetableByCode(cleanCode);
          if (res.success && res.timetable) {
            joinTimetableByCode(cleanCode, 'ALL').catch(() => {});
            useTimetableStore.getState().loadServerTimetable(res.timetable, res.sessions || []);
            Alert.alert(
              t('join.successTitle', 'Emploi du temps synchronisé !'),
              `${res.timetable.title || 'Planning'} (${cleanCode})`,
              [{ text: t('common.done', 'OK') }]
            );
          }
        }
      } catch (err) {
        console.warn('Deep link handle error:', err);
      }
    };

    Linking.getInitialURL().then(handleUrl);
    const sub = Linking.addEventListener('url', (event) => handleUrl(event.url));
    return () => sub.remove();
  }, [t]);

  const onboardingVisible = useTimetableStore((s) => s.onboardingVisible);
  const setOnboardingVisible = useTimetableStore((s) => s.setOnboardingVisible);

  return (
    <>
      <Tabs
        tabBar={(props: any) => <FloatingTabBar {...props} />}
        screenOptions={{
          headerShown: false,
          animation: 'shift',
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: t('common.today'),
          }}
        />
        <Tabs.Screen
          name="week"
          options={{
            title: t('common.week'),
          }}
        />
        <Tabs.Screen
          name="review"
          options={{
            href: null,
            animation: 'fade',
          }}
        />
        <Tabs.Screen
          name="settings"
          options={{
            title: t('common.settings'),
            animation: 'shift',
          }}
        />
        <Tabs.Screen
          name="sso-callback"
          options={{
            href: null,
          }}
        />
      </Tabs>

      {(!isOnboarded || onboardingVisible) && (
        <View style={StyleSheet.absoluteFill} className="z-50 bg-background">
          <OnboardingView
            onFinish={() => {
              setIsOnboarded(true);
              setOnboardingVisible(false);
            }}
          />
        </View>
      )}
    </>
  );
}

export default function RootLayout() {
  const [isOnboarded, setIsOnboarded] = useState<boolean | null>(null);

  useEffect(() => {
    AsyncStorage.getItem('@has_onboarded')
      .then((val) => {
        setIsOnboarded(val === 'true');
        SplashScreen.hideAsync().catch(() => {});
      })
      .catch(() => {
        setIsOnboarded(true);
        SplashScreen.hideAsync().catch(() => {});
      });
  }, []);

  if (isOnboarded === null) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
          <RootTabs isOnboarded={isOnboarded} setIsOnboarded={setIsOnboarded} />
        </ClerkProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
