import React from 'react';
import {
  Pressable,
  PressableProps,
  PressableStateCallbackType,
  GestureResponderEvent,
  StyleProp,
  ViewStyle,
  StyleSheet,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  useReducedMotion,
} from 'react-native-reanimated';
import {
  SpringConfig,
  MotionDuration,
  MotionScale,
  MotionOpacity,
} from '@/lib/motion';
import { triggerHaptic, HapticLevel } from '@/lib/haptics';

export interface PressableScaleProps extends Omit<PressableProps, 'style'> {
  /**
   * The target scale when pressed down. Defaults to 0.97.
   */
  scaleTo?: number;
  /**
   * The target opacity when pressed down. Defaults to 0.90.
   */
  opacityTo?: number;
  /**
   * Haptic feedback level to trigger on press ('selection' | 'success' | 'error' | 'none').
   * Defaults to 'none'.
   */
  haptic?: HapticLevel;
  className?: string;
  style?: StyleProp<ViewStyle> | ((state: PressableStateCallbackType) => StyleProp<ViewStyle>);
}

export const PressableScale = React.forwardRef<any, PressableScaleProps>(
  (
    {
      scaleTo = MotionScale.button,
      opacityTo = MotionOpacity.pressed,
      haptic = 'none',
      style,
      onPressIn,
      onPressOut,
      onPress,
      children,
      className,
      ...props
    },
    ref
  ) => {
    const scale = useSharedValue(1);
    const opacity = useSharedValue(1);
    const shouldReduceMotion = useReducedMotion();

    const handlePressIn = (event: GestureResponderEvent) => {
      if (!shouldReduceMotion) {
        scale.value = withSpring(scaleTo, SpringConfig.snappy);
      }
      opacity.value = withTiming(opacityTo, {
        duration: MotionDuration.micro.fast,
      });
      onPressIn?.(event);
    };

    const handlePressOut = (event: GestureResponderEvent) => {
      if (!shouldReduceMotion) {
        scale.value = withSpring(1, SpringConfig.snappy);
      }
      opacity.value = withTiming(1, {
        duration: MotionDuration.micro.default,
      });
      onPressOut?.(event);
    };

    const handlePress = (event: GestureResponderEvent) => {
      if (haptic !== 'none') {
        triggerHaptic(haptic);
      }
      onPress?.(event);
    };

    const animatedStyle = useAnimatedStyle(() => {
      return {
        transform: [{ scale: scale.value }],
        opacity: opacity.value,
      };
    });

    const isFlex1 = className ? /\bflex-1\b/.test(className) : false;
    const isWFull = className ? /\bw-full\b/.test(className) : false;

    // Resolve any layout flags for the outer animated wrapper so flexbox remains identical
    const resolvedStyle =
      typeof style === 'function'
        ? style({ pressed: false, hovered: false, focused: false } as PressableStateCallbackType)
        : style;
    const flattened = StyleSheet.flatten(resolvedStyle);

    const layoutStyle: ViewStyle = {};
    if (isFlex1 || (flattened && flattened.flex !== undefined)) {
      layoutStyle.flex = flattened?.flex ?? 1;
    }
    if (isWFull || (flattened && flattened.width === '100%')) {
      layoutStyle.width = '100%';
    }
    if (flattened && flattened.alignSelf) {
      layoutStyle.alignSelf = flattened.alignSelf;
    }

    return (
      <Animated.View style={[layoutStyle, animatedStyle]}>
        <Pressable
          ref={ref}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onPress={handlePress}
          className={className}
          style={style}
          {...props}
        >
          {children}
        </Pressable>
      </Animated.View>
    );
  }
);

PressableScale.displayName = 'PressableScale';
