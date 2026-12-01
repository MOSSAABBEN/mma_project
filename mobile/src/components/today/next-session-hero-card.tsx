import React, { useMemo } from 'react';
import { View, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import Animated, { FadeIn, FadeOut, useReducedMotion } from 'react-native-reanimated';
import { Zap, Clock, DoorOpen, User, CheckCircle2 } from 'lucide-react-native';
import { Session } from '@/types/timetable';
import { cn } from '@/lib/utils';
import { PressableScale } from '@/components/ui/pressable-scale';
import { MotionScale, MotionDuration } from '@/lib/motion';

export interface NextSessionHeroCardProps {
  sessions: Session[];
  onPressSession?: (session: Session) => void;
  /**
   * Optional manual override for current time in "HH:mm" format.
   * If not provided, uses `currentTime` or device system time.
   */
  devNowOverride?: string | null;
  /**
   * Live updating current date object for reactive timing.
   */
  currentTime?: Date;
  /**
   * Whether the currently viewed day is today.
   */
  isToday?: boolean;
}

export const NextSessionHeroCard: React.FC<NextSessionHeroCardProps> = ({
  sessions,
  onPressSession,
  devNowOverride = null,
  currentTime,
  isToday = true,
}) => {
  const { t } = useTranslation();
  const shouldReduceMotion = useReducedMotion();

  // Find the next session (or the current session in progress)
  const { nextSession, countdownText, isCurrent, allDone } = useMemo(() => {
    if (!sessions || sessions.length === 0) {
      return { nextSession: null, countdownText: '', isCurrent: false, allDone: false };
    }

    // Sort sessions by start time
    const sorted = [...sessions].sort((a, b) => a.start.localeCompare(b.start));

    // Determine current time in minutes
    let nowMinutes: number;
    if (devNowOverride) {
      const [h, m] = devNowOverride.split(':').map(Number);
      nowMinutes = (h || 0) * 60 + (m || 0);
    } else {
      const d = currentTime || new Date();
      nowMinutes = d.getHours() * 60 + d.getMinutes();
    }

    // If viewing another day (not today):
    if (!isToday) {
      return {
        nextSession: sorted[0] || null,
        countdownText: sorted[0]?.start ? `à ${sorted[0].start}` : '',
        isCurrent: false,
        allDone: false,
      };
    }

    // 1. Is there any session currently IN PROGRESS right now?
    const inProgressSession = sorted.find((s) => {
      const [startH, startM] = s.start.split(':').map(Number);
      const [endH, endM] = s.end.split(':').map(Number);
      const sMin = (startH || 0) * 60 + (startM || 0);
      const eMin = (endH || 0) * 60 + (endM || 0);
      return nowMinutes >= sMin && nowMinutes <= eMin;
    });

    if (inProgressSession) {
      const [endH, endM] = inProgressSession.end.split(':').map(Number);
      const remainingMin = (endH || 0) * 60 + (endM || 0) - nowMinutes;
      const countdown = remainingMin > 0
        ? t('today.endsInMinutes', { minutes: remainingMin, defaultValue: `se termine dans ${remainingMin} min` })
        : t('today.inProgress', { defaultValue: 'En cours' });
      return {
        nextSession: inProgressSession,
        countdownText: countdown,
        isCurrent: true,
        allDone: false,
      };
    }

    // 2. Is there an UPCOMING session later today?
    const upcomingSession = sorted.find((s) => {
      const [startH, startM] = s.start.split(':').map(Number);
      const sMin = (startH || 0) * 60 + (startM || 0);
      return sMin > nowMinutes;
    });

    if (upcomingSession) {
      const [startH, startM] = upcomingSession.start.split(':').map(Number);
      const diff = (startH || 0) * 60 + (startM || 0) - nowMinutes;
      let countdown = '';
      if (diff <= 60) {
        countdown = t('today.startsInMinutes', {
          minutes: diff,
          defaultValue: `dans ${diff} min`,
        });
      } else {
        const h = Math.floor(diff / 60);
        const m = diff % 60;
        countdown = m > 0 ? `dans ${h}h${m.toString().padStart(2, '0')}` : `dans ${h}h`;
      }
      return {
        nextSession: upcomingSession,
        countdownText: countdown,
        isCurrent: false,
        allDone: false,
      };
    }

    // 3. Neither in progress nor upcoming: ALL sessions for today are completed!
    return {
      nextSession: null,
      countdownText: '',
      isCurrent: false,
      allDone: true,
    };
  }, [sessions, devNowOverride, currentTime, isToday, t]);

  // If all sessions for today are finished, show the Day Completed card
  if (allDone) {
    return (
      <View className="bg-surface rounded-2xl p-4.5 mb-5 border border-border/80 shadow-2xs flex-row items-center gap-3.5">
        <View className="w-11 h-11 rounded-full bg-emerald-500/15 border border-emerald-500/30 items-center justify-center shrink-0">
          <CheckCircle2 size={22} color="#059669" strokeWidth={2.4} />
        </View>
        <View className="flex-1 min-w-0">
          <Text className="text-sm font-black text-ink">
            {t('today.dayCompletedTitle', 'Journée terminée !')}
          </Text>
          <Text className="text-xs font-medium text-ink-soft mt-0.5 leading-4">
            {t('today.dayCompletedSubtitle', "Toutes les séances d'aujourd'hui sont terminées. Bon repos !")}
          </Text>
        </View>
      </View>
    );
  }

  if (!nextSession) return null;

  const getTypeBarColor = () => {
    switch (nextSession.type) {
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
    switch (nextSession.type) {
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
    switch (nextSession.type) {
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
    switch (nextSession.type) {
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
    <PressableScale
      onPress={() => onPressSession?.(nextSession)}
      scaleTo={MotionScale.card}
      haptic="selection"
      className="bg-surface rounded-2xl p-4.5 mb-5 relative overflow-hidden border border-border/80 shadow-xs"
      accessibilityRole="button"
      accessibilityLabel={`${t('today.nextSession')}: ${nextSession.module}`}
    >
      {/* Stitch Left Colored Accent Bar */}
      <View className={cn('absolute left-0 top-0 bottom-0 w-1.5 rounded-r-full', getTypeBarColor())} />

      <View className="ps-1.5">
        {/* Top Row: Pill Badge "Prochaine séance" or "Séance en cours" on Left, Countdown on Right */}
        <View className="flex-row items-center justify-between mb-2.5">
          <View
            className={cn(
              'flex-row items-center gap-1.5 px-3 py-1 rounded-full',
              isCurrent ? 'bg-primary-soft' : getTypeBadgeStyle()
            )}
          >
            <Zap
              size={13}
              color={isCurrent ? '#CC4A0E' : getTypeColorHex()}
              strokeWidth={2.4}
              fill={isCurrent ? '#CC4A0E' : getTypeColorHex()}
            />
            <Text
              className={cn(
                'text-xs font-bold',
                isCurrent ? 'text-primary' : getTypeTextClass()
              )}
            >
              {isCurrent
                ? t('today.currentSession', 'Séance en cours')
                : isToday
                ? t('today.nextSession', 'Prochaine séance')
                : t('today.firstSession', '1ère séance')}
            </Text>
          </View>

          {countdownText ? (
            <Animated.View
              key={countdownText}
              entering={
                shouldReduceMotion
                  ? FadeIn.duration(MotionDuration.micro.default)
                  : FadeIn.duration(MotionDuration.transition.default)
              }
              exiting={FadeOut.duration(MotionDuration.micro.fast)}
              className="flex-row items-center gap-1"
            >
              <Clock size={15} color="#CC4A0E" strokeWidth={2.2} />
              <Text className="text-xs font-bold text-primary tabular-nums">
                {countdownText}
              </Text>
            </Animated.View>
          ) : null}
        </View>

        {/* Middle Row: Module Title + Type Pill on Left, Time slot on Right */}
        <View className="flex-row items-baseline justify-between mb-2.5">
          <View className="flex-row items-center gap-2 flex-1 me-2">
            <Text className="text-2xl font-black text-ink tracking-tight" numberOfLines={1}>
              {nextSession.module}
            </Text>
            <View className={cn(getTypeBadgeStyle(), 'px-2.5 py-0.5 rounded-full')}>
              <Text className={cn('text-[11px] font-black uppercase tracking-wider', getTypeTextClass())}>
                {t(`types.${nextSession.type}`, { defaultValue: nextSession.type.toUpperCase() })}
              </Text>
            </View>
          </View>

          <Text className="text-sm font-semibold text-ink-soft tabular-nums">
            {nextSession.start} — {nextSession.end}
          </Text>
        </View>

        {/* Stitch Inset 2-Column Metadata Box: Salle & Enseignant */}
        <View className="bg-background/90 border border-border/60 rounded-xl p-3 flex-row items-center">
          {/* Column 1: Salle */}
          <View className="flex-1 flex-row items-center gap-2.5 min-w-0 pe-2 border-r border-border/60">
            <DoorOpen size={18} color={getTypeColorHex()} strokeWidth={2} />
            <View className="flex-col min-w-0 flex-1">
              <Text className="text-[10px] font-semibold text-ink-soft uppercase tracking-wider">
                {t('common.room', 'Salle')}
              </Text>
              <Text className="text-sm font-bold text-ink truncate" numberOfLines={1}>
                {nextSession.room || t('common.unassigned', 'Salle à désigner')}
              </Text>
            </View>
          </View>

          {/* Column 2: Enseignant */}
          <View className="flex-1 flex-row items-center gap-2.5 min-w-0 ps-3">
            <User size={18} color={getTypeColorHex()} strokeWidth={2} />
            <View className="flex-col min-w-0 flex-1">
              <Text className="text-[10px] font-semibold text-ink-soft uppercase tracking-wider">
                {t('common.teacher', 'Enseignant')}
              </Text>
              <Text className="text-sm font-bold text-ink truncate" numberOfLines={1}>
                {nextSession.teacher || '—'}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </PressableScale>
  );
};
