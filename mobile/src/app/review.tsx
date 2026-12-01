import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import {
  X,
  Plus,
  CheckCircle2,
  Calendar,
  GraduationCap,
  BookmarkCheck,
  Edit2,
} from 'lucide-react-native';
import { useUser } from '@clerk/expo';
import { useTimetableStore } from '@/store/timetable-store';
import { EditableSessionItem } from '@/components/editable-session-item';
import { SessionGroup, DayOfWeek, Session } from '@/types/timetable';
import { PressableScale } from '@/components/ui/pressable-scale';
import { MotionScale } from '@/lib/motion';
import { saveTimetableToServer } from '@/lib/api-client';
import { ShareQrModal } from '@/components/share/share-qr-modal';
import { cn } from '@/lib/utils';

export default function ReviewAndEditScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { user } = useUser();

  const {
    timetable,
    sessions,
    updateSession,
    deleteSession,
    addSession,
    setSavedCode,
  } = useTimetableStore();

  const [filterGroup, setFilterGroup] = useState<SessionGroup>('ALL');
  const [isSaving, setIsSaving] = useState(false);
  const [shareModalVisible, setShareModalVisible] = useState(false);
  const [savedCode, setSavedCodeState] = useState('');

  // Stats calculation
  const stats = useMemo(() => {
    const total = sessions.length;
    const lowConfidenceCount = sessions.filter(
      (s) => s.confidence === 'low' || !s.teacher || !s.room
    ).length;
    const modulesCount = new Set(sessions.map((s) => s.module.trim())).size;
    return { total, lowConfidenceCount, modulesCount };
  }, [sessions]);

  // Days order (Sunday to Thursday)
  const daysOrder: DayOfWeek[] = [
    'sunday',
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
  ];

  // Grouped sessions by day
  const sessionsByDay = useMemo(() => {
    const grouped: Record<DayOfWeek, Session[]> = {
      sunday: [],
      monday: [],
      tuesday: [],
      wednesday: [],
      thursday: [],
      friday: [],
      saturday: [],
    };

    sessions.forEach((s) => {
      const matchGroup = filterGroup === 'ALL' || s.group === 'ALL' || s.group === filterGroup;
      if (matchGroup && grouped[s.day]) {
        grouped[s.day].push(s);
      }
    });

    // Sort each day's sessions by start time
    Object.keys(grouped).forEach((d) => {
      grouped[d as DayOfWeek].sort((a, b) => a.start.localeCompare(b.start));
    });

    return grouped;
  }, [sessions, filterGroup]);

  // Dynamically extract distinct groups present in sessions (e.g. G1, G2, G3, Section A...)
  const availableGroups = useMemo<SessionGroup[]>(() => {
    const set = new Set<string>();
    sessions.forEach((s) => {
      if (s.group && s.group.trim() !== '' && s.group !== 'ALL') {
        set.add(s.group.trim());
      }
    });
    const list = Array.from(set).sort();
    if (list.length === 0) {
      return ['ALL', 'G1', 'G2'];
    }
    return ['ALL', ...list];
  }, [sessions]);

  const handleAddNewSession = (day?: DayOfWeek) => {
    const defaultGroup = availableGroups.find((g) => g !== 'ALL') || 'G1';
    addSession({
      day: day || 'sunday',
      group: filterGroup === 'ALL' ? defaultGroup : filterGroup,
      start: '08:00',
      end: '09:30',
      module: t('review.newModulePlaceholder', 'Nouveau module'),
      type: 'cours',
      teacher: null,
      room: null,
    });
  };

  const handleSave = async () => {
    if (sessions.length === 0) {
      Alert.alert(t('common.appName', 'EmploiDz'), 'Veuillez ajouter au moins une séance.');
      return;
    }

    setIsSaving(true);
    try {
      const result = await saveTimetableToServer(
        {
          title: timetable?.title || 'Emploi du temps NTIC',
          sessions: sessions.map((s) => ({
            day: s.day,
            group: s.group,
            start: s.start,
            end: s.end,
            module: s.module,
            type: s.type,
            teacher: s.teacher,
            room: s.room,
            confidence: s.confidence,
          })),
        },
        user?.id
      );

      setIsSaving(false);

      if (!result.success || !result.code) {
        Alert.alert(
          t('common.appName', 'EmploiDz'),
          result.error || "Impossible d'enregistrer le tableau sur le serveur."
        );
        return;
      }

      setSavedCode(result.id || timetable.id, result.code);
      setSavedCodeState(result.code);
      setShareModalVisible(true);
    } catch (err: any) {
      setIsSaving(false);
      Alert.alert(t('common.appName', 'EmploiDz'), err.message || 'Erreur de connexion');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <StatusBar style="dark" />

      {/* 1. Stitch Top Action Bar: Annuler on Left, Tableau Détecté on Right */}
      <View className="px-5 pt-2 pb-3 bg-background flex-row items-center justify-between">
        <PressableScale
          onPress={() => router.back()}
          scaleTo={MotionScale.button}
          haptic="selection"
          className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface border border-border/80 shadow-2xs"
          accessibilityRole="button"
          accessibilityLabel={t('common.cancel', 'Annuler')}
        >
          <X size={15} color="#1F1B16" />
          <Text className="text-xs font-bold text-ink">
            {t('common.cancel', 'Annuler')}
          </Text>
        </PressableScale>

        <View className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200">
          <CheckCircle2 size={13} color="#0F766E" strokeWidth={2.5} />
          <Text className="text-xs font-bold text-emerald-800">
            {t('review.tableDetected', 'Tableau détecté')}
          </Text>
        </View>
      </View>

      <ScrollView
        className="flex-1 px-5"
        contentContainerStyle={{ paddingBottom: 130, paddingTop: 4 }}
        showsVerticalScrollIndicator={false}
      >
        {/* 2. Stitch Display Title & Status Summary */}
        <View className="mb-4">
          <Text className="text-3xl font-black text-ink tracking-tight mb-1">
            {t('review.title', 'Vérifier les séances')}
          </Text>
          <View className="flex-row items-center gap-1.5">
            <Text className="text-xs font-semibold text-ink-soft">
              {t('review.sessionsFound', {
                count: stats.total,
                defaultValue: `${stats.total} séances trouvées`,
              })}
            </Text>
            {stats.lowConfidenceCount > 0 && (
              <>
                <Text className="text-xs font-semibold text-ink-soft">•</Text>
                <View className="flex-row items-center gap-1">
                  <View className="w-1.5 h-1.5 rounded-full bg-amber-600" />
                  <Text className="text-xs font-bold text-amber-700">
                    {t('review.attentionCount', {
                      count: stats.lowConfidenceCount,
                      defaultValue: `${stats.lowConfidenceCount} attention requise`,
                    })}
                  </Text>
                </View>
              </>
            )}
          </View>
        </View>

        {/* 3. Stitch Faculty & Promotion Summary Card */}
        <View className="bg-surface rounded-2xl border border-border/80 p-4 flex-row items-center justify-between mb-5 shadow-2xs">
          <View className="flex-row items-center gap-3 flex-1 me-2 min-w-0">
            <View className="w-11 h-11 rounded-xl bg-primary-soft items-center justify-center border border-primary/20 shrink-0">
              <GraduationCap size={22} color="#CC4A0E" />
            </View>
            <View className="flex-col flex-1 min-w-0">
              <Text className="text-base font-black text-ink truncate" numberOfLines={1}>
                Faculté NTIC
              </Text>
              <Text className="text-xs font-medium text-ink-soft truncate mt-0.5" numberOfLines={1}>
                Licence 3 / Ingénieur 4 · Semestre 1
              </Text>
            </View>
          </View>

          <View className="w-8 h-8 rounded-full bg-muted/60 items-center justify-center">
            <Edit2 size={14} color="#6B6258" />
          </View>
        </View>

        {/* 4. Group Selector Filter Row (Dynamic groups with horizontal scroll) */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="mb-5 -mx-5 px-5"
          contentContainerStyle={{ gap: 8 }}
        >
          {availableGroups.map((grp) => {
            const isSelected = filterGroup === grp;
            return (
              <PressableScale
                key={grp}
                onPress={() => setFilterGroup(grp)}
                scaleTo={MotionScale.chip}
                haptic="selection"
                className={cn(
                  'py-2 px-3.5 rounded-xl border items-center justify-center min-h-[42px] transition-colors',
                  isSelected
                    ? 'bg-primary border-primary shadow-2xs'
                    : 'bg-surface border-border/80'
                )}
              >
                <Text
                  className={cn(
                    'text-xs font-bold',
                    isSelected ? 'text-white' : 'text-ink'
                  )}
                >
                  {grp === 'ALL' ? t('review.filterAll', 'Tous les groupes') : `${t('common.group', 'Groupe')} ${grp}`}
                </Text>
              </PressableScale>
            );
          })}
        </ScrollView>

        {/* 5. Grouped Sessions by Day (Stitch Layout) */}
        {daysOrder.map((day) => {
          const daySessionsList = sessionsByDay[day] || [];
          if (daySessionsList.length === 0) return null;

          return (
            <View key={day} className="mb-6">
              {/* Day Header */}
              <View className="flex-row items-center justify-between mb-3 px-1">
                <View className="flex-row items-center gap-2">
                  <Calendar size={16} color="#CC4A0E" />
                  <Text className="text-lg font-black text-ink capitalize tracking-tight">
                    {t(`days.${day}`, { defaultValue: day })}
                  </Text>
                </View>

                <View className="flex-row items-center gap-2">
                  <View className="bg-surface border border-border/70 px-2.5 py-0.5 rounded-full shadow-2xs">
                    <Text className="text-[11px] font-bold text-ink-soft">
                      {daySessionsList.length} {daySessionsList.length > 1 ? t('today.sessionsCountPlural', 'séances') : t('today.sessionsCountSingular', 'séance')}
                    </Text>
                  </View>

                  <PressableScale
                    onPress={() => handleAddNewSession(day)}
                    scaleTo={MotionScale.button}
                    haptic="selection"
                    className="w-7 h-7 rounded-full bg-primary-soft items-center justify-center border border-primary/20"
                    accessibilityRole="button"
                    accessibilityLabel={t('review.addSession', 'Ajouter')}
                  >
                    <Plus size={14} color="#CC4A0E" />
                  </PressableScale>
                </View>
              </View>

              {/* Day's Session Cards */}
              {daySessionsList.length === 0 ? (
                <View className="p-4 rounded-2xl bg-surface border border-dashed border-border/80 items-center justify-center">
                  <Text className="text-xs text-ink-soft">
                    {t('review.noSessionsForDay', 'Aucune séance pour ce jour')}
                  </Text>
                </View>
              ) : (
                daySessionsList.map((session) => (
                  <EditableSessionItem
                    key={session.id}
                    session={session}
                    onUpdate={updateSession}
                    onDelete={deleteSession}
                  />
                ))
              )}
            </View>
          );
        })}
      </ScrollView>

      {/* 6. Stitch Bottom Actions Bar: Enregistrer ({N} séances) + Ajouter Manuellement */}
      <View className="absolute left-0 right-0 bottom-0 bg-surface/95 border-t border-border/80 px-5 pt-3 pb-6 shadow-lg">
        <PressableScale
          onPress={handleSave}
          disabled={isSaving}
          scaleTo={MotionScale.button}
          haptic="success"
          className={cn(
            'w-full h-13 rounded-full bg-primary flex-row items-center justify-center shadow-md',
            isSaving && 'opacity-80'
          )}
          accessibilityRole="button"
        >
          <BookmarkCheck size={18} color="#FFFFFF" />
          <Text className="ms-2 font-black text-base text-white">
            {isSaving
              ? t('common.saving', 'Enregistrement...')
              : t('review.saveButtonWithCount', {
                  count: sessions.length,
                  defaultValue: `Enregistrer (${sessions.length} séances)`,
                })}
          </Text>
        </PressableScale>

        <PressableScale
          onPress={() => handleAddNewSession()}
          scaleTo={MotionScale.button}
          haptic="selection"
          className="mt-2.5 py-1 items-center justify-center"
        >
          <Text className="text-xs font-bold text-primary">
            + {t('review.addSessionManually', 'Ajouter une séance manuellement')}
          </Text>
        </PressableScale>
      </View>

      {/* Share QR Modal */}
      <ShareQrModal
        visible={shareModalVisible}
        code={savedCode || timetable?.code || 'NTIC26'}
        title={timetable?.title || 'Emploi du temps NTIC'}
        onClose={() => {
          setShareModalVisible(false);
          router.replace('/');
        }}
        onDone={() => {
          setShareModalVisible(false);
          router.replace('/');
        }}
      />
    </SafeAreaView>
  );
}
