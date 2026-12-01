import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { useTranslation } from 'react-i18next';
import { format } from 'date-fns';
import { fr, arDZ } from 'date-fns/locale';
import { Bell, CheckCircle2, ChevronRight } from 'lucide-react-native';
import { useTimetableStore } from '@/store/timetable-store';

export const ReminderAlertBanner: React.FC = () => {
  const { t } = useTranslation();
  const {
    taskReminders,
    language,
    toggleTaskReminderCompleted,
    setReminderModalVisible,
  } = useTimetableStore();

  // Find the first pending task
  const activePendingTask = taskReminders.find((t) => !t.isCompleted);
  if (!activePendingTask) return null;

  return (
    <Pressable
      onPress={() => setReminderModalVisible(true)}
      className="bg-violet-500/10 border border-violet-500/30 rounded-2xl p-3.5 mb-4 shadow-2xs active:bg-violet-500/15"
    >
      <View className="flex-row items-center justify-between mb-1">
        <View className="flex-row items-center flex-1 me-2">
          <View className="w-6 h-6 rounded-full bg-violet-600 items-center justify-center me-2">
            <Bell size={13} color="#FFFFFF" strokeWidth={2.5} />
          </View>
          <Text className="text-xs font-black text-violet-900 uppercase tracking-wider">
            {t('reminders.dueAlertTitle')} • {activePendingTask.moduleName} ({activePendingTask.sessionType.toUpperCase()})
          </Text>
        </View>

        <ChevronRight size={15} color="#6D28D9" />
      </View>

      <Text className="text-sm font-bold text-ink ms-8 mb-2" numberOfLines={2}>
        « {activePendingTask.taskDescription} »
      </Text>

      <View className="flex-row items-center justify-between ms-8 pt-1 border-t border-violet-500/20">
        <Text className="text-[11px] font-medium text-violet-800 capitalize">
          {activePendingTask.targetDate
            ? (() => {
                try {
                  const [y, m, d] = activePendingTask.targetDate.split('-').map(Number);
                  return format(new Date(y, m - 1, d), 'EEEE d MMMM', {
                    locale: language === 'ar' ? arDZ : fr,
                  });
                } catch {
                  return activePendingTask.targetDate;
                }
              })()
            : t(`days.${activePendingTask.sessionDay}`, {
                defaultValue: activePendingTask.sessionDay,
              })}{' '}
          • {activePendingTask.sessionTime}
        </Text>

        <Pressable
          onPress={() => toggleTaskReminderCompleted(activePendingTask.id)}
          hitSlop={8}
          className="flex-row items-center bg-surface px-2.5 py-1 rounded-full border border-violet-300 active:bg-violet-100"
        >
          <CheckCircle2 size={13} color="#15803D" />
          <Text className="text-[11px] font-bold text-ink ms-1">
            {t('reminders.markDone')}
          </Text>
        </Pressable>
      </View>
    </Pressable>
  );
};
