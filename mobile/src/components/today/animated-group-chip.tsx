import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  interpolateColor,
  withTiming,
  useReducedMotion,
} from 'react-native-reanimated';
import { PressableScale } from '@/components/ui/pressable-scale';
import { MotionScale, MotionDuration, MotionEasing } from '@/lib/motion';

export interface AnimatedGroupChipProps {
  label: string;
  icon?: (color: string) => React.ReactNode;
  isSelected: boolean;
  onPress: () => void;
  onLongPress?: () => void;
  accessibilityLabel?: string;
  variant?: 'primary' | 'teal';
  size?: 'default' | 'sm';
}

export const AnimatedGroupChip: React.FC<AnimatedGroupChipProps> = ({
  label,
  icon,
  isSelected,
  onPress,
  onLongPress,
  accessibilityLabel,
  variant = 'primary',
  size = 'default',
}) => {
  const shouldReduceMotion = useReducedMotion();
  const progress = useSharedValue<number>(isSelected ? 1 : 0);

  useEffect(() => {
    if (shouldReduceMotion) {
      progress.value = isSelected ? 1 : 0;
    } else {
      progress.value = withTiming(isSelected ? 1 : 0, {
        duration: MotionDuration.transition.fast,
        easing: MotionEasing.outCubic,
      });
    }
  }, [isSelected, shouldReduceMotion, progress]);

  const activeColor = variant === 'teal' ? '#006861' : '#CC4A0E';
  const inactiveTextColor = variant === 'teal' ? '#006861' : '#1F1B16';

  const animatedContainerStyle = useAnimatedStyle(() => {
    const backgroundColor = interpolateColor(
      progress.value,
      [0, 1],
      ['#FFFFFF', activeColor]
    );
    const borderColor = interpolateColor(
      progress.value,
      [0, 1],
      ['#E6E0D8', activeColor]
    );

    return {
      backgroundColor,
      borderColor,
    };
  });

  const animatedSelectedTextStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
  }));

  const animatedUnselectedTextStyle = useAnimatedStyle(() => ({
    opacity: 1 - progress.value,
  }));

  const isSmall = size === 'sm';

  return (
    <PressableScale
      onPress={onPress}
      onLongPress={onLongPress}
      scaleTo={MotionScale.chip}
      haptic="selection"
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected }}
      accessibilityLabel={accessibilityLabel || label}
    >
      <Animated.View
        style={[
          animatedContainerStyle,
          {
            flexDirection: 'row',
            alignItems: 'center',
            borderRadius: 9999,
            borderWidth: 1,
            paddingHorizontal: isSmall ? 14 : 16,
            paddingVertical: isSmall ? 7 : 8,
          },
        ]}
      >
        {/* Animated Icon with cross-fade */}
        {icon && (
          <View
            style={{
              width: isSmall ? 15 : 16,
              height: isSmall ? 15 : 16,
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              marginEnd: 6,
            }}
          >
            <Animated.View
              style={[
                animatedUnselectedTextStyle,
                { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
              ]}
            >
              {icon(inactiveTextColor)}
            </Animated.View>
            <Animated.View
              style={[
                animatedSelectedTextStyle,
                { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
              ]}
            >
              {icon('#FFFFFF')}
            </Animated.View>
          </View>
        )}

        {/* Text with Cross-fade stack for smooth color transition */}
        <View style={{ position: 'relative', justifyContent: 'center' }}>
          {/* Measure natural size with invisible base text */}
          <Text
            style={{
              fontSize: isSmall ? 12 : 14,
              fontWeight: '700',
              opacity: 0,
            }}
          >
            {label}
          </Text>

          {/* Unselected Text (Ink or Teal) */}
          <Animated.View
            style={[
              animatedUnselectedTextStyle,
              { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, justifyContent: 'center' },
            ]}
          >
            <Text
              style={{
                fontSize: isSmall ? 12 : 14,
                fontWeight: '700',
                color: inactiveTextColor,
              }}
            >
              {label}
            </Text>
          </Animated.View>

          {/* Selected Text (White) */}
          <Animated.View
            style={[
              animatedSelectedTextStyle,
              { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, justifyContent: 'center' },
            ]}
          >
            <Text
              style={{
                fontSize: isSmall ? 12 : 14,
                fontWeight: '700',
                color: '#FFFFFF',
              }}
            >
              {label}
            </Text>
          </Animated.View>
        </View>
      </Animated.View>
    </PressableScale>
  );
};
