import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Pressable,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Sparkles, Mail, KeyRound, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react-native';
import Svg, { Path } from 'react-native-svg';
import * as WebBrowser from 'expo-web-browser';
import * as AuthSession from 'expo-auth-session';
import { useSSO } from '@clerk/expo';
import { useSignIn, useSignUp } from '@clerk/expo/legacy';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const GoogleIcon = () => (
  <Svg width={20} height={20} viewBox="0 0 24 24">
    <Path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <Path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <Path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      fill="#FBBC05"
    />
    <Path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      fill="#EA4335"
    />
  </Svg>
);

// Warm up the browser to reduce load time on Android devices (not supported on Web or iOS)
const useWarmUpBrowser = () => {
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    void WebBrowser.warmUpAsync();
    return () => {
      if (Platform.OS === 'android') {
        void WebBrowser.coolDownAsync();
      }
    };
  }, []);
};

export interface SignInSheetProps {
  visible: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

type AuthStep = 'initial' | 'email' | 'verify' | 'password' | 'success';
type FlowType = 'signIn' | 'signUp';

export const SignInSheet: React.FC<SignInSheetProps> = ({
  visible,
  onClose,
  onSuccess,
}) => {
  useWarmUpBrowser();
  const { t } = useTranslation();
  const { signIn, setActive: setSignInActive, isLoaded: isSignInLoaded } = useSignIn();
  const { signUp, setActive: setSignUpActive, isLoaded: isSignUpLoaded } = useSignUp();
  const { startSSOFlow } = useSSO();

  const [step, setStep] = useState<AuthStep>('initial');
  const [flowType, setFlowType] = useState<FlowType>('signIn');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const resetState = () => {
    setStep('initial');
    setEmail('');
    setCode('');
    setPassword('');
    setShowPassword(false);
    setIsLoading(false);
    setErrorMessage(null);
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  // Start Email Auth: Check if account exists, otherwise start signup
  const handleSendCode = async () => {
    if (!email || !email.includes('@')) {
      setErrorMessage(t('auth.enterEmail'));
      return;
    }

    if (!isSignInLoaded || !isSignUpLoaded) return;

    setIsLoading(true);
    setErrorMessage(null);

    try {
      // 1. Try to initiate sign-in with existing user
      try {
        const signInAttempt = await signIn.create({ identifier: email.trim().toLowerCase() });
        const emailFactor = signInAttempt.supportedFirstFactors?.find(
          (factor) => factor.strategy === 'email_code'
        );

        if (emailFactor && 'emailAddressId' in emailFactor) {
          await signIn.prepareFirstFactor({
            strategy: 'email_code',
            emailAddressId: emailFactor.emailAddressId,
          });
          setFlowType('signIn');
          setStep('verify');
          setIsLoading(false);
          return;
        }

        const passwordFactor = signInAttempt.supportedFirstFactors?.find(
          (factor) => factor.strategy === 'password'
        );
        if (passwordFactor) {
          setFlowType('signIn');
          setStep('password');
          setIsLoading(false);
          return;
        }
      } catch (signInErr: any) {
        // If user not found, fall through to sign up
        const isNotFound = signInErr?.errors?.some(
          (e: any) => e.code === 'form_identifier_not_found'
        );
        if (!isNotFound) {
          throw signInErr;
        }
      }

      // 2. User does not exist, create new account via sign-up
      await signUp.create({ emailAddress: email.trim().toLowerCase() });
      await signUp.prepareEmailAddressVerification({ strategy: 'email_code' });
      setFlowType('signUp');
      setStep('verify');
    } catch (err: any) {
      const msg = err?.errors?.[0]?.longMessage || err?.errors?.[0]?.message || 'Erreur de connexion';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  // Helper to sanitize OTP / PIN inputs (strips invisible RTL/LTR Unicode marks, converts Arabic digits, slices to 6)
  const sanitizePin = (raw: string): string => {
    if (!raw) return '';
    return raw
      .replace(/[\u200B-\u200D\uFEFF\u200E\u200F\u202A-\u202E\s]/g, '')
      .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d).toString())
      .replace(/\D/g, '')
      .slice(0, 6);
  };

  const handleCodeChange = (text: string) => {
    const cleaned = sanitizePin(text);
    setCode(cleaned);
    if (errorMessage) setErrorMessage(null);
  };

  // Verify the 6-digit email code
  const handleVerifyCode = async () => {
    const cleanCode = sanitizePin(code);
    if (cleanCode.length < 6) {
      setErrorMessage(t('auth.codeRequired'));
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      if (flowType === 'signIn') {
        if (!signIn) return;
        const result = await signIn.attemptFirstFactor({
          strategy: 'email_code',
          code: cleanCode,
        });

        if (result.status === 'complete') {
          await setSignInActive({ session: result.createdSessionId });
          setStep('success');
          setTimeout(() => {
            handleClose();
            onSuccess?.();
          }, 1000);
        } else {
          console.warn('SignIn incomplete status:', result.status, result);
          setErrorMessage(t('auth.invalidCode'));
        }
      } else {
        if (!signUp) return;
        const result = await signUp.attemptEmailAddressVerification({
          code: cleanCode,
        });

        if (result.status === 'complete') {
          await setSignUpActive({ session: result.createdSessionId });
          setStep('success');
          setTimeout(() => {
            handleClose();
            onSuccess?.();
          }, 1000);
        } else if (result.status === 'missing_requirements') {
          console.warn('SignUp missing requirements:', (result as any).missingFields, result);
          const missing = (result as any).missingFields || [];
          if (missing.includes('password')) {
            // Clerk requires a password to finalize this account
            setStep('password');
            setIsLoading(false);
            return;
          }
          if ((result as any).createdSessionId) {
            await setSignUpActive({ session: (result as any).createdSessionId });
            setStep('success');
            setTimeout(() => {
              handleClose();
              onSuccess?.();
            }, 1000);
          } else {
            setErrorMessage(t('auth.missingRequirements'));
          }
        } else {
          console.warn('SignUp incomplete status:', result.status, result);
          setErrorMessage(t('auth.invalidCode'));
        }
      }
    } catch (err: any) {
      console.error('Clerk verify error:', err);
      const msg =
        err?.errors?.[0]?.longMessage ||
        err?.errors?.[0]?.message ||
        t('auth.invalidCode');
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  // Submit Password (either to finalize sign up or to sign in)
  const handlePasswordSubmit = async () => {
    if (!password || password.length < 8) {
      setErrorMessage(t('auth.passwordRequired'));
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      if (flowType === 'signUp') {
        if (!signUp) return;
        const result = await signUp.update({
          password: password.trim(),
        });

        if (result.status === 'complete') {
          await setSignUpActive({ session: result.createdSessionId });
          setStep('success');
          setTimeout(() => {
            handleClose();
            onSuccess?.();
          }, 1000);
        } else {
          setErrorMessage(t('auth.missingRequirements'));
        }
      } else {
        if (!signIn) return;
        const result = await signIn.attemptFirstFactor({
          strategy: 'password',
          password: password.trim(),
        });

        if (result.status === 'complete') {
          await setSignInActive({ session: result.createdSessionId });
          setStep('success');
          setTimeout(() => {
            handleClose();
            onSuccess?.();
          }, 1000);
        } else {
          setErrorMessage(t('auth.invalidCode'));
        }
      }
    } catch (err: any) {
      console.error('Clerk password error:', err);
      const msg =
        err?.errors?.[0]?.longMessage ||
        err?.errors?.[0]?.message ||
        t('auth.invalidCode');
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  // Real Google OAuth SSO Flow via Clerk & expo-auth-session
  const handleGoogleAuth = async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const redirectUrl = AuthSession.makeRedirectUri({
        path: 'sso-callback',
      });
      const { createdSessionId, setActive, signUp } = await startSSOFlow({
        strategy: 'oauth_google',
        redirectUrl,
      });

      if (createdSessionId && setActive) {
        await setActive({ session: createdSessionId });
        setStep('success');
        setTimeout(() => {
          handleClose();
          onSuccess?.();
        }, 1000);
      } else if (signUp?.status === 'missing_requirements') {
        const missing = (signUp as any).missingFields || [];
        if (missing.includes('password')) {
          setFlowType('signUp');
          setStep('password');
        } else {
          setErrorMessage(t('auth.missingRequirements'));
        }
      }
    } catch (err: any) {
      console.error('Google Auth error:', err);
      const msg =
        err?.errors?.[0]?.longMessage ||
        err?.errors?.[0]?.message ||
        'Erreur lors de la connexion avec Google.';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <BottomSheet visible={visible} onClose={handleClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-col pt-1"
      >
        {/* Top Navigation Row (Back button if not in initial step) */}
        <View className="flex-row items-center justify-between mb-3">
          <View className="w-10 h-10 rounded-full bg-primary-soft items-center justify-center">
            {step === 'password' ? (
              <KeyRound size={20} color="#CC4A0E" strokeWidth={2.2} />
            ) : (
              <Sparkles size={20} color="#CC4A0E" strokeWidth={2.2} />
            )}
          </View>

          {step !== 'initial' && (
            <Pressable
              onPress={() => setStep('initial')}
              className="flex-row items-center gap-1 px-2.5 py-1 rounded-full bg-muted active:bg-border"
              accessibilityRole="button"
              accessibilityLabel="Retour"
            >
              <ArrowLeft size={14} color="#6B6258" />
              <Text className="text-xs font-semibold text-ink-soft">Retour</Text>
            </Pressable>
          )}
        </View>

        {/* Title & Subtitle - Stitch Screen #12 */}
        <Text className="text-3xl font-extrabold text-ink text-start tracking-tight mb-1.5">
          {step === 'verify'
            ? t('auth.enterCode', 'Vérification du code')
            : step === 'password'
            ? flowType === 'signUp'
              ? t('auth.setPasswordTitle', 'Créer un mot de passe')
              : t('auth.enterPasswordTitle', 'Saisis ton mot de passe')
            : step === 'email'
            ? t('auth.enterEmailTitle', 'Ton adresse e-mail')
            : t('auth.welcomeTitle', 'Bienvenue')}
        </Text>
        <Text className="text-sm font-medium text-ink-soft text-start mb-6 leading-relaxed">
          {step === 'verify'
            ? t('auth.codeSentTo', { email, defaultValue: `Code envoyé à ${email}` })
            : step === 'password'
            ? flowType === 'signUp'
              ? t('auth.setPasswordSubtitle', 'Définis un mot de passe sécurisé pour ton compte.')
              : t('auth.enterPasswordSubtitle', 'Saisis ton mot de passe universitaire.')
            : step === 'email'
            ? t('auth.enterEmailSubtitle', 'Nous t’enverrons un code de vérification à 6 chiffres.')
            : t('auth.welcomeSubtitle', 'Connecte-toi pour enregistrer et partager ton emploi du temps')}
        </Text>

        {/* Error Feedback */}
        {errorMessage && (
          <View className="flex-row items-center bg-danger/10 border border-danger/30 p-3 rounded-2xl mb-4">
            <AlertCircle size={16} color="#DC2626" />
            <Text className="text-xs font-semibold text-danger ms-2 flex-1">
              {errorMessage}
            </Text>
          </View>
        )}

        {/* STEP 1: INITIAL STITCH SCREEN #12 ACTIONS */}
        {step === 'initial' && (
          <View className="flex-col">
            {/* 1. Continuer avec Google */}
            <Pressable
              onPress={handleGoogleAuth}
              disabled={isLoading}
              className="w-full bg-white py-3.5 px-4 rounded-2xl border border-border/80 shadow-2xs active:scale-[0.99] transition-all flex-row items-center justify-center gap-3 mb-3"
              accessibilityRole="button"
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="#CC4A0E" />
              ) : (
                <>
                  <GoogleIcon />
                  <Text className="text-sm font-bold text-ink">
                    Continuer avec Google
                  </Text>
                </>
              )}
            </Pressable>

            {/* 2. Continuer avec l'e-mail */}
            <Pressable
              onPress={() => setStep('email')}
              disabled={isLoading}
              className="w-full bg-[#FCF2E9] py-3.5 px-4 rounded-2xl border border-primary/20 active:scale-[0.99] transition-all flex-row items-center justify-center gap-3"
              accessibilityRole="button"
            >
              <Mail size={18} color="#CC4A0E" strokeWidth={2.2} />
              <Text className="text-sm font-bold text-primary">
                {"Continuer avec l'e-mail"}
              </Text>
            </Pressable>

            {/* Footer Terms Notice - Stitch Screen #12 */}
            <Text className="text-[11px] text-ink-soft/70 text-center mt-6 mb-1 px-4 leading-normal">
              {"En continuant, tu acceptes les conditions d'utilisation d'EmploiDz"}
            </Text>
          </View>
        )}

        {/* STEP 2: EMAIL INPUT */}
        {step === 'email' && (
          <View className="flex-col space-y-4">
            <Input
              value={email}
              onChangeText={setEmail}
              placeholder={t('auth.emailPlaceholder')}
              keyboardType="email-address"
              autoCapitalize="none"
              autoFocus
              className="mb-3"
            />

            <Button
              variant="default"
              size="default"
              label={isLoading ? '...' : t('auth.sendCode')}
              onPress={handleSendCode}
              loading={isLoading}
              className="w-full"
            />

            <Button
              variant="ghost"
              size="sm"
              label={t('common.cancel')}
              onPress={() => setStep('initial')}
              className="w-full"
            />
          </View>
        )}

        {/* STEP 3: CODE VERIFICATION */}
        {step === 'verify' && (
          <View className="flex-col space-y-4">
            <Input
              value={code}
              onChangeText={handleCodeChange}
              placeholder={t('auth.codePlaceholder')}
              keyboardType="number-pad"
              maxLength={12}
              autoFocus
              className="text-center font-bold text-2xl mb-3"
              style={{ letterSpacing: 6 }}
            />

            <Button
              variant="default"
              size="default"
              label={isLoading ? '...' : t('auth.verifyAndSignIn')}
              onPress={handleVerifyCode}
              loading={isLoading}
              className="w-full"
            />

            <Button
              variant="ghost"
              size="sm"
              label={t('auth.resendCode')}
              onPress={handleSendCode}
              className="w-full"
            />
          </View>
        )}

        {/* STEP 3.5: PASSWORD STEP (WHEN CLERK REQUIRES IT) */}
        {step === 'password' && (
          <View className="flex-col space-y-4">
            <Input
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (errorMessage) setErrorMessage(null);
              }}
              placeholder={t('auth.passwordPlaceholder')}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoFocus
              className="mb-3"
            />

            <Button
              variant="default"
              size="default"
              label={
                isLoading
                  ? '...'
                  : flowType === 'signUp'
                  ? t('auth.completeSignUp')
                  : t('auth.signInWithPassword')
              }
              onPress={handlePasswordSubmit}
              loading={isLoading}
              className="w-full"
            />

            <Button
              variant="ghost"
              size="sm"
              label={t('common.cancel')}
              onPress={() => setStep('initial')}
              className="w-full"
            />
          </View>
        )}

        {/* STEP 4: SUCCESS STATE */}
        {step === 'success' && (
          <View className="items-center justify-center py-6">
            <CheckCircle2 size={48} color="#15803D" />
            <Text className="text-lg font-bold text-success mt-3">
              {t('auth.signInSuccess')}
            </Text>
          </View>
        )}
      </KeyboardAvoidingView>
    </BottomSheet>
  );
};
