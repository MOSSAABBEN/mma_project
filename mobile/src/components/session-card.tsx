import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withRepeat,
  withSequence,
  withDelay,
  useReducedMotion,
} from 'react-native-reanimated';
import {
  User,
  DoorOpen,
  Check,
} from 'lucide-react-native';
import { Session } from '@/types/timetable';
import { cn } from '@/lib/utils';
import { PressableScale } from '@/components/ui/pressable-scale';
import {
  MotionScale,
  MotionDuration,
  SpringConfig,
  MotionEasing,
  PulseConfig,
  MotionOffset,
} from '@/lib/motion';

export type SessionStatus = 'completed' | 'in_progress' | 'upcoming';

export interface SessionCardProps {
  session: Session;
  status?: SessionStatus;
  onPress?: () => void;
  showTimeline?: boolean;
  isFirst?: boolean;
  isLast?: boolean;
  index?: number;
  shouldAnimateMount?: boolean;
}

export const SessionCard: React.FC<SessionCardProps> = ({
  session,
  status = 'upcoming',
  onPress,
  showTimeline = true,
  isFirst = false,
  isLast = false,
  index = 0,
  shouldAnimateMount = false,
}) => {
  const { t } = useTranslation();
  const shouldReduceMotion = useReducedMotion();

  // 1. Staggered fade + slide-up on first mount only (max 8 items, 40ms stagger)
  const cardOpacity = useSharedValue<number>(shouldAnimateMount ? 0 : 1);
  const cardTranslateY = useSharedValue<number>(
    shouldAnimateMount ? MotionOffset.slideUp : 0
  );

  useEffect(() => {
    if (shouldAnimateMount) {
      const staggerDelay = Math.min(index, 7) * MotionDuration.stagger.default;
      if (shouldReduceMotion) {
        cardOpacity.value = withDelay(
          staggerDelay,
          withTiming(1, { duration: MotionDuration.transition.default })
        );
        cardTranslateY.value = 0;
      } else {
        cardOpacity.value = withDelay(
          staggerDelay,
          withTiming(1, {
            duration: MotionDuration.transition.default,
            easing: MotionEasing.outCubic,
          })
        );
        cardTranslateY.value = withDelay(
          staggerDelay,
          withSpring(0, SpringConfig.soft)
        );
      }
    }
  }, [shouldAnimateMount, index, shouldReduceMotion, cardOpacity, cardTranslateY]);

  const cardEnterAnimatedStyle = useAnimatedStyle(() => ({
    opacity: cardOpacity.value,
    transform: [{ translateY: cardTranslateY.value }],
  }));

  // 2. Timeline: Current Dot soft pulsing ring (slow loop, low amplitude)
  const pulseScale = useSharedValue<number>(PulseConfig.minScale);
  const pulseOpacity = useSharedValue<number>(PulseConfig.maxOpacity);

  useEffect(() => {
    if (status === 'in_progress' && !shouldReduceMotion) {
      const halfCycle = PulseConfig.duration / 2;
      pulseScale.value = withRepeat(
        withSequence(
          withTiming(PulseConfig.maxScale, {
            duration: halfCycle,
            easing: MotionEasing.standard,
          }),
          withTiming(PulseConfig.minScale, {
            duration: halfCycle,
            easing: MotionEasing.standard,
          })
        ),
        -1,
        true
      );
      pulseOpacity.value = withRepeat(
        withSequence(
          withTiming(PulseConfig.minOpacity, {
            duration: halfCycle,
            easing: MotionEasing.standard,
          }),
          withTiming(PulseConfig.maxOpacity, {
            duration: halfCycle,
            easing: MotionEasing.standard,
          })
        ),
        -1,
        true
      );
    } else {
      pulseScale.value = PulseConfig.minScale;
      pulseOpacity.value = PulseConfig.minOpacity;
    }
  }, [status, shouldReduceMotion, pulseScale, pulseOpacity]);

  const pulseRingStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
    opacity: pulseOpacity.value,
  }));

  // 3. Timeline: Done check pops in once
  const checkScale = useSharedValue<number>(shouldAnimateMount ? 0 : 1);

  useEffect(() => {
    if (status === 'completed') {
      if (shouldReduceMotion) {
        checkScale.value = 1;
      } else {
        const staggerDelay = shouldAnimateMount
          ? Math.min(index, 7) * MotionDuration.stagger.default + 100
          : 0;
        checkScale.value = withDelay(
          staggerDelay,
          withSpring(1, SpringConfig.pop)
        );
      }
    }
  }, [status, shouldAnimateMount, shouldReduceMotion, index, checkScale]);

  const checkPopStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
  }));

  // Headspace / Stitch Timeline Node
  const renderTimelineNode = () => {
    switch (status) {
      case 'completed':
        return (
          <Animated.View
            style={checkPopStyle}
            className="w-5 h-5 rounded-full bg-cours items-center justify-center shadow-xs"
          >
            <Check size={11} color="#FFFFFF" strokeWidth={3} />
          </Animated.View>
        );

      case 'in_progress':
        return (
          <View className="w-6 h-6 items-center justify-center relative">
            {/* Soft pulsing halo ring */}
            <Animated.View
              style={pulseRingStyle}
              className="absolute inset-0 rounded-full bg-primary/30"
            />
            {/* Core focused dot */}
            <View className="w-5 h-5 rounded-full bg-primary-soft border border-primary/60 items-center justify-center shadow-xs">
              <View className="w-2.5 h-2.5 rounded-full bg-primary" />
            </View>
          </View>
        );

      case 'upcoming':
      default:
        return (
          <View className="w-4 h-4 rounded-full border-2 border-border bg-surface items-center justify-center">
            <View className="w-1.5 h-1.5 rounded-full bg-border" />
          </View>
        );
    }
  };

  // Type accent color for left vertical bar
  const getTypeBarColor = () => {
    switch (session.type) {
      case 'cours':
        return 'bg-cours';
      case 'td':
        return 'bg-td';
      case 'tp':
      default:
        return 'bg-tp';
    }
  };

  const getTypeBadgeStyle = () => {
    switch (session.type) {
      case 'cours':
        return 'bg-cours-soft text-cours';
      case 'td':
        return 'bg-td-soft text-td';
      case 'tp':
      default:
        return 'bg-tp-soft text-tp';
    }
  };

  const getTypeColorHex = () => {
    switch (session.type) {
      case 'cours':
        return '#0F766E';
      case 'td':
        return '#6D28D9';
      case 'tp':
      default:
        return '#C2410C';
    }
  };

  const getTypeTextClass = () => {
    switch (session.type) {
      case 'cours':
        return 'text-cours';
      case 'td':
        return 'text-td';
      case 'tp':
      default:
        return 'text-tp';
    }
  };

  return (
    <Animated.View
      style={cardEnterAnimatedStyle}
      className="flex-row items-start relative mb-3"
    >
      {/* Continuous Vertical Timeline Track */}
      {showTimeline && (
        <View className="items-center w-7 me-2.5 self-stretch">
          {/* Continuous spine line behind: fills down to the current session */}
          {/* Top segment: fills from top down to the current node */}
          <View
            className={cn(
              'absolute top-0 w-[2px]',
              isFirst ? 'top-4' : 'top-0',
              'bottom-1/2',
              status === 'completed' || status === 'in_progress'
                ? 'bg-cours'
                : 'bg-border/70'
            )}
          />
          {/* Bottom segment: continues down to next session */}
          <View
            className={cn(
              'absolute bottom-0 w-[2px]',
              isLast ? 'bottom-[calc(100%-20px)]' : 'bottom-0',
              'top-1/2',
              status === 'completed' ? 'bg-cours' : 'bg-border/70'
            )}
          />

          {/* Node positioned vertically aligned with card title */}
          <View className="mt-3.5 bg-background z-10 py-0.5">
            {renderTimelineNode()}
          </View>
        </View>
      )}

      {/* Session Card Container */}
      <PressableScale
        onPress={onPress}
        scaleTo={MotionScale.card}
        haptic="selection"
        className={cn(
          'flex-1 rounded-2xl bg-surface border border-border/80 overflow-hidden shadow-2xs',
          status === 'in_progress' && 'border-primary/50 shadow-xs ring-1 ring-primary/20',
          status === 'completed' && 'opacity-80'
        )}
        accessibilityRole="button"
        accessibilityLabel={`${session.module}, ${session.type}`}
      >
        <View className="flex-row">
          {/* Left colored accent bar by type */}
          <View className={cn('w-1.5 self-stretch rounded-r-full', getTypeBarColor())} />

          {/* Card Body Content */}
          <View className="flex-1 p-3.5">
            {/* Top Row: Module Title + Type Chip on Left, Time slot on Right */}
            <View className="flex-row items-center justify-between mb-2">
              <View className="flex-row items-center gap-2 flex-1 me-2">
                <Text
                  className="text-base font-bold text-ink text-start tracking-tight"
                  numberOfLines={1}
                >
                  {session.module}
                </Text>

                <View className={cn(getTypeBadgeStyle(), 'px-2 py-0.5 rounded-full')}>
                  <Text className={cn('text-[10px] font-black uppercase tracking-wider', getTypeTextClass())}>
                    {t(`types.${session.type}`, { defaultValue: session.type.toUpperCase() })}
                  </Text>
                </View>
              </View>

              <Text
                className={cn(
                  'text-xs tabular-nums',
                  status === 'in_progress' ? 'font-bold text-primary' : 'font-semibold text-ink-soft'
                )}
              >
                {session.start} — {session.end}
              </Text>
            </View>

            {/* Bottom Row: Teacher with User icon on Left, Room badge on Right */}
            <View className="flex-row items-center justify-between">
              {/* Teacher Info */}
              <View className="flex-row items-center gap-1.5 flex-1 me-2 min-w-0">
                <User size={13} color="#6B6258" />
                <Text
                  className="text-xs font-medium text-ink-soft truncate"
                  numberOfLines={1}
                >
                  {session.teacher || '—'}
                </Text>
              </View>

              {/* Room Badge (Stitch Style) */}
              <View className="bg-muted/70 px-2 py-0.5 rounded-lg flex-row items-center gap-1 shrink-0">
                <DoorOpen size={13} color={getTypeColorHex()} />
                <Text className="text-xs font-bold text-ink">
                  {session.room || t('common.unassigned', 'Salle à désigner')}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </PressableScale>
    </Animated.View>
  );
};
