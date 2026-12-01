import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Alert,
  LayoutChangeEvent,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  useReducedMotion,
} from 'react-native-reanimated';
import { PressableScale } from '@/components/ui/pressable-scale';
import {
  MotionScale,
  SpringConfig,
  MotionDuration,
  MotionEasing,
  MotionOffset,
} from '@/lib/motion';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useTranslation } from 'react-i18next';
import { format } from 'date-fns';
import { fr, arDZ } from 'date-fns/locale';
import {
  Clock,
  User,
  DoorOpen,
  Coffee,
  Cloud,
  Check,
  Share2,
  Users,
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useTimetableStore } from '@/store/timetable-store';
import { exportTimetableToCalendar } from '@/lib/ics-exporter';
import { SessionDetailSheet } from '@/components/session-detail-sheet';
import { AddMenu } from '@/components/add-menu';
import { EmptyState } from '@/components/ui/empty-state';
import { AbsenceBadge } from '@/components/absence/absence-badge';
import { ImportOptionsModal } from '@/components/import/import-options-modal';
import { ExtractionLoadingModal } from '@/components/import/extraction-loading-modal';
import { JoinTimetableModal } from '@/components/join/join-timetable-modal';
import { GroupPickerModal } from '@/components/group-picker-modal';
import { EditSessionModal } from '@/components/edit-session-modal';
import { useTimetableImport } from '@/hooks/use-timetable-import';
import { DayOfWeek, SessionGroup, Session, SessionType } from '@/types/timetable';
import { APP_NAME } from '@/app/index';
import { cn } from '@/lib/utils';

// Algerian university academic week: Sunday to Thursday
const ACADEMIC_DAYS: DayOfWeek[] = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
];

interface DayLayout {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface DayStripItemProps {
  item: {
    day: DayOfWeek;
    dateNum: number;
    shortName: string;
    fullName: string;
  };
  isSelected: boolean;
  count: number;
  onPress: () => void;
  onLayout: (layout: DayLayout) => void;
  shouldReduceMotion: boolean | null;
}

const DayStripItem: React.FC<DayStripItemProps> = ({
  item,
  isSelected,
  count,
  onPress,
  onLayout,
  shouldReduceMotion,
}) => {
  const colorProgress = useSharedValue<number>(isSelected ? 1 : 0);

  useEffect(() => {
    if (isSelected) {
      colorProgress.value = shouldReduceMotion
        ? 1
        : withTiming(1, {
            duration: MotionDuration.transition.fast,
            easing: MotionEasing.outCubic,
          });
    } else {
      colorProgress.value = shouldReduceMotion
        ? 0
        : withTiming(0, {
            duration: MotionDuration.transition.fast,
            easing: MotionEasing.outCubic,
          });
    }
  }, [isSelected, shouldReduceMotion, colorProgress]);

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
    <View onLayout={handleLayout} className="flex-1">
      <PressableScale
        onPress={onPress}
        scaleTo={MotionScale.chip}
        haptic="selection"
        className="w-full py-3 px-1 items-center justify-center rounded-2xl border border-border/80"
        accessibilityRole="tab"
        accessibilityState={{ selected: isSelected }}
      >
        {/* Day Abbreviation */}
        <View className="relative items-center justify-center">
          <Text className="text-[11px] font-bold uppercase tracking-wider opacity-0">
            {item.shortName}
          </Text>
          <Animated.View style={[inactiveTextStyle, { position: 'absolute' }]}>
            <Text className="text-[11px] font-bold uppercase tracking-wider text-ink-soft">
              {item.shortName}
            </Text>
          </Animated.View>
          <Animated.View style={[activeTextStyle, { position: 'absolute' }]}>
            <Text className="text-[11px] font-bold uppercase tracking-wider text-white">
              {item.shortName}
            </Text>
          </Animated.View>
        </View>

        {/* Day Number */}
        <View className="relative items-center justify-center mt-0.5">
          <Text className="text-base font-black opacity-0">
            {item.dateNum}
          </Text>
          <Animated.View style={[inactiveTextStyle, { position: 'absolute' }]}>
            <Text className="text-base font-black text-ink">
              {item.dateNum}
            </Text>
          </Animated.View>
          <Animated.View style={[activeTextStyle, { position: 'absolute' }]}>
            <Text className="text-base font-black text-white">
              {item.dateNum}
            </Text>
          </Animated.View>
        </View>

        {/* Session Indicator Dots (Timepage style) */}
        <View className="flex-row gap-0.5 mt-1.5 h-1.5 items-center justify-center">
          {count === 0 ? (
            <Animated.View
              style={activeTextStyle}
              className="w-1 h-1 rounded-full bg-white/40"
            />
          ) : (
            Array.from({ length: Math.min(count, 4) }).map((_, i) => (
              <View key={i} className="w-1.5 h-1.5 relative items-center justify-center">
                <Animated.View
                  style={[inactiveTextStyle, { position: 'absolute' }]}
                  className="w-1.5 h-1.5 rounded-full bg-primary/30"
                />
                <Animated.View
                  style={[activeTextStyle, { position: 'absolute' }]}
                  className="w-1.5 h-1.5 rounded-full bg-white"
                />
              </View>
            ))
          )}
        </View>
      </PressableScale>
    </View>
  );
};

