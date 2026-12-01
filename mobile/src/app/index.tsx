import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
} from 'react-native';
import Animated, { FadeIn, FadeOut, useReducedMotion } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useTranslation } from 'react-i18next';
import { format } from 'date-fns';
import { fr, arDZ } from 'date-fns/locale';
import {
  Users,
  LayoutGrid,
  User,
  Coffee,
  Cloud,
  Check,
  Moon,
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useTimetableStore } from '@/store/timetable-store';
import { SessionCard, SessionStatus } from '@/components/session-card';
import { PressableScale } from '@/components/ui/pressable-scale';
import { MotionScale, MotionDuration } from '@/lib/motion';
import { SessionDetailSheet } from '@/components/session-detail-sheet';
import { NextSessionHeroCard } from '@/components/today/next-session-hero-card';
import { TodayEmptyState } from '@/components/today/today-empty-state';
import { AnimatedGroupChip } from '@/components/today/animated-group-chip';
import { AddMenu } from '@/components/add-menu';
import { ImportOptionsModal } from '@/components/import/import-options-modal';
import { ExtractionLoadingModal } from '@/components/import/extraction-loading-modal';
import { JoinTimetableModal } from '@/components/join/join-timetable-modal';
import { ShareQrModal } from '@/components/share/share-qr-modal';
import { AbsenceManagerModal } from '@/components/absence/absence-manager-modal';
import { RemindersModal } from '@/components/reminders/reminders-modal';
import { GroupPickerModal } from '@/components/group-picker-modal';
import { EditSessionModal } from '@/components/edit-session-modal';
import { useTimetableImport } from '@/hooks/use-timetable-import';
import { Session, DayOfWeek } from '@/types/timetable';

// App name wordmark constant (easy to change in one place)
export const APP_NAME = 'EmploiDz';

// Track initial mount of Today screen so cards only animate once per session
let hasMountedTodayScreen = false;

