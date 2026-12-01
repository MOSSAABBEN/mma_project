import React, { useState, useEffect } from 'react';
import { View, Text, LayoutChangeEvent } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withSequence,
  useReducedMotion,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { CalendarCheck2, CalendarDays, Settings as SettingsIcon } from 'lucide-react-native';
import { PressableScale } from '@/components/ui/pressable-scale';
import {
  MotionScale,
  SpringConfig,
  MotionDuration,
  MotionEasing,
} from '@/lib/motion';
import { useTimetableStore } from '@/store/timetable-store';

export interface TabRoute {
  key: string;
  name: string;
  params?: any;
}

export interface FloatingTabBarProps {
  state: {
    index: number;
    routes: { key: string; name: string; params?: any }[];
  };
  descriptors: Record<string, { options: { href?: any; title?: string } }>;
  navigation: {
    emit: (event: any) => any;
    navigate: (name: string) => void;
  };
}

interface TabLayout {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface TabItemProps {
  route: TabRoute;
  isFocused: boolean;
  onPress: () => void;
  label: string;
  Icon: React.ComponentType<{ size: number; color: string; strokeWidth?: number }>;
  onLayout: (layout: TabLayout) => void;
  shouldReduceMotion: boolean | null;
}

const TabItem: React.FC<TabItemProps> = ({
  route,
  isFocused,
  onPress,
  label,
  Icon,
  onLayout,
  shouldReduceMotion,
}) => {
  // Icon scale animation: snappy pop on select
  const iconScale = useSharedValue<number>(isFocused ? 1.12 : 1.0);
  const colorProgress = useSharedValue<number>(isFocused ? 1 : 0);

  useEffect(() => {
    if (isFocused) {
      if (!shouldReduceMotion) {
        iconScale.value = withSequence(
          withSpring(1.18, SpringConfig.snappy),
          withSpring(1.12, SpringConfig.soft)
        );
        colorProgress.value = withTiming(1, {
          duration: MotionDuration.transition.fast,
          easing: MotionEasing.outCubic,
        });
      } else {
        iconScale.value = 1.0;
        colorProgress.value = 1;
      }
    } else {
      if (!shouldReduceMotion) {
        iconScale.value = withSpring(1.0, SpringConfig.soft);
        colorProgress.value = withTiming(0, {
          duration: MotionDuration.transition.fast,
          easing: MotionEasing.outCubic,
        });
      } else {
        iconScale.value = 1.0;
        colorProgress.value = 0;
      }
    }
  }, [isFocused, shouldReduceMotion, iconScale, colorProgress]);

  const animatedIconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: iconScale.value }],
  }));

  const activeTextStyle = useAnimatedStyle(() => ({
    opacity: colorProgress.value,
  }));

  const inactiveTextStyle = useAnimatedStyle(() => ({
    opacity: 1 - colorProgress.value,
  }));

  const handleLayout = (e: LayoutChangeEvent) => {
    onLayout(e.nativeEvent.layout);
  };

  return (
    <View
      onLayout={handleLayout}
      className="flex-1"
    >
      <PressableScale
        onPress={onPress}
        scaleTo={MotionScale.tab}
        haptic="selection"
        className="flex-row items-center justify-center py-2.5 px-3 rounded-full"
        accessibilityRole="button"
        accessibilityState={{ selected: isFocused }}
        accessibilityLabel={label}
      >
        {/* Animated Icon with subtle scale and cross-fade color */}
        <Animated.View style={animatedIconStyle} className="items-center justify-center me-1.5 relative">
          <View style={{ width: 18, height: 18, position: 'relative' }}>
            <Animated.View style={[inactiveTextStyle, { position: 'absolute', top: 0, left: 0 }]}>
              <Icon size={18} color="#6B6258" strokeWidth={1.8} />
            </Animated.View>
            <Animated.View style={[activeTextStyle, { position: 'absolute', top: 0, left: 0 }]}>
              <Icon size={18} color="#FFFFFF" strokeWidth={2.4} />
            </Animated.View>
          </View>
        </Animated.View>

        {/* Tab Label with cross-faded color */}
        <View style={{ position: 'relative', justifyContent: 'center' }}>
          {/* Base invisible text to keep natural dimensions */}
          <Text
            numberOfLines={1}
            style={{ fontSize: 12, fontWeight: '700', opacity: 0 }}
          >
            {label}
          </Text>

          {/* Inactive Muted Text */}
          <Animated.View
            style={[
              inactiveTextStyle,
              { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, justifyContent: 'center' },
            ]}
          >
            <Text
              numberOfLines={1}
              style={{ fontSize: 12, fontWeight: '600', color: '#6B6258' }}
            >
              {label}
            </Text>
          </Animated.View>

          {/* Active White Text */}
          <Animated.View
            style={[
              activeTextStyle,
              { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, justifyContent: 'center' },
            ]}
          >
            <Text
              numberOfLines={1}
              style={{ fontSize: 12, fontWeight: '700', color: '#FFFFFF' }}
            >
              {label}
            </Text>
          </Animated.View>
        </View>
      </PressableScale>
    </View>
  );
};

