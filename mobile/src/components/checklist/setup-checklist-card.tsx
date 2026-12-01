import React, { useState, useEffect } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useTranslation } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  CheckCircle2,
  Sparkles,
  ChevronRight,
  X,
} from 'lucide-react-native';
import { useTimetableStore } from '@/store/timetable-store';

interface SetupChecklistCardProps {
  onImportPress: () => void;
  onGroupPress: () => void;
}

const CHECKLIST_DISMISSED_KEY = '@setup_checklist_dismissed';

export const SetupChecklistCard: React.FC<SetupChecklistCardProps> = ({
  onImportPress,
  onGroupPress,
}) => {
  const { t } = useTranslation();
  const { sessions, selectedGroup, reminders, toggleReminder } = useTimetableStore();

  const [isDismissed, setIsDismissed] = useState<boolean | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(CHECKLIST_DISMISSED_KEY)
      .then((val) => {
        setIsDismissed(val === 'true');
      })
      .catch(() => {
        setIsDismissed(false);
      });
  }, []);

  const handleDismiss = async () => {
    setIsDismissed(true);
    await AsyncStorage.setItem(CHECKLIST_DISMISSED_KEY, 'true').catch(() => {});
  };

  // Step 1: Has imported timetable
  const step1Completed = sessions.length > 0;

  // Step 2: Has customized or selected a group
  const step2Completed = selectedGroup !== 'ALL';

  // Step 3: Has enabled at least one session reminder
  const step3Completed = Object.values(reminders).some((v) => !!v);

  const completedCount =
    (step1Completed ? 1 : 0) +
    (step2Completed ? 1 : 0) +
    (step3Completed ? 1 : 0);

  const progressPercent = Math.round((completedCount / 3) * 100);

  // If dismissed or loading, don't show
  if (isDismissed === true || isDismissed === null) {
    return null;
  }

  // If all completed, can auto-hide or show complete banner
  const isAllCompleted = completedCount === 3;

  return (
    <View className="bg-surface rounded-2xl p-4 mb-5 border border-border shadow-sm">
      {/* Header */}
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-row items-center space-x-2">
          <View className="w-8 h-8 rounded-full bg-primary-soft items-center justify-center me-2">
            <Sparkles size={16} color="#CC4A0E" />
          </View>
          <View>
            <Text className="text-base font-bold text-ink">
              {t('checklist.title')}
            </Text>
            <Text className="text-xs text-ink-soft">
              {isAllCompleted
                ? t('checklist.allDone')
                : t('checklist.subtitle', { completed: completedCount, total: 3 })}
            </Text>
          </View>
        </View>

        <Pressable
          onPress={handleDismiss}
          hitSlop={12}
          className="w-7 h-7 rounded-full bg-muted items-center justify-center active:bg-border"
          accessibilityLabel={t('common.close')}
        >
          <X size={14} color="#6B6258" />
        </Pressable>
      </View>

      {/* Progress Bar (Monarch Style) */}
      <View className="h-2 w-full bg-muted rounded-full overflow-hidden mb-4">
        <View
          className="h-full bg-primary rounded-full transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </View>

      {/* Step 1: Import Timetable */}
      <Pressable
        onPress={() => {
          if (!step1Completed) onImportPress();
        }}
        className="flex-row items-center justify-between py-2.5 px-1.5 -mx-1.5 rounded-xl border-b border-border/40 active:bg-muted/60"
      >
        <View className="flex-row items-center flex-1 me-2">
          {step1Completed ? (
            <CheckCircle2 size={20} color="#15803D" />
          ) : (
            <View className="w-5 h-5 rounded-full border border-ink-soft/40 items-center justify-center">
              <Text className="text-xs font-bold text-ink-soft">1</Text>
            </View>
          )}
          <View className="flex-1 ms-2.5">
            <Text
              className={`text-sm font-semibold ${
                step1Completed ? 'text-ink-soft line-through' : 'text-ink'
              }`}
            >
              {t('checklist.step1')}
            </Text>
            <Text className="text-xs text-ink-soft" numberOfLines={1}>
              {t('checklist.step1Desc')}
            </Text>
          </View>
        </View>
        {!step1Completed && <ChevronRight size={16} color="#6B6258" />}
      </Pressable>

      {/* Step 2: Choose Group */}
      <Pressable
        onPress={() => {
          onGroupPress();
        }}
        className="flex-row items-center justify-between py-2.5 px-1.5 -mx-1.5 rounded-xl border-b border-border/40 active:bg-muted/60"
      >
        <View className="flex-row items-center flex-1 me-2">
          {step2Completed ? (
            <CheckCircle2 size={20} color="#15803D" />
          ) : (
            <View className="w-5 h-5 rounded-full border border-ink-soft/40 items-center justify-center">
              <Text className="text-xs font-bold text-ink-soft">2</Text>
            </View>
          )}
          <View className="flex-1 ms-2.5">
            <Text
              className={`text-sm font-semibold ${
                step2Completed ? 'text-ink-soft line-through' : 'text-ink'
              }`}
            >
              {t('checklist.step2')}
            </Text>
            <Text className="text-xs text-ink-soft" numberOfLines={1}>
              {t('checklist.step2Desc')}
            </Text>
          </View>
        </View>
        {!step2Completed && <ChevronRight size={16} color="#6B6258" />}
      </Pressable>

      {/* Step 3: Enable Reminders */}
      <Pressable
        onPress={() => {
          if (!step3Completed && sessions.length > 0) {
            toggleReminder(sessions[0].id);
          }
        }}
        className="flex-row items-center justify-between py-2.5 px-1.5 -mx-1.5 rounded-xl active:bg-muted/60"
      >
        <View className="flex-row items-center flex-1 me-2">
          {step3Completed ? (
            <CheckCircle2 size={20} color="#15803D" />
          ) : (
            <View className="w-5 h-5 rounded-full border border-ink-soft/40 items-center justify-center">
              <Text className="text-xs font-bold text-ink-soft">3</Text>
            </View>
          )}
          <View className="flex-1 ms-2.5">
            <Text
              className={`text-sm font-semibold ${
                step3Completed ? 'text-ink-soft line-through' : 'text-ink'
              }`}
            >
              {t('checklist.step3')}
            </Text>
            <Text className="text-xs text-ink-soft" numberOfLines={1}>
              {t('checklist.step3Desc')}
            </Text>
          </View>
        </View>
        {!step3Completed && <ChevronRight size={16} color="#6B6258" />}
      </Pressable>
    </View>
  );
};