export default function WeekScreen() {
  const { t } = useTranslation();
  const router = useRouter();

  const {
    timetable,
    sessions,
    selectedGroup,
    setSelectedGroup,
    selectedSessionForDetail,
    detailSheetVisible,
    openSessionDetail,
    closeSessionDetail,
    language,
  } = useTimetableStore();

  const {
    importOptionsVisible,
    loadingVisible,
    loadingStep,
    errorMessage,
    openImportModal,
    closeImportModal,
    closeLoadingModal,
    processFile,
    retryLastImport,
  } = useTimetableImport();

  const isRTL = language === 'ar';
  const dateLocale = isRTL ? arDZ : fr;

  const [activeDay, setActiveDay] = useState<DayOfWeek>('sunday');
  const [joinModalVisible, setJoinModalVisible] = useState(false);
  const [joinMode, setJoinMode] = useState<'code' | 'scan'>('code');
  const [groupPickerVisible, setGroupPickerVisible] = useState(false);
  const [editingSession, setEditingSession] = useState<Session | null>(null);
  const [editModalVisible, setEditModalVisible] = useState(false);

  const shouldReduceMotion = useReducedMotion();
  const [dayLayouts, setDayLayouts] = useState<Record<string, DayLayout>>({});

  const handleDayLayout = (day: string, layout: DayLayout) => {
    setDayLayouts((prev) => {
      if (
        prev[day]?.x === layout.x &&
        prev[day]?.y === layout.y &&
        prev[day]?.width === layout.width &&
        prev[day]?.height === layout.height
      ) {
        return prev;
      }
      return { ...prev, [day]: layout };
    });
  };

  // Day Strip Sliding Orange Pill
  const pillX = useSharedValue<number>(0);
  const pillY = useSharedValue<number>(0);
  const pillWidth = useSharedValue<number>(0);
  const pillHeight = useSharedValue<number>(0);
  const pillOpacity = useSharedValue<number>(0);

  const activeDayLayout = dayLayouts[activeDay];

  useEffect(() => {
    if (!activeDayLayout) return;

    if (pillOpacity.value === 0) {
      pillX.value = activeDayLayout.x;
      pillY.value = activeDayLayout.y;
      pillWidth.value = activeDayLayout.width;
      pillHeight.value = activeDayLayout.height;
      pillOpacity.value = withTiming(1, {
        duration: MotionDuration.transition.fast,
      });
    } else {
      if (shouldReduceMotion) {
        pillX.value = withTiming(activeDayLayout.x, {
          duration: MotionDuration.transition.default,
        });
        pillY.value = withTiming(activeDayLayout.y, {
          duration: MotionDuration.transition.default,
        });
        pillWidth.value = withTiming(activeDayLayout.width, {
          duration: MotionDuration.transition.default,
        });
        pillHeight.value = withTiming(activeDayLayout.height, {
          duration: MotionDuration.transition.default,
        });
      } else {
        pillX.value = withSpring(activeDayLayout.x, SpringConfig.snappy);
        pillY.value = withSpring(activeDayLayout.y, SpringConfig.snappy);
        pillWidth.value = withSpring(activeDayLayout.width, SpringConfig.snappy);
        pillHeight.value = withSpring(activeDayLayout.height, SpringConfig.snappy);
      }
    }
  }, [
    activeDayLayout,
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

  // Directional Slide on Day Change (Flips in RTL!)
  const prevDayRef = useRef<DayOfWeek>(activeDay);
  const listTranslateX = useSharedValue<number>(0);
  const listOpacity = useSharedValue<number>(1);

  useEffect(() => {
    if (prevDayRef.current !== activeDay) {
      const prevIdx = ACADEMIC_DAYS.indexOf(prevDayRef.current);
      const nextIdx = ACADEMIC_DAYS.indexOf(activeDay);
      prevDayRef.current = activeDay;

      const isForward = nextIdx >= prevIdx;
      // In LTR: forward enters from right (+offset -> 0)
      // In RTL: forward enters from left (-offset -> 0)
      const direction = (isForward ? 1 : -1) * (isRTL ? -1 : 1);
      const startOffset = direction * MotionOffset.slideHorizontal;

      if (shouldReduceMotion) {
        listOpacity.value = 0;
        listOpacity.value = withTiming(1, {
          duration: MotionDuration.transition.default,
        });
        listTranslateX.value = 0;
      } else {
        listTranslateX.value = startOffset;
        listOpacity.value = 0;
        listTranslateX.value = withSpring(0, SpringConfig.soft);
        listOpacity.value = withTiming(1, {
          duration: MotionDuration.transition.default,
          easing: MotionEasing.outCubic,
        });
      }
    }
  }, [
    activeDay,
    isRTL,
    shouldReduceMotion,
    listTranslateX,
    listOpacity,
  ]);

  const listAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: listTranslateX.value }],
    opacity: listOpacity.value,
  }));

  const handleExport = async () => {
    try {
      await exportTimetableToCalendar(timetable.title, sessions, selectedGroup);
    } catch (err: any) {
      Alert.alert(t('common.appName', 'EmploiDz'), err.message || "Erreur d'exportation.");
    }
  };

  // Dynamically extract all distinct groups present in sessions (e.g. G1, G2, G3...)
  const dynamicGroups = useMemo(() => {
    const set = new Set<string>();
    sessions.forEach((s) => {
      if (s.group && s.group.trim() !== '' && s.group !== 'ALL') {
        set.add(s.group.trim());
      }
    });
    const list = Array.from(set);
    list.sort();
    return list;
  }, [sessions]);

  const groups: SessionGroup[] = useMemo(() => {
    return [...dynamicGroups, 'ALL'];
  }, [dynamicGroups]);

  // Calculate day stats (count and session types per day)
  const dayStats = useMemo(() => {
    const stats: Record<
      DayOfWeek,
      { count: number; types: Set<SessionType> }
    > = {
      sunday: { count: 0, types: new Set() },
      monday: { count: 0, types: new Set() },
      tuesday: { count: 0, types: new Set() },
      wednesday: { count: 0, types: new Set() },
      thursday: { count: 0, types: new Set() },
      friday: { count: 0, types: new Set() },
      saturday: { count: 0, types: new Set() },
    };

    sessions.forEach((s) => {
      if (selectedGroup === 'ALL' || s.group === 'ALL' || s.group === selectedGroup) {
        if (stats[s.day]) {
          stats[s.day].count += 1;
          stats[s.day].types.add(s.type);
        }
      }
    });

    return stats;
  }, [sessions, selectedGroup]);

  // Dynamic calendar dates for Sunday -> Thursday
  const weekDays = useMemo(() => {
    const now = new Date();
    const currentDayOfWeek = now.getDay(); // 0 is Sunday
    const sunday = new Date(now);
    sunday.setDate(now.getDate() - currentDayOfWeek);

    return ACADEMIC_DAYS.map((dayKey, index) => {
      const d = new Date(sunday);
      d.setDate(sunday.getDate() + index);
      return {
        day: dayKey,
        dateNum: d.getDate(),
        shortName: format(d, 'EEE', { locale: dateLocale }),
        fullName: format(d, 'EEEE', { locale: dateLocale }),
      };
    });
  }, [dateLocale]);

  // Week date range label (e.g. "13 — 17 OCTOBRE")
  const weekDateRange = useMemo(() => {
    if (weekDays.length < 5) return '';
    const first = weekDays[0];
    const last = weekDays[4];
    const monthName = format(new Date(), 'MMMM', { locale: dateLocale });
    return `${first.dateNum} — ${last.dateNum} ${monthName}`.toUpperCase();
  }, [weekDays, dateLocale]);

  // Filter sessions for the active selected day and group
  const activeDaySessions = useMemo(() => {
    return sessions
      .filter((s) => s.day === activeDay)
      .filter((s) => {
        if (selectedGroup === 'ALL') return true;
        return s.group === 'ALL' || s.group === selectedGroup;
      })
      .sort((a, b) => a.start.localeCompare(b.start));
  }, [sessions, activeDay, selectedGroup]);

  // Type styling utilities
  const getTypeBarColor = (type: SessionType) => {
    switch (type) {
      case 'cours':
        return 'bg-cours';
      case 'td':
        return 'bg-td';
      case 'tp':
      default:
        return 'bg-tp';
    }
  };

  const getTypeBadgeStyle = (type: SessionType) => {
    switch (type) {
      case 'cours':
        return 'bg-cours-soft text-cours';
      case 'td':
        return 'bg-td-soft text-td';
      case 'tp':
      default:
        return 'bg-tp-soft text-tp';
    }
  };

  const getTypeColorHex = (type: SessionType) => {
    switch (type) {
      case 'cours':
        return '#0F766E';
      case 'td':
        return '#6D28D9';
      case 'tp':
      default:
        return '#C2410C';
    }
  };

  const getTypeTextClass = (type: SessionType) => {
    switch (type) {
      case 'cours':
        return 'text-cours';
      case 'td':
        return 'text-td';
      case 'tp':
      default:
        return 'text-tp';
    }
  };

  // Active day metadata
  const activeWeekDay = weekDays.find((w) => w.day === activeDay) || weekDays[0];
  const activeDayCount = activeDaySessions.length;

  return (
    <SafeAreaView className="flex-1 bg-background">
      <StatusBar style="dark" />

      <ScrollView
        className="flex-1 px-5"
        contentContainerStyle={{ paddingBottom: 120, paddingTop: 6 }}
        showsVerticalScrollIndicator={false}
      >
        {/* 1. Stitch Header: Wordmark with Subtitle top-left, Profile button top-right */}
        <View className="flex-row items-center justify-between pt-1 pb-3">
          <View className="flex-col">
            <Text className="text-2xl font-black text-ink tracking-tight leading-none">
              {APP_NAME}
            </Text>
            <Text className="text-[11px] font-semibold text-ink-soft mt-1">
              {t('common.week', 'Semaine')}
            </Text>
          </View>

          {/* Profile / Avatar Button */}
          <PressableScale
            onPress={() => router.push('/settings')}
            scaleTo={MotionScale.button}
            haptic="selection"
            className="w-10 h-10 rounded-full bg-[#E8DDD1] items-center justify-center overflow-hidden border border-border/80 shadow-2xs"
            accessibilityRole="button"
            accessibilityLabel={t('settings.title', 'Profil')}
          >
            <View className="items-center justify-center">
              <User size={20} color="#1F1B16" strokeWidth={2} />
            </View>
          </PressableScale>
        </View>

        {/* 2. Stitch Academic Context & Week Heading */}
        <View className="mt-1 mb-4">
          <View className="flex-row items-center justify-between mb-1">
            <View className="flex-row items-center gap-1.5 opacity-80">
              <Cloud size={13} color="#0F766E" />
              <Check size={11} color="#0F766E" strokeWidth={2.5} />
              <Text className="text-xs font-medium text-ink-soft">
                {t('today.offlineSync', 'Hors-ligne synchro')}
              </Text>
            </View>

            <PressableScale
              onPress={handleExport}
              scaleTo={MotionScale.chip}
              haptic="selection"
              className="flex-row items-center gap-1 px-2.5 py-1 rounded-full bg-surface border border-border/80 shadow-2xs"
              accessibilityRole="button"
              accessibilityLabel={t('settings.exportCalendar')}
            >
              <Share2 size={12} color="#6B6258" />
              <Text className="text-[11px] font-semibold text-ink-soft">
                {t('common.share', 'Exporter')}
              </Text>
            </PressableScale>
          </View>

          <View className="flex-row items-baseline justify-between">
            <Text className="text-4xl font-black text-ink text-start tracking-tight">
              {t('common.week', 'Semaine')}
            </Text>
            <Text className="text-xs font-bold text-ink-soft tracking-wider">
              {weekDateRange}
            </Text>
          </View>
        </View>

        {/* 3. Stitch Horizontal Day Strip (Monarch / Timepage style: Dimanche -> Jeudi) */}
        <View className="flex-row items-center justify-between gap-1.5 mb-5 w-full relative">
          {/* Animated Sliding Orange Pill */}
          <Animated.View
            pointerEvents="none"
            style={[
              pillAnimatedStyle,
              {
                position: 'absolute',
                backgroundColor: '#CC4A0E',
                borderRadius: 16,
                shadowColor: '#CC4A0E',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.25,
                shadowRadius: 4,
                elevation: 2,
              },
            ]}
          />

          {weekDays.map((item) => {
            const isSelected = activeDay === item.day;
            const stats = dayStats[item.day];
            const count = stats?.count || 0;

            return (
              <DayStripItem
                key={item.day}
                item={item}
                isSelected={isSelected}
                count={count}
                onPress={() => setActiveDay(item.day)}
                onLayout={(layout) => handleDayLayout(item.day, layout)}
                shouldReduceMotion={shouldReduceMotion}
              />
            );
          })}
        </View>

        {/* 4. Stitch Day Header & Filter Pills */}
        <View className="flex-row items-center justify-between mb-3.5">
          <View className="flex-row items-center gap-2">
            <Text className="text-xl font-black text-ink capitalize tracking-tight">
              {activeWeekDay.fullName}
            </Text>

            {/* Group Selector Pill */}
            <View className="flex-row items-center bg-muted/80 p-0.5 rounded-full border border-border/60">
              {groups.map((grp) => {
                const isSelected = selectedGroup === grp;
                return (
                  <PressableScale
                    key={grp}
                    onPress={() => setSelectedGroup(grp)}
                    onLongPress={() => setGroupPickerVisible(true)}
                    scaleTo={MotionScale.chip}
                    haptic="selection"
                    className={cn(
                      'px-2.5 py-0.5 rounded-full transition-colors',
                      isSelected ? 'bg-surface shadow-2xs' : 'bg-transparent'
                    )}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: isSelected }}
                  >
                    <Text
                      className={cn(
                        'text-[11px] font-bold',
                        isSelected ? 'text-primary' : 'text-ink-soft'
                      )}
                    >
                      {grp}
                    </Text>
                  </PressableScale>
                );
              })}
              <PressableScale
                onPress={() => setGroupPickerVisible(true)}
                scaleTo={MotionScale.chip}
                haptic="selection"
                className="w-5 h-5 rounded-full items-center justify-center ms-0.5"
                accessibilityLabel="Changer de groupe"
              >
                <Users size={11} color="#6B6258" />
              </PressableScale>
            </View>
          </View>

          {/* Session Count Pill with Orange Dot */}
          <View className="flex-row items-center gap-1.5 bg-surface border border-border/70 px-2.5 py-1 rounded-full shadow-2xs">
            <View className="w-1.5 h-1.5 rounded-full bg-primary" />
            <Text className="text-xs font-bold text-ink">
              {activeDayCount} {activeDayCount > 1 ? t('today.sessionsCountPlural', 'séances') : t('today.sessionsCountSingular', 'séance')}
            </Text>
          </View>
        </View>

        {/* 5. Stitch Timepage-Style Session Cards with Midday Pauses */}
        <Animated.View style={listAnimatedStyle}>
          {activeDaySessions.length === 0 ? (
          <EmptyState
            title={t('week.freeDay', 'Journée libre')}
            description={t('week.freeDayDesc', 'Aucune séance programmée pour cette journée.')}
            actionLabel={t('today.importNew', 'Ajouter une séance')}
            onAction={openImportModal}
          />
        ) : (
          <View className="flex-col">
            {activeDaySessions.map((session, index) => {
              // Calculate gap between previous session and current session
              const prevSession = index > 0 ? activeDaySessions[index - 1] : null;
              let hasPause = false;
              let pauseRange = '';

              if (prevSession) {
                const [pEndH, pEndM] = prevSession.end.split(':').map(Number);
                const [cStartH, cStartM] = session.start.split(':').map(Number);
                const gapMin = (cStartH * 60 + cStartM) - (pEndH * 60 + pEndM);
                if (gapMin >= 30) {
                  hasPause = true;
                  pauseRange = `${prevSession.end} — ${session.start}`;
                }
              }

              return (
                <React.Fragment key={session.id}>
                  {/* Stitch-style Midday Academic Pause / Divider */}
                  {hasPause && (
                    <View className="flex-row items-center my-2.5">
                      <View className="flex-1 h-[1px] bg-border/60" />
                      <View className="flex-row items-center gap-1.5 px-3 py-0.5 bg-background border border-border/50 rounded-full mx-2">
                        <Coffee size={11} color="#6B6258" />
                        <Text className="text-[11px] font-bold text-ink-soft">
                          {t('common.pause', 'Pause')}
                        </Text>
                        <Text className="text-[11px] font-medium text-ink-soft tabular-nums">
                          {pauseRange}
                        </Text>
                      </View>
                      <View className="flex-1 h-[1px] bg-border/60" />
                    </View>
                  )}

                  {/* Session Card */}
                  <PressableScale
                    onPress={() => openSessionDetail(session)}
                    scaleTo={MotionScale.card}
                    haptic="selection"
                    className="bg-surface rounded-2xl p-4 shadow-2xs border border-border/80 mb-3 relative overflow-hidden flex-col"
                    accessibilityRole="button"
                    accessibilityLabel={`${session.module} ${session.type}`}
                  >
                    {/* Timepage Colored Vertical Bar */}
                    <View
                      className={cn(
                        'w-1.5 self-stretch rounded-r-full absolute left-0 top-0 bottom-0',
                        getTypeBarColor(session.type)
                      )}
                    />

                    <View className="ps-1.5">
                      {/* Top Row: Time & Typology Chip */}
                      <View className="flex-row items-center justify-between mb-1.5">
                        <View className="flex-row items-center gap-1.5">
                          <Clock size={13} color="#6B6258" />
                          <Text className="text-xs font-bold text-ink tabular-nums">
                            {session.start} — {session.end}
                          </Text>
                        </View>

                        <View className="flex-row items-center gap-1.5">
                          <AbsenceBadge moduleName={session.module} type={session.type} />
                          <View className={cn(getTypeBadgeStyle(session.type), 'px-2 py-0.5 rounded-full')}>
                            <Text className={cn('text-[10px] font-black uppercase tracking-wider', getTypeTextClass(session.type))}>
                              {t(`types.${session.type}`, { defaultValue: session.type.toUpperCase() })}
                            </Text>
                          </View>
                        </View>
                      </View>

                      {/* Middle: Module Title */}
                      <Text className="text-base font-black text-ink text-start tracking-tight mb-2">
                        {session.module}
                      </Text>

                      {/* Bottom Row: Room & Instructor */}
                      <View className="flex-row items-center justify-between pt-0.5">
                        <View className="flex-row items-center gap-1.5 flex-1 me-2 min-w-0">
                          <User size={13} color="#6B6258" />
                          <Text className="text-xs font-medium text-ink-soft truncate" numberOfLines={1}>
                            {session.teacher || '—'}
                          </Text>
                        </View>

                        {/* Room Badge */}
                        <View className="bg-muted/70 px-2 py-0.5 rounded-lg flex-row items-center gap-1 shrink-0">
                          <DoorOpen size={13} color={getTypeColorHex(session.type)} />
                          <Text className="text-xs font-bold text-ink">
                            {session.room || t('common.unassigned', 'Salle à désigner')}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </PressableScale>
                </React.Fragment>
              );
            })}
          </View>
        )}
        </Animated.View>
      </ScrollView>

      {/* Floating Add Menu (Jobber style) */}
      <AddMenu
        className="bottom-24"
        onOpenImport={openImportModal}
        onOpenJoin={(selectedMode) => {
          setJoinMode(selectedMode);
          setJoinModalVisible(true);
        }}
      />

      {/* Session Details Bottom Sheet (Gentler Streak / Wise style) */}
      <SessionDetailSheet
        session={selectedSessionForDetail}
        visible={detailSheetVisible}
        onClose={closeSessionDetail}
        onEdit={(s) => {
          closeSessionDetail();
          setEditingSession(s);
          setEditModalVisible(true);
        }}
      />

      {/* Airbnb Style Import Options Modal */}
      <ImportOptionsModal
        visible={importOptionsVisible}
        onClose={closeImportModal}
        onSelectFile={processFile}
      />

      {/* Monarch + Apple Store Style Extraction Loading Modal */}
      <ExtractionLoadingModal
        visible={loadingVisible}
        step={loadingStep}
        errorMessage={errorMessage}
        onRetry={retryLastImport}
        onClose={closeLoadingModal}
      />

      {/* Wise-Style Join Timetable & QR Scanner Modal */}
      <JoinTimetableModal
        visible={joinModalVisible}
        initialMode={joinMode}
        onClose={() => setJoinModalVisible(false)}
      />

      {/* Stitch Screen #3 - Group Picker Modal */}
      <GroupPickerModal
        visible={groupPickerVisible}
        onClose={() => setGroupPickerVisible(false)}
      />

      {/* Stitch Screen #1 - Modifier une séance */}
      <EditSessionModal
        visible={editModalVisible}
        session={editingSession}
        onClose={() => setEditModalVisible(false)}
      />
    </SafeAreaView>
  );
}
