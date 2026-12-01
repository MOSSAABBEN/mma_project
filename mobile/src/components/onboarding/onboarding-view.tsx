import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Camera,
  Clock,
  Sparkles,
  ScanLine,
  Layers,
  Bell,
  ArrowRight,
} from 'lucide-react-native';
import { SignInSheet } from '@/components/auth/sign-in-sheet';
import { JoinTimetableModal } from '@/components/join/join-timetable-modal';

export interface OnboardingViewProps {
  onFinish: () => void;
}

export const OnboardingView: React.FC<OnboardingViewProps> = ({ onFinish }) => {
  const [signInVisible, setSignInVisible] = useState(false);
  const [joinModalVisible, setJoinModalVisible] = useState(false);

  // Subtle floating motion for tactile session cards
  const floatAnim = useSharedValue(0);

  useEffect(() => {
    floatAnim.value = withRepeat(
      withTiming(6, {
        duration: 2400,
        easing: Easing.inOut(Easing.sin),
      }),
      -1,
      true
    );
  }, [floatAnim]);

  const card1Anim = useAnimatedStyle(() => ({
    transform: [{ translateY: -floatAnim.value * 0.8 }, { rotate: '-6deg' }],
  }));

  const card2Anim = useAnimatedStyle(() => ({
    transform: [{ translateY: floatAnim.value }, { rotate: '6deg' }],
  }));

  const card3Anim = useAnimatedStyle(() => ({
    transform: [{ translateY: -floatAnim.value * 0.6 }, { rotate: '-3deg' }],
  }));

  const handleFinishOnboarding = async () => {
    try {
      await AsyncStorage.setItem('@has_onboarded', 'true');
    } catch {
      // ignore storage error
    }
    onFinish();
  };

  return (
    <SafeAreaView className="flex-1 bg-surface justify-between">
      {/* Background Ambient Glows */}
      <View
        pointerEvents="none"
        style={StyleSheet.absoluteFill}
        className="overflow-hidden"
      >
        <View className="absolute -top-20 -left-16 w-72 h-72 rounded-full bg-secondary-fixed-dim/30 blur-3xl" />
        <View className="absolute top-1/3 -right-20 w-64 h-64 rounded-full bg-cours-soft/30 blur-3xl" />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'space-between' }}
        className="px-5 pb-6 pt-2"
      >
        <View>
          {/* Header Bar - Stitch Screen #5 */}
          <View className="flex-row items-center justify-between pt-2 pb-3">
            <View className="flex-row items-center">
              <Text className="text-2xl font-black text-ink tracking-tight">
                Emploi<Text className="text-primary">Dz</Text>
              </Text>
              <View className="w-2 h-2 rounded-full bg-primary ms-1 mt-1 animate-pulse" />
            </View>

            <View className="px-3 py-1 rounded-full bg-surface-container-high border border-border/60">
              <Text className="text-[11px] font-bold tracking-wider text-ink-soft uppercase">
                Algérie • Constantine 2
              </Text>
            </View>
          </View>

          {/* Central Tactile Stage with Floating Session Cards & Scanner Hub */}
          <View className="relative w-full h-[280px] my-3 items-center justify-center">
            {/* Concentric Radar Rings in Background */}
            <View
              pointerEvents="none"
              className="absolute w-64 h-64 rounded-full border border-dashed border-border/80 items-center justify-center bg-gradient-to-b from-surface-container to-surface-container-low"
            >
              <View className="w-44 h-44 rounded-full border border-dashed border-border/60" />
            </View>

            {/* CARD 1: Top-Left "Cours" CABD (Tilted -6deg) */}
            <Animated.View
              style={[
                {
                  position: 'absolute',
                  top: 10,
                  left: 4,
                  zIndex: 2,
                },
                card1Anim,
              ]}
              className="bg-white rounded-2xl shadow-md p-3 w-38 border border-border/80"
            >
              <View className="flex-row items-center justify-between mb-1.5">
                <View className="px-2 py-0.5 rounded-full bg-cours-soft">
                  <Text className="text-[10px] font-bold text-cours">
                    Cours
                  </Text>
                </View>
                <Text className="text-[11px] font-bold text-ink-soft">
                  S21
                </Text>
              </View>
              <Text className="text-base font-extrabold text-ink mb-1">
                CABD
              </Text>
              <View className="flex-row items-center gap-1">
                <Clock size={12} color="#6B6258" />
                <Text className="text-[11px] text-ink-soft">
                  08:00 - 09:30
                </Text>
              </View>
            </Animated.View>

            {/* CARD 2: Right "TP" COMPIL2 (Tilted +6deg) */}
            <Animated.View
              style={[
                {
                  position: 'absolute',
                  top: 25,
                  right: 4,
                  zIndex: 2,
                },
                card2Anim,
              ]}
              className="bg-white rounded-2xl shadow-md p-3 w-38 border border-border/80"
            >
              <View className="flex-row items-center justify-between mb-1.5">
                <View className="px-2 py-0.5 rounded-full bg-secondary-fixed">
                  <Text className="text-[10px] font-bold text-tp">
                    TP
                  </Text>
                </View>
                <Text className="text-[11px] font-bold text-ink-soft">
                  TP10
                </Text>
              </View>
              <Text className="text-base font-extrabold text-ink mb-1">
                COMPIL2
              </Text>
              <View className="flex-row items-center gap-1">
                <Clock size={12} color="#6B6258" />
                <Text className="text-[11px] text-ink-soft">
                  09:40 - 11:10
                </Text>
              </View>
            </Animated.View>

            {/* CARD 3: Bottom "TD" DM (Tilted -3deg) */}
            <Animated.View
              style={[
                {
                  position: 'absolute',
                  bottom: 8,
                  left: 20,
                  zIndex: 2,
                },
                card3Anim,
              ]}
              className="bg-white rounded-2xl shadow-md p-3 w-36 border border-border/80"
            >
              <View className="flex-row items-center justify-between mb-1.5">
                <View className="px-2 py-0.5 rounded-full bg-td-soft">
                  <Text className="text-[10px] font-bold text-td">
                    TD
                  </Text>
                </View>
                <Text className="text-[11px] font-bold text-ink-soft">
                  S18
                </Text>
              </View>
              <Text className="text-base font-extrabold text-ink mb-1">
                DM
              </Text>
              <View className="flex-row items-center gap-1">
                <Clock size={12} color="#6B6258" />
                <Text className="text-[11px] text-ink-soft">
                  13:00 - 14:30
                </Text>
              </View>
            </Animated.View>

            {/* CARD 4: Center Optical Scanner / AI Hub */}
            <View className="relative z-10 items-center justify-center p-3 rounded-3xl bg-white shadow-xl border border-border/90">
              <View className="relative w-15 h-15 rounded-full bg-secondary-fixed items-center justify-center" style={{ width: 60, height: 60 }}>
                <View className="absolute inset-0 rounded-full bg-primary/20 animate-ping" />
                <Camera size={28} color="#CC4A0E" strokeWidth={2.2} />
              </View>

              {/* Scan Beam Indicator Pill */}
              <View className="mt-2 flex-row items-center gap-1.5 px-3 py-0.5 rounded-full bg-surface-container-high border border-border/60">
                <View className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                <Text className="text-[10px] font-bold text-ink">
                  IA Reconnaissance
                </Text>
              </View>
            </View>
          </View>

          {/* Editorial Typography & Value Proposition - Stitch Screen #5 */}
          <View className="items-center text-center mt-2 mb-4 px-2">
            {/* University Pill */}
            <View className="flex-row items-center gap-1.5 mb-2.5 px-3.5 py-1 rounded-full bg-surface-container border border-border/60">
              <Sparkles size={14} color="#CC4A0E" />
              <Text className="text-xs font-bold text-ink">
                {"100% synchronisé avec l'affichage faculté"}
              </Text>
            </View>

            <Text className="text-2xl font-black text-ink text-center tracking-tight leading-8 mb-2">
              Ton emploi du temps,{'\n'}en une photo.
            </Text>

            <Text className="text-xs text-ink-soft text-center leading-5 px-3">
              Scanne ton tableau de cours papier et accède instantanément aux séances de ton groupe, sans ressaisie.
            </Text>
          </View>

          {/* Delight Micro-Proof Feature Row - Stitch Screen #5 */}
          <View className="flex-row py-3 px-3 mb-5 rounded-2xl bg-surface-container-low border border-border/70 justify-between">
            <View className="flex-1 items-center text-center px-1">
              <ScanLine size={18} color="#CC4A0E" />
              <Text className="text-xs font-bold text-ink mt-1">
                Capture
              </Text>
              <Text className="text-[10px] text-ink-soft">
                Photo nette
              </Text>
            </View>

            <View className="w-[1px] h-8 bg-border self-center" />

            <View className="flex-1 items-center text-center px-1">
              <Layers size={18} color="#0F766E" />
              <Text className="text-xs font-bold text-ink mt-1">
                Tri Auto
              </Text>
              <Text className="text-[10px] text-ink-soft">
                Cours, TD, TP
              </Text>
            </View>

            <View className="w-[1px] h-8 bg-border self-center" />

            <View className="flex-1 items-center text-center px-1">
              <Bell size={18} color="#9D4300" />
              <Text className="text-xs font-bold text-ink mt-1">
                Alertes
              </Text>
              <Text className="text-[10px] text-ink-soft">
                Changements
              </Text>
            </View>
          </View>
        </View>

        {/* Bottom Actions - Stitch Screen #5 */}
        <View className="w-full flex-col items-center gap-2 pt-1">
          {/* Primary Action Button: Commencer */}
          <Pressable
            onPress={handleFinishOnboarding}
            className="w-full h-13 py-3.5 rounded-full bg-primary flex-row items-center justify-center gap-2 active:opacity-90 shadow-md min-h-[50px]"
          >
            <Text className="text-base font-bold text-white">
              Commencer
            </Text>
            <ArrowRight size={18} color="#FFFFFF" strokeWidth={2.4} />
          </Pressable>

          {/* Alternative Flow: J'ai déjà un code de groupe */}
          <Pressable
            onPress={() => setJoinModalVisible(true)}
            className="py-2.5 px-4 rounded-full active:opacity-60"
          >
            <Text className="text-xs font-semibold text-ink-soft">
              {"J'ai déjà un code de groupe"}
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Join Timetable Modal Hook */}
      <JoinTimetableModal
        visible={joinModalVisible}
        onClose={() => setJoinModalVisible(false)}
        onSuccess={() => {
          setJoinModalVisible(false);
          handleFinishOnboarding();
        }}
      />

      {/* Luma Sign-in Bottom Sheet */}
      <SignInSheet
        visible={signInVisible}
        onClose={() => setSignInVisible(false)}
        onSuccess={handleFinishOnboarding}
      />
    </SafeAreaView>
  );
};

