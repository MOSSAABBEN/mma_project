import React, { useEffect } from 'react';
import {
  Modal,
  View,
  Pressable,
  type ViewProps,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  useReducedMotion,
} from 'react-native-reanimated';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import { X } from 'lucide-react-native';
import { cn } from '@/lib/utils';
import { SpringConfig, MotionDuration, MotionScale } from '@/lib/motion';
import { PressableScale } from '@/components/ui/pressable-scale';

export interface BottomSheetProps extends ViewProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
  showCloseButton?: boolean;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({
  visible,
  onClose,
  children,
  className,
  showCloseButton = true,
  ...props
}) => {
  const shouldReduceMotion = useReducedMotion();
  const sheetTranslateY = useSharedValue<number>(400);
  const backdropOpacity = useSharedValue<number>(0);

  const handleDismiss = () => {
    if (shouldReduceMotion) {
      onClose();
      return;
    }
    backdropOpacity.value = withTiming(0, {
      duration: MotionDuration.transition.fast,
    });
    sheetTranslateY.value = withTiming(
      500,
      { duration: MotionDuration.transition.fast },
      () => {
        runOnJS(onClose)();
      }
    );
  };

  // Drag handle pan gesture for swipe-down to close
  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      'worklet';
      if (event.translationY > 0) {
        sheetTranslateY.value = event.translationY;
      }
    })
    .onEnd((event) => {
      'worklet';
      if (event.translationY > 120 || event.velocityY > 600) {
        backdropOpacity.value = withTiming(0, {
          duration: MotionDuration.transition.fast,
        });
        sheetTranslateY.value = withTiming(
          500,
          { duration: MotionDuration.transition.fast },
          () => {
            runOnJS(onClose)();
          }
        );
      } else {
        sheetTranslateY.value = withSpring(0, SpringConfig.soft);
      }
    });

  useEffect(() => {
    if (visible) {
      if (shouldReduceMotion) {
        sheetTranslateY.value = 0;
        backdropOpacity.value = withTiming(1, {
          duration: MotionDuration.transition.default,
        });
      } else {
        sheetTranslateY.value = 400;
        backdropOpacity.value = 0;
        sheetTranslateY.value = withSpring(0, SpringConfig.soft);
        backdropOpacity.value = withTiming(1, {
          duration: MotionDuration.transition.default,
        });
      }
    }
  }, [visible, shouldReduceMotion]);

  const backdropAnimatedStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  const sheetAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: sheetTranslateY.value }],
  }));

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={handleDismiss}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 justify-end"
      >
        {/* Dimmed Backdrop Fade */}
        <Animated.View
          style={[
            backdropAnimatedStyle,
            {
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(31, 27, 22, 0.45)',
            },
          ]}
        >
          <Pressable
            style={{ flex: 1 }}
            onPress={handleDismiss}
            accessibilityLabel="Fermer le panneau"
            accessibilityRole="button"
          />
        </Animated.View>

        {/* Sheet Content Container with Spring Slide-up */}
        <Animated.View
          style={[sheetAnimatedStyle]}
          className={cn(
            'bg-surface rounded-t-3xl border-t border-border px-5 pt-1 pb-6 max-h-[90%]',
            className
          )}
          {...props}
        >
          {/* Drag Handle with Gesture Detector */}
          <GestureDetector gesture={panGesture}>
            <View
              className="w-full py-2.5 items-center justify-center"
              accessibilityRole="adjustable"
              accessibilityLabel="Poignée de glissement pour fermer"
            >
              <View className="w-12 h-1.5 rounded-full bg-border" />
            </View>
          </GestureDetector>

          {/* Close button on top-end */}
          {showCloseButton && (
            <PressableScale
              onPress={handleDismiss}
              scaleTo={MotionScale.button}
              haptic="selection"
              className="absolute top-3 end-4 w-9 h-9 rounded-full bg-muted items-center justify-center active:bg-border z-10"
              accessibilityRole="button"
              accessibilityLabel="Fermer"
            >
              <X size={18} color="#1F1B16" />
            </PressableScale>
          )}

          {children}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
};