export default function TodayScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const shouldAnimateMount = !hasMountedTodayScreen;

  useEffect(() => {
    hasMountedTodayScreen = true;
  }, []);

  const {
    timetable,
    sessions,
    selectedGroup,
    selectedDay,
    setSelectedGroup,
    setSelectedDay,
    selectedSessionForDetail,
    detailSheetVisible,
    openSessionDetail,
    closeSessionDetail,
    language,
    absenceManagerVisible,
    setAbsenceManagerVisible,
    reminderModalVisible,
    setReminderModalVisible,
    addSession,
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

  const [joinModalVisible, setJoinModalVisible] = useState(false);
  const [joinMode, setJoinMode] = useState<'code' | 'scan'>('code');
  const [shareModalVisible, setShareModalVisible] = useState(false);
  const [groupPickerVisible, setGroupPickerVisible] = useState(false);
  const [editingSession, setEditingSession] = useState<Session | null>(null);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 600));
    } finally {
      setRefreshing(false);
    }
  };

  // Live reactive clock that updates every 15 seconds
  const [currentTime, setCurrentTime] = useState<Date>(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 15000);
    return () => clearInterval(timer);
  }, []);

  // Real academic day of the week based on Algerian university calendar (Sunday first)
  const realTodayDay = useMemo<DayOfWeek>(() => {
    const days: DayOfWeek[] = [
      'sunday',
      'monday',
      'tuesday',
      'wednesday',
      'thursday',
      'friday',
      'saturday',
    ];
    return days[currentTime.getDay()] || 'sunday';
  }, [currentTime]);

  // Synchronize initial selectedDay to real today on mount
  useEffect(() => {
    setSelectedDay(realTodayDay);
  }, [realTodayDay, setSelectedDay]);

  const isRTL = language === 'ar';
  const dateLocale = isRTL ? arDZ : fr;

  // Format full date in uppercase matching Stitch (e.g. "DIMANCHE 1 NOVEMBRE")
  const fullDateFormatted = useMemo(() => {
    try {
      return format(currentTime, 'EEEE d MMMM', {
        locale: dateLocale,
        weekStartsOn: 0,
      }).toUpperCase();
    } catch {
      return 'DIMANCHE';
    }
  }, [currentTime, dateLocale]);

  // Cohort promotion label (e.g. "ING4 GL")
  const cohortLabel = timetable?.title || 'ING4 GL';

  // Dynamically extract all groups present in sessions (e.g. G1, G2, G3...)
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

  // Filter sessions for selected day and group
  const daySessions = useMemo(() => {
    return sessions
      .filter((s) => s.day === selectedDay)
      .filter((s) => {
        if (selectedGroup === 'ALL') return true;
        return s.group === 'ALL' || s.group === selectedGroup;
      })
      .sort((a, b) => a.start.localeCompare(b.start));
  }, [sessions, selectedDay, selectedGroup]);

  // Real-time timeline status for each session
  const getSessionStatus = (session: Session): SessionStatus => {
    const isToday = selectedDay === realTodayDay;

    // If viewing another day (previewing past/future day):
    if (!isToday) {
      const daysOrder: DayOfWeek[] = [
        'sunday',
        'monday',
        'tuesday',
        'wednesday',
        'thursday',
        'friday',
        'saturday',
      ];
      const viewIdx = daysOrder.indexOf(selectedDay);
      const todayIdx = daysOrder.indexOf(realTodayDay);
      return viewIdx < todayIdx ? 'completed' : 'upcoming';
    }

    // Real-time calculation for today's session:
    const nowMinutes = currentTime.getHours() * 60 + currentTime.getMinutes();
    const [startH, startM] = session.start.split(':').map(Number);
    const [endH, endM] = session.end.split(':').map(Number);
    const startMin = (startH || 0) * 60 + (startM || 0);
    const endMin = (endH || 0) * 60 + (endM || 0);

    if (nowMinutes > endMin) {
      return 'completed';
    }
    if (nowMinutes >= startMin && nowMinutes <= endMin) {
      return 'in_progress';
    }
    return 'upcoming';
  };

  const sessionCount = daySessions.length;

  return (
    <SafeAreaView className="flex-1 bg-background">
      <StatusBar style="dark" />
      <ScrollView
        className="flex-1 px-5"
        contentContainerStyle={{ paddingBottom: 120, paddingTop: 6 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#CC4A0E"
            colors={['#CC4A0E']}
          />
        }
      >
        {/* 1. Stitch Header: Wordmark with Subtitle top-left, Avatar button top-right */}
        <View className="flex-row items-center justify-between pt-1 pb-3">
          <View className="flex-col">
            <Text className="text-2xl font-black text-ink tracking-tight leading-none">
              {APP_NAME}
            </Text>
            <Text className="text-[11px] font-semibold text-ink-soft mt-1">
              {t('common.today', "Aujourd'hui")}
            </Text>
          </View>

          {/* Profile / Avatar Button with Stitch subtle ring */}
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

        {/* Greeting line + Huge "Aujourd'hui" title (Stitch styling) */}
        <View className="mt-1 mb-4">
          <Text className="text-xs font-bold text-ink-soft uppercase tracking-wider mb-1">
            {fullDateFormatted}
          </Text>

          <Text className="text-4xl font-black text-ink text-start tracking-tight mb-1">
            {t('common.today', "Aujourd'hui")}
          </Text>

          <Text className="text-sm font-medium text-ink-soft text-start">
            {sessionCount === 0
              ? t('today.noSessionsDesc', 'Aucune séance programmée aujourd’hui.')
              : t('today.greetingMessage', {
                  defaultValue: `Bonjour ${cohortLabel}, vous avez ${sessionCount} séance${sessionCount > 1 ? 's' : ''} programmée${sessionCount > 1 ? 's' : ''}.`,
                  name: cohortLabel,
                  count: sessionCount,
                })}
          </Text>
        </View>

        {/* 2. Group Selector Chips (Dynamic Groups + Tous) */}
        <View className="flex-row items-center flex-wrap gap-2.5 mb-5">
          {dynamicGroups.map((grp) => (
            <AnimatedGroupChip
              key={grp}
              label={grp}
              isSelected={selectedGroup === grp}
              onPress={() => setSelectedGroup(grp)}
              onLongPress={() => setGroupPickerVisible(true)}
              icon={(color) => (
                <Users size={16} color={color} strokeWidth={2.2} />
              )}
            />
          ))}

          {/* Tous Chip */}
          <AnimatedGroupChip
            label={t('common.all', 'Tous')}
            isSelected={selectedGroup === 'ALL'}
            onPress={() => setSelectedGroup('ALL')}
            icon={(color) => (
              <LayoutGrid size={16} color={color} strokeWidth={2.2} />
            )}
          />

          {/* Repos / Week-end Chip */}
          <AnimatedGroupChip
            label="Repos"
            size="sm"
            variant="teal"
            isSelected={selectedDay === 'friday'}
            onPress={() =>
              setSelectedDay(
                selectedDay === 'friday' ? realTodayDay : 'friday'
              )
            }
            icon={(color) => (
              <Moon size={15} color={color} strokeWidth={2.2} />
            )}
          />

          {/* Stitch Screen #3 Trigger: Group Picker Modal */}
          <PressableScale
            onPress={() => setGroupPickerVisible(true)}
            scaleTo={MotionScale.chip}
            haptic="selection"
            className="flex-row items-center px-3 py-2 rounded-full border border-border bg-surface shadow-2xs"
            accessibilityRole="button"
            accessibilityLabel="Changer de groupe"
          >
            <Users size={15} color="#CC4A0E" strokeWidth={2.2} />
          </PressableScale>
        </View>

        {/* 3. Hero Card "Prochaine séance" */}
        <NextSessionHeroCard
          sessions={daySessions}
          currentTime={currentTime}
          isToday={selectedDay === realTodayDay}
          onPressSession={openSessionDetail}
        />

        {/* 4. Section Title: Timeline de la journée (Stitch Pattern) */}
        {daySessions.length > 0 && (
          <View className="flex-row items-center justify-between mb-3.5 mt-1">
            <Text className="text-lg font-black text-ink tracking-tight">
              {t('today.timelineTitle', 'Timeline de la journée')}
            </Text>
            <Text className="text-xs font-semibold text-ink-soft">
              {sessionCount} {sessionCount > 1 ? t('today.sessionsCountPlural', 'séances') : t('today.sessionsCountSingular', 'séance')}
            </Text>
          </View>
        )}

        {/* 5. Vertical Timeline & Session Cards with Dynamic Pauses */}
        {daySessions.length === 0 ? (
          <TodayEmptyState
            onViewWeek={() => router.push('/week')}
            onRefresh={handleRefresh}
            onPressNextSession={openSessionDetail}
            sessions={sessions}
            onAddSession={addSession}
          />
        ) : (
          <Animated.View
            key={`${selectedDay}-${selectedGroup}`}
            entering={
              shouldReduceMotion
                ? FadeIn.duration(MotionDuration.micro.default)
                : FadeIn.duration(MotionDuration.transition.default)
            }
            exiting={FadeOut.duration(MotionDuration.micro.fast)}
            className="flex-col"
          >
            {daySessions.map((session, index) => {
              // Calculate gap between previous session and current session
              const prevSession = index > 0 ? daySessions[index - 1] : null;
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
                  {/* Stitch-style Pause Pill */}
                  {hasPause && (
                    <View className="flex-row items-center relative mb-3">
                      <View className="items-center w-7 me-2.5">
                        <View className="w-5 h-5 rounded-full bg-muted items-center justify-center">
                          <Coffee size={11} color="#6B6258" />
                        </View>
                      </View>
                      <View className="flex-1 flex-row items-center justify-between py-2 px-3.5 bg-muted/60 rounded-xl">
                        <Text className="text-xs font-bold text-ink-soft">
                          {t('common.pause', 'Pause')}
                        </Text>
                        <Text className="text-xs font-medium text-ink-soft tabular-nums">
                          {pauseRange}
                        </Text>
                      </View>
                    </View>
                  )}

                  <SessionCard
                    session={session}
                    status={getSessionStatus(session)}
                    isFirst={index === 0}
                    isLast={index === daySessions.length - 1}
                    index={index}
                    shouldAnimateMount={shouldAnimateMount}
                    onPress={() => openSessionDetail(session)}
                  />
                </React.Fragment>
              );
            })}
          </Animated.View>
        )}

        {/* 6. Stitch Offline Sync Status Footer */}
        {daySessions.length > 0 && (
          <View className="mt-4 mb-3 flex-row items-center justify-center gap-1.5 opacity-80">
            <Cloud size={14} color="#0F766E" />
            <Check size={12} color="#0F766E" strokeWidth={2.5} />
            <Text className="text-xs font-medium text-ink-soft">
              {t('today.offlineSync', 'Emploi du temps synchronisé hors-ligne')}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Floating Add Menu (Jobber style, positioned above floating tab bar) */}
      <AddMenu
        className="bottom-24"
        onOpenImport={openImportModal}
        onOpenJoin={(selectedMode) => {
          setJoinMode(selectedMode);
          setJoinModalVisible(true);
        }}
      />

      {/* Session Details Bottom Sheet */}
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

      {/* Share QR Modal */}
      <ShareQrModal
        visible={shareModalVisible}
        code={timetable?.code || 'NTIC26'}
        title={timetable?.title}
        onClose={() => setShareModalVisible(false)}
        onDone={() => setShareModalVisible(false)}
      />

      {/* Module-by-Module Absence Manager Modal */}
      <AbsenceManagerModal
        visible={absenceManagerVisible}
        onClose={() => setAbsenceManagerVisible(false)}
      />

      {/* Homework, Preparation & Reminders Dedicated Modal */}
      <RemindersModal
        visible={reminderModalVisible}
        onClose={() => setReminderModalVisible(false)}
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
