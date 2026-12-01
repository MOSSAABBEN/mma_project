import React, { useState } from 'react';
import { View, Text, Pressable, TextInput, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import {
  Bell,
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  CalendarClock,
} from 'lucide-react-native';
import { format } from 'date-fns';
import { useTimetableStore } from '@/store/timetable-store';
import { Session } from '@/types/timetable';
import { ReminderTiming } from '@/types/task-reminder';
import { getNextSessionDate } from '@/lib/notifications';

interface SessionHomeworkCardProps {
  session: Session;
}

export const SessionHomeworkCard: React.FC<SessionHomeworkCardProps> = ({ session }) => {
  const { t } = useTranslation();
  const {
    taskReminders,
    addTaskReminder,
    toggleTaskReminderCompleted,
    deleteTaskReminder,
  } = useTimetableStore();

  const [isAdding, setIsAdding] = useState(false);
  const [taskText, setTaskText] = useState('');
  const [timing, setTiming] = useState<ReminderTiming>('1_day_before');
  const [isSaving, setIsSaving] = useState(false);

  // Find any existing tasks for this session or module
  const currentTask = taskReminders.find(
    (t) => t.sessionId === session.id || (t.moduleName === session.module && t.sessionType === session.type)
  );

  const handleSave = async () => {
    if (!taskText.trim()) {
      Alert.alert(t('common.appName'), 'Veuillez saisir une consigne ou devoir.');
      return;
    }

    setIsSaving(true);
    try {
      const nextDate = getNextSessionDate(session.day, session.start);
      await addTaskReminder({
        sessionId: session.id,
        moduleName: session.module,
        sessionType: session.type,
        sessionDay: session.day,
        sessionTime: session.start,
        targetDate: format(nextDate, 'yyyy-MM-dd'),
        room: session.room || undefined,
        taskDescription: taskText.trim(),
        reminderTiming: timing,
      });
      setTaskText('');
      setIsAdding(false);
    } finally {
      setIsSaving(false);
    }
  };

  const getTimingLabel = (tVal: ReminderTiming) => {
    switch (tVal) {
      case '2_days_before':
        return t('reminders.timing2Days');
      case 'same_day_2h':
        return t('reminders.timingSameDay');
      case '1_day_before':
      default:
        return t('reminders.timing1Day');
    }
  };

  return (
    <View className="w-full bg-surface border border-border/70 rounded-2xl p-4 mb-4 shadow-xs">
      {/* Header */}
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-row items-center">
          <View className="w-7 h-7 rounded-lg bg-violet-500/15 items-center justify-center me-2.5">
            <CalendarClock size={16} color="#6D28D9" strokeWidth={2.2} />
          </View>
          <Text className="text-sm font-bold text-ink">
            {t('reminders.homeworkSectionTitle')}
          </Text>
        </View>

        {currentTask && (
          <Pressable
            onPress={() => deleteTaskReminder(currentTask.id)}
            className="p-1 rounded-md active:bg-muted"
            accessibilityRole="button"
            accessibilityLabel="Supprimer"
          >
            <Trash2 size={15} color="#DC2626" />
          </Pressable>
        )}
      </View>

      {/* Case A: Existing task already set */}
      {currentTask ? (
        <View className="bg-muted/40 rounded-xl p-3 border border-border/50">
          <Pressable
            onPress={() => toggleTaskReminderCompleted(currentTask.id)}
            className="flex-row items-start mb-2.5 active:opacity-80"
          >
            {currentTask.isCompleted ? (
              <CheckCircle2 size={19} color="#059669" className="mt-0.5 me-2.5" />
            ) : (
              <Circle size={19} color="#6B6258" className="mt-0.5 me-2.5" />
            )}
            <Text
              className={`flex-1 text-sm font-semibold ms-2 ${
                currentTask.isCompleted
                  ? 'text-ink-soft line-through'
                  : 'text-ink font-bold'
              }`}
            >
              {currentTask.taskDescription}
            </Text>
          </Pressable>

          <View className="flex-row items-center justify-between pt-2 border-t border-border/40">
            <View className="flex-row items-center">
              <Bell size={12} color="#6D28D9" />
              <Text className="text-[11px] font-medium text-violet-900 ms-1.5">
                {getTimingLabel(currentTask.reminderTiming)}
              </Text>
            </View>

            <Pressable
              onPress={() => toggleTaskReminderCompleted(currentTask.id)}
              className={`px-2.5 py-1 rounded-full ${
                currentTask.isCompleted ? 'bg-emerald-500/10' : 'bg-primary-soft'
              }`}
            >
              <Text
                className={`text-[11px] font-bold ${
                  currentTask.isCompleted ? 'text-emerald-700' : 'text-primary'
                }`}
              >
                {currentTask.isCompleted
                  ? t('reminders.markUndone')
                  : t('reminders.markDone')}
              </Text>
            </Pressable>
          </View>
        </View>
      ) : isAdding ? (
        /* Case B: Adding a new task form */
        <View className="bg-muted/40 rounded-xl p-3 border border-border/50">
          <TextInput
            value={taskText}
            onChangeText={setTaskText}
            placeholder={t('reminders.taskPlaceholder')}
            placeholderTextColor="#8C827A"
            multiline
            className="bg-surface border border-border/70 rounded-xl p-2.5 text-sm text-ink mb-2.5 min-h-[60px]"
            autoFocus
          />

          {/* Timing selector pills */}
          <Text className="text-xs font-semibold text-ink-soft mb-1.5">
            {t('reminders.timingLabel')}
          </Text>
          <View className="flex-row flex-wrap gap-1.5 mb-3">
            {(['1_day_before', '2_days_before', 'same_day_2h'] as ReminderTiming[]).map(
              (timingVal) => {
                const isSelected = timing === timingVal;
                return (
                  <Pressable
                    key={timingVal}
                    onPress={() => setTiming(timingVal)}
                    className={`px-2.5 py-1.5 rounded-full border ${
                      isSelected
                        ? 'bg-primary border-primary'
                        : 'bg-surface border-border active:bg-muted'
                    }`}
                  >
                    <Text
                      className={`text-[11px] font-bold ${
                        isSelected ? 'text-white' : 'text-ink-soft'
                      }`}
                    >
                      {getTimingLabel(timingVal)}
                    </Text>
                  </Pressable>
                );
              }
            )}
          </View>

          {/* Action buttons */}
          <View className="flex-row items-center justify-end space-x-2 gap-2">
            <Pressable
              onPress={() => setIsAdding(false)}
              className="px-3 py-1.5 rounded-lg active:bg-muted"
            >
              <Text className="text-xs font-semibold text-ink-soft">
                {t('common.cancel')}
              </Text>
            </Pressable>

            <Pressable
              onPress={handleSave}
              disabled={isSaving}
              className="px-4 py-2 rounded-xl bg-primary active:opacity-90 shadow-xs"
            >
              <Text className="text-xs font-bold text-white">
                {isSaving ? '...' : t('reminders.saveReminder')}
              </Text>
            </Pressable>
          </View>
        </View>
      ) : (
        /* Case C: Prompt to add homework */
        <Pressable
          onPress={() => setIsAdding(true)}
          className="flex-row items-center justify-center p-3 rounded-xl bg-muted/50 border border-dashed border-border active:bg-muted"
        >
          <Plus size={16} color="#CC4A0E" strokeWidth={2.5} />
          <Text className="text-xs font-bold text-primary ms-2">
            {t('reminders.addTask')}
          </Text>
        </Pressable>
      )}
    </View>
  );
};
