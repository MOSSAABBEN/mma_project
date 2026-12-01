import React, { useEffect } from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import { useClerk } from '@clerk/expo';
import { useRouter, useLocalSearchParams } from 'expo-router';

export default function SSOCallbackScreen() {
  const { setActive, handleRedirectCallback } = useClerk();
  const router = useRouter();
  const params = useLocalSearchParams<{
    created_session_id?: string;
    rotating_token_nonce?: string;
  }>();

  useEffect(() => {
    let isMounted = true;

    async function processAuth() {
      try {
        if (params.created_session_id && setActive) {
          await setActive({ session: params.created_session_id });
        } else if (handleRedirectCallback) {
          await handleRedirectCallback({
            // Process query params
          });
        }
      } catch (err) {
        console.error('Error handling SSO redirect callback:', err);
      } finally {
        if (isMounted) {
          router.replace('/');
        }
      }
    }

    processAuth();

    return () => {
      isMounted = false;
    };
  }, [params.created_session_id, setActive, handleRedirectCallback, router]);

  return (
    <View className="flex-1 items-center justify-center bg-background px-6">
      <ActivityIndicator size="large" color="#D97706" />
      <Text className="mt-4 text-stone-600 text-sm font-medium">
        Connexion en cours...
      </Text>
    </View>
  );
}