export const FloatingTabBar: React.FC<FloatingTabBarProps> = ({
  state,
  descriptors,
  navigation,
}) => {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const language = useTimetableStore((s) => s.language);
  const isRTL = language === 'ar';
  const shouldReduceMotion = useReducedMotion();

  // Only render visible tabs (filter out review, sso-callback, etc.)
  const visibleRoutes = state.routes.filter((route: TabRoute) => {
    const descriptor = descriptors[route.key];
    const options = descriptor?.options;
    return options?.href !== null && ['index', 'week', 'settings'].includes(route.name);
  });

  const getTabMeta = (name: string) => {
    switch (name) {
      case 'index':
        return {
          label: t('common.today', "Aujourd'hui"),
          Icon: CalendarCheck2,
        };
      case 'week':
        return {
          label: t('common.week', 'Semaine'),
          Icon: CalendarDays,
        };
      case 'settings':
      default:
        return {
          label: t('common.settings', 'Réglages'),
          Icon: SettingsIcon,
        };
    }
  };

  // Measured layouts of tabs for the sliding pill
  const [tabLayouts, setTabLayouts] = useState<Record<string, TabLayout>>({});

  const handleTabLayout = (key: string, layout: TabLayout) => {
    setTabLayouts((prev) => {
      if (
        prev[key]?.x === layout.x &&
        prev[key]?.y === layout.y &&
        prev[key]?.width === layout.width &&
        prev[key]?.height === layout.height
      ) {
        return prev;
      }
      return { ...prev, [key]: layout };
    });
  };

  // Reanimated shared values for sliding pill
  const pillX = useSharedValue<number>(0);
  const pillY = useSharedValue<number>(0);
  const pillWidth = useSharedValue<number>(0);
  const pillHeight = useSharedValue<number>(0);
  const pillOpacity = useSharedValue<number>(0);

  const activeRouteKey = state.routes[state.index]?.key;
  const activeLayout = activeRouteKey ? tabLayouts[activeRouteKey] : null;

  useEffect(() => {
    if (!activeLayout) return;

    if (pillOpacity.value === 0) {
      // First placement: snap directly to position and fade in
      pillX.value = activeLayout.x;
      pillY.value = activeLayout.y;
      pillWidth.value = activeLayout.width;
      pillHeight.value = activeLayout.height;
      pillOpacity.value = withTiming(1, {
        duration: MotionDuration.transition.fast,
      });
    } else {
      // Slide between tabs with snappy spring
      if (shouldReduceMotion) {
        pillX.value = withTiming(activeLayout.x, {
          duration: MotionDuration.transition.default,
        });
        pillY.value = withTiming(activeLayout.y, {
          duration: MotionDuration.transition.default,
        });
        pillWidth.value = withTiming(activeLayout.width, {
          duration: MotionDuration.transition.default,
        });
        pillHeight.value = withTiming(activeLayout.height, {
          duration: MotionDuration.transition.default,
        });
      } else {
        pillX.value = withSpring(activeLayout.x, SpringConfig.snappy);
        pillY.value = withSpring(activeLayout.y, SpringConfig.snappy);
        pillWidth.value = withSpring(activeLayout.width, SpringConfig.snappy);
        pillHeight.value = withSpring(activeLayout.height, SpringConfig.snappy);
      }
    }
  }, [
    activeLayout,
    shouldReduceMotion,
    pillX,
    pillY,
    pillWidth,
    pillHeight,
    pillOpacity,
  ]);

  const pillAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: pillX.value },
      { translateY: pillY.value },
    ],
    width: pillWidth.value,
    height: pillHeight.value,
    opacity: pillOpacity.value,
  }));

  const bottomOffset = Math.max(16, (insets.bottom || 0) + 6);

  return (
    <View
      pointerEvents="box-none"
      className="absolute left-0 right-0 z-40 items-center px-6"
      style={{
        bottom: bottomOffset,
      }}
    >
      <View
        className="w-full max-w-[390px] rounded-full bg-surface/95 border border-border/80 p-1.5 flex-row items-center justify-between relative shadow-sm"
        style={{
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.08,
          shadowRadius: 10,
          elevation: 6,
          flexDirection: isRTL ? 'row-reverse' : 'row',
        }}
      >
        {/* Animated Sliding Orange Pill */}
        <Animated.View
          pointerEvents="none"
          style={[
            pillAnimatedStyle,
            {
              position: 'absolute',
              backgroundColor: '#CC4A0E',
              borderRadius: 9999,
              shadowColor: '#CC4A0E',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.25,
              shadowRadius: 4,
              elevation: 2,
            },
          ]}
        />

        {/* Tab Items */}
        {visibleRoutes.map((route: TabRoute) => {
          const isFocused = state.routes[state.index].key === route.key;
          const { label, Icon } = getTabMeta(route.name);

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <TabItem
              key={route.key}
              route={route}
              isFocused={isFocused}
              onPress={onPress}
              label={label}
              Icon={Icon}
              onLayout={(layout) => handleTabLayout(route.key, layout)}
              shouldReduceMotion={shouldReduceMotion}
            />
          );
        })}
      </View>
    </View>
  );
};
