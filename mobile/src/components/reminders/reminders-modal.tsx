import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  Alert,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { format } from 'date-fns';
import { fr, arDZ } from 'date-fns/locale';
import {
  Bell,
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  CalendarDays,
  Sparkles,
  Clock,
  MapPin,
  Check,
} from 'lucide-react-native';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { useTimetableStore } from '@/store/timetable-store';
import { ReminderTiming } from '@/types/task-reminder';
import { DayOfWeek, Session, SessionType } from '@/types/timetable';
import { getNextSessionDate } from '@/lib/notifications';

interface RemindersModalProps {
  visible: boolean;
  onClose: () => void;
}

interface CalendarDayItem {
  date: Date;
  dateString: string; // 'YYYY-MM-DD'
  dayName: DayOfWeek;
  dayShort: string;
  dayNumber: number;
  monthShort: string;
  isToday: boolean;
  hasMatchingClass: boolean;
}

export const RemindersModal: React.FC<RemindersModalProps> = ({ visible, onClose }) => {
  const { t } = useTranslation();
  const {
    taskReminders,
    sessions,
    language,
    toggleTaskReminderCompleted,
    deleteTaskReminder,
    addTaskReminder,
  } = useTimetableStore();

  const [filterType, setFilterType] = useState<'pending' | 'completed' | 'all'>('pending');
  const [isAddingNew, setIsAddingNew] = useState(false);

  // New task form state
  const [selectedModule, setSelectedModule] = useState('');
  const [selectedType, setSelectedType] = useState<SessionType>('tp');
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>('sunday');
  const [selectedTime, setSelectedTime] = useState('08:30');
  const [selectedTargetDate, setSelectedTargetDate] = useState<string>('');
  const [selectedRoom, setSelectedRoom] = useState<string>('');
  const [selectedSessionId, setSelectedSessionId] = useState<string | undefined>(undefined);
  const [taskText, setTaskText] = useState('');
  const [timing, setTiming] = useState<ReminderTiming>('1_day_before');

  const dateLocale = language === 'ar' ? arDZ : fr;

  // Unique module names from sessions
  const availableModules = useMemo(() => {
    const set = new Set<string>();
    for (const s of sessions) {
      if (s.module?.trim()) set.add(s.module.trim());
    }
    return Array.from(set).sort();
  }, [sessions]);

  // Active module
  const currentModule = selectedModule || availableModules[0] || '';

  // Matching sessions from timetable for the selected module & type
  const matchingSessions = useMemo(() => {
    if (!currentModule) return [];
    return sessions.filter(
      (s) =>
        s.module?.trim().toLowerCase() === currentModule.trim().toLowerCase() &&
        s.type === selectedType
    );
  }, [sessions, currentModule, selectedType]);

  const currentKey = `${currentModule}-${selectedType}`;
  const [prevModuleType, setPrevModuleType] = useState(currentKey);

  // When module or type changes, intelligently auto-detect session details during render
  if (currentKey !== prevModuleType) {
    setPrevModuleType(currentKey);
    if (matchingSessions.length > 0) {
      const match = matchingSessions[0];
      setSelectedSessionId(match.id);
      setSelectedDay(match.day);
      setSelectedTime(match.start);
      setSelectedRoom(match.room || '');

      // Calculate next upcoming date
      const nextDate = getNextSessionDate(match.day, match.start);
      setSelectedTargetDate(format(nextDate, 'yyyy-MM-dd'));
    } else {
      setSelectedSessionId(undefined);
      setSelectedRoom('');
      // Default to next upcoming occurrence of current selectedDay
      const nextDate = getNextSessionDate(selectedDay, selectedTime);
      setSelectedTargetDate(format(nextDate, 'yyyy-MM-dd'));
    }
  }

  // Generate 14-day interactive calendar strip
  const calendarDays = useMemo(() => {
    const list: CalendarDayItem[] = [];
    const today = new Date();
    const dayNames: DayOfWeek[] = [
      'sunday',
      'monday',
      'tuesday',
      'wednesday',
      'thursday',
      'friday',
      'saturday',
    ];

    for (let i = 0; i < 14; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const dayIndex = d.getDay();
      const dayName = dayNames[dayIndex];
      const dateString = format(d, 'yyyy-MM-dd');
      const hasMatchingClass = matchingSessions.some((s) => s.day === dayName);

      list.push({
        date: d,
        dateString,
        dayName,
        dayShort: format(d, 'EEE', { locale: dateLocale }),
        dayNumber: d.getDate(),
        monthShort: format(d, 'MMM', { locale: dateLocale }),
        isToday: i === 0,
        hasMatchingClass,
      });
    }
    return list;
  }, [matchingSessions, dateLocale]);

  // Handler when student taps a calendar day
  const handleSelectCalendarDay = (dayItem: CalendarDayItem) => {
    setSelectedTargetDate(dayItem.dateString);
    setSelectedDay(dayItem.dayName);

    // If there is a matching class on this day, auto-populate time and room
    const matchOnDay = matchingSessions.find((s) => s.day === dayItem.dayName);
    if (matchOnDay) {
      setSelectedSessionId(matchOnDay.id);
      setSelectedTime(matchOnDay.start);
      setSelectedRoom(matchOnDay.room || '');
    }
  };

  // Handler when student taps a specific matching timetable session pill
  const handleSelectMatchingSession = (s: Session) => {
    setSelectedSessionId(s.id);
    setSelectedDay(s.day);
    setSelectedTime(s.start);
    setSelectedRoom(s.room || '');

    const nextDate = getNextSessionDate(s.day, s.start);
    setSelectedTargetDate(format(nextDate, 'yyyy-MM-dd'));
  };

  // Filtered task reminders
  const filteredTasks = useMemo(() => {
    if (filterType === 'pending') return taskReminders.filter((t) => !t.isCompleted);
    if (filterType === 'completed') return taskReminders.filter((t) => t.isCompleted);
    return taskReminders;
  }, [taskReminders, filterType]);

  const pendingCount = useMemo(() => {
    return taskReminders.filter((t) => !t.isCompleted).length;
  }, [taskReminders]);

  const completedCount = useMemo(() => {
    return taskReminders.filter((t) => t.isCompleted).length;
  }, [taskReminders]);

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

  const handleCreateNewTask = async () => {
    if (!taskText.trim()) {
      Alert.alert(t('common.appName'), 'Veuillez saisir une description pour ce travail.');
      return;
    }

    await addTaskReminder({
      sessionId: selectedSessionId,
      moduleName: currentModule || 'Module',
      sessionType: selectedType,
      sessionDay: selectedDay,
      sessionTime: selectedTime,
      targetDate: selectedTargetDate || undefined,
      room: selectedRoom || undefined,
      taskDescription: taskText.trim(),
      reminderTiming: timing,
    });

    setTaskText('');
    setIsAddingNew(false);
  };

  const formatTaskDateLabel = (item: any) => {
    if (item.targetDate) {
      try {
        const [y, m, d] = item.targetDate.split('-').map(Number);
        const parsed = new Date(y, m - 1, d);
        return format(parsed, 'EEEE d MMMM', { locale: dateLocale });
      } catch {
        return item.targetDate;
      }
    }
    return t(`days.${item.sessionDay}`, { defaultValue: item.sessionDay });
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} className="h-[92%] max-h-[92%]">
      <View className="flex-1 flex-col pt-1">
        {/* Header */}
        <View className="flex-row items-center justify-between mb-2">
          <View className="flex-row items-center">
            <View className="w-10 h-10 rounded-full bg-violet-500/15 items-center justify-center me-3">
              <Bell size={20} color="#6D28D9" strokeWidth={2.2} />
            </View>
            <View className="flex-col">
              <Text className="text-xl font-bold text-ink">
                {t('reminders.pageTitle')}
              </Text>
              <Text className="text-xs text-ink-soft">
                {t('reminders.pageSubtitle')}
              </Text>
            </View>
          </View>
        </View>

        {/* Stats Banner */}
        <View className="flex-row items-center justify-between bg-muted/60 border border-border/70 rounded-2xl p-3 mb-2.5">
          <View className="flex-row items-center">
            {pendingCount === 0 ? (
              <Sparkles size={17} color="#059669" />
            ) : (
              <Bell size={17} color="#6D28D9" />
            )}
            <Text className="text-xs font-semibold text-ink ms-2">
              {pendingCount === 0
                ? t('reminders.emptyPending')
                : `${pendingCount} devoir(s) à préparer`}
            </Text>
          </View>

          <View className="bg-surface px-2.5 py-0.5 rounded-full border border-border/60">
            <Text className="text-xs font-black text-violet-800 tabular-nums">
              {pendingCount}
            </Text>
          </View>
        </View>

        {/* Filter Chips */}
        <View className="flex-row items-center space-x-2 gap-2 mb-3">
          <Pressable
            onPress={() => setFilterType('pending')}
            className={`px-3 py-1 rounded-full border ${
              filterType === 'pending'
                ? 'bg-primary border-primary'
                : 'bg-surface border-border/70 active:bg-muted'
            }`}
          >
            <Text
              className={`text-xs font-bold ${
                filterType === 'pending' ? 'text-white' : 'text-ink-soft'
              }`}
            >
              {t('reminders.filterPending')} ({pendingCount})
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setFilterType('completed')}
            className={`px-3 py-1 rounded-full border ${
              filterType === 'completed'
                ? 'bg-primary border-primary'
                : 'bg-surface border-border/70 active:bg-muted'
            }`}
          >
            <Text
              className={`text-xs font-bold ${
                filterType === 'completed' ? 'text-white' : 'text-ink-soft'
              }`}
            >
              {t('reminders.filterCompleted')} ({completedCount})
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setFilterType('all')}
            className={`px-3 py-1 rounded-full border ${
              filterType === 'all'
                ? 'bg-primary border-primary'
                : 'bg-surface border-border/70 active:bg-muted'
            }`}
          >
            <Text
              className={`text-xs font-bold ${
                filterType === 'all' ? 'text-white' : 'text-ink-soft'
              }`}
            >
              {t('reminders.filterAll')} ({taskReminders.length})
            </Text>
          </Pressable>
        </View>

        {/* Add New Task Form Modal Expansion */}
        {isAddingNew && (
          <View className="bg-surface border border-violet-400/40 rounded-2xl p-4 mb-3 shadow-md">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-sm font-bold text-ink">
                {t('reminders.addTask')}
              </Text>
              <Pressable onPress={() => setIsAddingNew(false)}>
                <Text className="text-xs font-semibold text-ink-soft">{t('common.cancel')}</Text>
              </Pressable>
            </View>

            {/* 1. Module Picker */}
            <Text className="text-xs font-semibold text-ink-soft mb-1">Module :</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-2.5">
              <View className="flex-row gap-1.5">
                {availableModules.map((m) => {
                  const isSel = currentModule === m;
                  return (
                    <Pressable
                      key={m}
                      onPress={() => setSelectedModule(m)}
                      className={`px-2.5 py-1 rounded-lg border ${
                        isSel ? 'bg-primary border-primary' : 'bg-muted border-border'
                      }`}
                    >
                      <Text className={`text-xs font-bold ${isSel ? 'text-white' : 'text-ink'}`}>
                        {m}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>

            {/* 2. Type Picker (TP, TD, Cours) */}
            <View className="flex-row items-center gap-2 mb-2.5">
              {(['tp', 'td', 'cours'] as SessionType[]).map((typ) => {
                const isSel = selectedType === typ;
                return (
                  <Pressable
                    key={typ}
                    onPress={() => setSelectedType(typ)}
                    className={`px-3 py-1 rounded-md border ${
                      isSel ? 'bg-ink border-ink' : 'bg-muted border-border'
                    }`}
                  >
                    <Text className={`text-xs font-bold uppercase ${isSel ? 'text-white' : 'text-ink-soft'}`}>
                      {typ}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* 3. Timetable Detected Session(s) Pills */}
            {matchingSessions.length > 0 ? (
              <View className="mb-2.5 bg-violet-50 border border-violet-200/70 rounded-xl p-2.5">
                <Text className="text-[11px] font-bold text-violet-900 mb-1.5">
                  {t('reminders.timetableMode')} :
                </Text>
                <View className="flex-row flex-wrap gap-1.5">
                  {matchingSessions.map((s) => {
                    const isSessionSel = selectedSessionId === s.id;
                    return (
                      <Pressable
                        key={s.id}
                        onPress={() => handleSelectMatchingSession(s)}
                        className={`flex-row items-center px-2.5 py-1.5 rounded-lg border ${
                          isSessionSel
                            ? 'bg-violet-700 border-violet-800'
                            : 'bg-surface border-violet-300 active:bg-violet-100'
                        }`}
                      >
                        {isSessionSel && <Check size={12} color="#FFFFFF" className="me-1" />}
                        <Text
                          className={`text-xs font-bold capitalize ${
                            isSessionSel ? 'text-white' : 'text-violet-950'
                          }`}
                        >
                          {t(`days.${s.day}`, { defaultValue: s.day })} {s.start}
                          {s.room ? ` • ${s.room}` : ''}
                          {s.group !== 'ALL' ? ` (${s.group})` : ''}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : (
              <View className="mb-2 bg-amber-50 border border-amber-200 rounded-xl p-2">
                <Text className="text-[11px] text-amber-900">
                  {t('reminders.noTimetableMatch', 'Aucune séance trouvée dans l\'emploi du temps. Choisissez une date ci-dessous :')}
                </Text>
              </View>
            )}

            {/* 4. Interactive Calendar Strip (Pick Any Date/Day) */}
            <View className="mb-2.5">
              <View className="flex-row items-center justify-between mb-1.5">
                <Text className="text-xs font-semibold text-ink-soft">
                  {t('reminders.pickCalendarDate')}
                </Text>
                {selectedTargetDate ? (
                  <Text className="text-[11px] font-bold text-primary">
                    {selectedTargetDate}
                  </Text>
                ) : null}
              </View>

              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View className="flex-row gap-2 py-0.5">
                  {calendarDays.map((item) => {
                    const isSelectedDate = selectedTargetDate === item.dateString;
                    return (
                      <Pressable
                        key={item.dateString}
                        onPress={() => handleSelectCalendarDay(item)}
                        className={`w-14 py-2 rounded-xl items-center justify-center border ${
                          isSelectedDate
                            ? 'bg-primary border-primary shadow-xs'
                            : item.hasMatchingClass
                            ? 'bg-violet-50 border-violet-300'
                            : 'bg-muted/60 border-border'
                        }`}
                      >
                        <Text
                          className={`text-[10px] font-semibold capitalize ${
                            isSelectedDate
                              ? 'text-white'
                              : item.hasMatchingClass
                              ? 'text-violet-900'
                              : 'text-ink-soft'
                          }`}
                        >
                          {item.dayShort}
                        </Text>
                        <Text
                          className={`text-sm font-extrabold my-0.5 ${
                            isSelectedDate
                              ? 'text-white'
                              : item.hasMatchingClass
                              ? 'text-violet-900'
                              : 'text-ink'
                          }`}
                        >
                          {item.dayNumber}
                        </Text>
                        <Text
                          className={`text-[9px] font-medium capitalize ${
                            isSelectedDate ? 'text-white/80' : 'text-ink-soft/70'
                          }`}
                        >
                          {item.monthShort}
                        </Text>
                        {item.hasMatchingClass && !isSelectedDate && (
                          <View className="w-1.5 h-1.5 rounded-full bg-violet-600 mt-0.5" />
                        )}
                      </Pressable>
                    );
                  })}
                </View>
              </ScrollView>
            </View>

            {/* 5. Time & Room Row */}
            <View className="flex-row items-center gap-2 mb-2.5">
              <View className="flex-1 flex-row items-center bg-muted/50 border border-border/70 rounded-xl px-2.5 py-1.5">
                <Clock size={13} color="#6B6258" />
                <TextInput
                  value={selectedTime}
                  onChangeText={setSelectedTime}
                  placeholder="08:30"
                  placeholderTextColor="#8C827A"
                  className="ms-1.5 text-xs font-bold text-ink flex-1"
                />
              </View>

              <View className="flex-1 flex-row items-center bg-muted/50 border border-border/70 rounded-xl px-2.5 py-1.5">
                <MapPin size={13} color="#6B6258" />
                <TextInput
                  value={selectedRoom}
                  onChangeText={setSelectedRoom}
                  placeholder="Salle / Labo"
                  placeholderTextColor="#8C827A"
                  className="ms-1.5 text-xs font-semibold text-ink flex-1"
                />
              </View>
            </View>

            {/* 6. Task Description Input */}
            <TextInput
              value={taskText}
              onChangeText={setTaskText}
              placeholder={t('reminders.taskPlaceholder')}
              placeholderTextColor="#8C827A"
              multiline
              className="bg-muted/50 border border-border/70 rounded-xl p-2.5 text-sm text-ink mb-2.5 min-h-[50px]"
            />

            {/* 7. Notification Timing Pills */}
            <View className="flex-row flex-wrap gap-1.5 mb-3">
              {(['1_day_before', '2_days_before', 'same_day_2h'] as ReminderTiming[]).map(
                (timingVal) => {
                  const isSelected = timing === timingVal;
                  return (
                    <Pressable
                      key={timingVal}
                      onPress={() => setTiming(timingVal)}
                      className={`px-2.5 py-1 rounded-full border ${
                        isSelected
                          ? 'bg-violet-700 border-violet-700'
                          : 'bg-muted border-border'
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

            {/* Form Action Buttons */}
            <View className="flex-row justify-end gap-2">
              <Pressable
                onPress={() => setIsAddingNew(false)}
                className="px-3 py-1.5 rounded-lg active:bg-muted"
              >
                <Text className="text-xs font-semibold text-ink-soft">
                  {t('common.cancel')}
                </Text>
              </Pressable>

              <Pressable
                onPress={handleCreateNewTask}
                className="px-4 py-2 rounded-xl bg-primary active:opacity-90 shadow-xs"
              >
                <Text className="text-xs font-bold text-white">
                  {t('reminders.saveReminder')}
                </Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* Reminders List */}
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 30 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {filteredTasks.length === 0 ? (
            <View className="items-center justify-center py-10 px-4 bg-muted/30 rounded-2xl border border-dashed border-border/80 my-2">
              <Sparkles size={32} color="#059669" strokeWidth={1.5} />
              <Text className="text-sm font-semibold text-ink text-center mt-2.5">
                {t('reminders.emptyPending')}
              </Text>
              {!isAddingNew && (
                <Pressable
                  onPress={() => setIsAddingNew(true)}
                  className="mt-3.5 px-4 py-2.5 rounded-xl bg-primary flex-row items-center active:opacity-90 shadow-sm"
                >
                  <Plus size={16} color="#FFFFFF" strokeWidth={2.5} />
                  <Text className="text-xs font-bold text-white ms-1.5">
                    {t('reminders.addTask')}
                  </Text>
                </Pressable>
              )}
            </View>
          ) : (
            filteredTasks.map((item) => (
              <View
                key={item.id}
                className={`bg-surface border rounded-2xl p-4 mb-3 shadow-xs ${
                  item.isCompleted ? 'border-border/60 opacity-70' : 'border-border/80'
                }`}
              >
                {/* Module & Type Header */}
                <View className="flex-row items-center justify-between mb-2">
                  <View className="flex-row items-center flex-1 me-2">
                    <View
                      className={`px-2 py-0.5 rounded-md me-2 ${
                        item.sessionType === 'td'
                          ? 'bg-violet-100 border border-violet-200'
                          : item.sessionType === 'tp'
                          ? 'bg-orange-100 border border-orange-200'
                          : 'bg-emerald-100 border border-emerald-200'
                      }`}
                    >
                      <Text
                        className={`text-[10px] font-black uppercase ${
                          item.sessionType === 'td'
                            ? 'text-violet-800'
                            : item.sessionType === 'tp'
                            ? 'text-orange-800'
                            : 'text-emerald-800'
                        }`}
                      >
                        {item.sessionType}
                      </Text>
                    </View>
                    <Text className="text-sm font-bold text-ink flex-1" numberOfLines={1}>
                      {item.moduleName}
                    </Text>
                  </View>

                  <Pressable
                    onPress={() => deleteTaskReminder(item.id)}
                    className="p-1 rounded-md active:bg-muted"
                  >
                    <Trash2 size={14} color="#DC2626" />
                  </Pressable>
                </View>

                {/* Task Description with Checkbox */}
                <Pressable
                  onPress={() => toggleTaskReminderCompleted(item.id)}
                  className="flex-row items-start mb-2.5 active:opacity-80"
                >
                  {item.isCompleted ? (
                    <CheckCircle2 size={18} color="#059669" className="mt-0.5 me-2" />
                  ) : (
                    <Circle size={18} color="#6B6258" className="mt-0.5 me-2" />
                  )}
                  <Text
                    className={`flex-1 text-sm font-semibold ms-2 ${
                      item.isCompleted
                        ? 'text-ink-soft line-through'
                        : 'text-ink font-bold'
                    }`}
                  >
                    {item.taskDescription}
                  </Text>
                </Pressable>

                {/* Timing & Exact Date Info */}
                <View className="flex-row items-center justify-between pt-2 border-t border-border/40">
                  <View className="flex-row items-center flex-1 me-2">
                    <CalendarDays size={12} color="#6B6258" />
                    <Text className="text-[11px] font-medium text-ink-soft ms-1.5 capitalize" numberOfLines={1}>
                      {formatTaskDateLabel(item)} • {item.sessionTime}
                      {item.room ? ` (${item.room})` : ''}
                    </Text>
                  </View>

                  <View className="flex-row items-center bg-violet-500/10 px-2 py-0.5 rounded-full border border-violet-500/20">
                    <Bell size={11} color="#6D28D9" />
                    <Text className="text-[10px] font-bold text-violet-900 ms-1">
                      {getTimingLabel(item.reminderTiming)}
                    </Text>
                  </View>
                </View>
              </View>
            ))
          )}

          {/* Quick Add Button at bottom if not adding */}
          {!isAddingNew && filteredTasks.length > 0 && (
            <Pressable
              onPress={() => setIsAddingNew(true)}
              className="flex-row items-center justify-center p-3 rounded-2xl bg-muted/60 border border-dashed border-border mt-2 active:bg-muted"
            >
              <Plus size={16} color="#CC4A0E" strokeWidth={2.5} />
              <Text className="text-xs font-bold text-primary ms-2">
                {t('reminders.addTask')}
              </Text>
            </Pressable>
          )}
        </ScrollView>
      </View>
    </BottomSheet>
  );
};
