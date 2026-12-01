import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Session, Timetable, SessionGroup, DayOfWeek } from '@/types/timetable';
import { AbsenceMap, createDefaultModuleAbsence } from '@/types/absence';
import { SessionTaskReminder } from '@/types/task-reminder';
import {
  scheduleTaskNotification,
  cancelTaskNotification,
  scheduleSessionNotification,
} from '@/lib/notifications';
import { MOCK_TIMETABLE, MOCK_SESSIONS } from '@/data/mock-timetable';
import i18n, { changeLanguage } from '@/lib/i18n';

interface TimetableState {
  timetable: Timetable;
  sessions: Session[];
  selectedGroup: SessionGroup;
  selectedDay: DayOfWeek;
  selectedSessionForDetail: Session | null;
  detailSheetVisible: boolean;
  language: 'fr' | 'ar';
  reminders: Record<string, boolean>;
  sessionNotificationIds: Record<string, string>;
  absences: AbsenceMap;
  absenceManagerVisible: boolean;
  taskReminders: SessionTaskReminder[];
  reminderModalVisible: boolean;
  onboardingVisible: boolean;

  // Actions
  setOnboardingVisible: (visible: boolean) => void;
  setSelectedGroup: (group: SessionGroup) => void;
  setSelectedDay: (day: DayOfWeek) => void;
  openSessionDetail: (session: Session) => void;
  closeSessionDetail: () => void;
  updateSession: (updatedSession: Session) => void;
  deleteSession: (id: string) => void;
  addSession: (session: Omit<Session, 'id' | 'timetable_id'>) => void;
  toggleReminder: (sessionId: string) => Promise<boolean>;
  setLanguage: (lang: 'fr' | 'ar') => Promise<void>;
  resetToMockData: () => void;
  clearUserTimetable: () => void;
  loadExtractedTimetable: (data: { title: string; sessions: any[] }) => void;
  loadServerTimetable: (serverTimetable: any, serverSessions: any[]) => void;
  setSavedCode: (id: string, code: string) => void;
  setAbsenceManagerVisible: (visible: boolean) => void;
  incrementAbsence: (moduleName: string, type: 'td' | 'tp', isJustified?: boolean) => void;
  decrementAbsence: (moduleName: string, type: 'td' | 'tp', isJustified?: boolean) => void;
  resetModuleAbsences: (moduleName: string, type?: 'td' | 'tp') => void;
  setReminderModalVisible: (visible: boolean) => void;
  addTaskReminder: (task: Omit<SessionTaskReminder, 'id' | 'isCompleted' | 'createdAt'>) => Promise<void>;
  toggleTaskReminderCompleted: (id: string) => Promise<void>;
  deleteTaskReminder: (id: string) => Promise<void>;
}

export const useTimetableStore = create<TimetableState>()(
  persist(
    (set, get) => ({
      timetable: MOCK_TIMETABLE,
      sessions: MOCK_SESSIONS,
      selectedGroup: 'G1', // Default student group
      selectedDay: 'sunday', // Default day (Algeria week starts on Sunday)
      selectedSessionForDetail: null,
      detailSheetVisible: false,
      language: i18n.language === 'ar' ? 'ar' : 'fr',
      reminders: {},
      sessionNotificationIds: {},
      absences: {},
      absenceManagerVisible: false,
      taskReminders: [],
      reminderModalVisible: false,
      onboardingVisible: false,

  setOnboardingVisible: (onboardingVisible) => set({ onboardingVisible }),

  setSelectedGroup: (selectedGroup) => set({ selectedGroup }),

  setSelectedDay: (selectedDay) => set({ selectedDay }),

  openSessionDetail: (session) =>
    set({ selectedSessionForDetail: session, detailSheetVisible: true }),

  closeSessionDetail: () =>
    set({ detailSheetVisible: false, selectedSessionForDetail: null }),

  updateSession: (updatedSession) => {
    set((state) => ({
      sessions: state.sessions.map((s) =>
        s.id === updatedSession.id ? updatedSession : s
      ),
      selectedSessionForDetail:
        state.selectedSessionForDetail?.id === updatedSession.id
          ? updatedSession
          : state.selectedSessionForDetail,
    }));
  },

  deleteSession: async (id) => {
    const notifId = get().sessionNotificationIds?.[id];
    if (notifId) {
      await cancelTaskNotification(notifId);
    }
    set((state) => {
      const nextNotifs = { ...(state.sessionNotificationIds || {}) };
      delete nextNotifs[id];
      return {
        sessions: state.sessions.filter((s) => s.id !== id),
        sessionNotificationIds: nextNotifs,
        detailSheetVisible:
          state.selectedSessionForDetail?.id === id
            ? false
            : state.detailSheetVisible,
      };
    });
  },

  addSession: (newSessionData) => {
    const id = `sess-${Date.now()}`;
    const newSession: Session = {
      ...newSessionData,
      id,
      timetable_id: get().timetable.id,
      confidence: 'high',
    };
    set((state) => ({
      sessions: [newSession, ...state.sessions],
    }));
  },

  setLanguage: async (lang) => {
    await changeLanguage(lang);
    set({ language: lang });
  },

  resetToMockData: () => {
    set({
      timetable: MOCK_TIMETABLE,
      sessions: MOCK_SESSIONS,
      selectedGroup: 'G1',
      selectedDay: 'sunday',
    });
  },

  clearUserTimetable: () => {
    set({
      timetable: {
        id: 'empty',
        code: '',
        title: 'Aucun emploi du temps',
        owner_id: '',
        source_file_url: null,
        created_at: new Date().toISOString(),
        sessions: [],
      },
      sessions: [],
      selectedGroup: 'ALL',
      selectedDay: 'sunday',
      selectedSessionForDetail: null,
      detailSheetVisible: false,
      reminders: {},
      sessionNotificationIds: {},
      taskReminders: [],
      absences: {},
    });
  },

  loadExtractedTimetable: (data) => {
    const timetableId = `tt-${Date.now()}`;
    const newTimetable: Timetable = {
      id: timetableId,
      code: '',
      title: data.title || 'Emploi du temps extrait',
      owner_id: 'current-user',
      source_file_url: null,
      created_at: new Date().toISOString(),
      sessions: [],
    };

    const newSessions: Session[] = (data.sessions || []).map((s, index) => ({
      id: `sess-${Date.now()}-${index}`,
      timetable_id: timetableId,
      day: s.day || 'sunday',
      group: (s.group && s.group.trim() !== '' ? s.group.trim() : 'ALL') as SessionGroup,
      start: s.start,
      end: s.end,
      module: s.module,
      type: s.type || 'cours',
      teacher: s.teacher ?? null,
      room: s.room ?? null,
      confidence: s.confidence || 'high',
    }));

    // Find the first non-ALL group if any, otherwise default to 'ALL'
    const distinctGroups = Array.from(new Set(newSessions.map((s) => s.group))).filter(
      (g) => g && g !== 'ALL'
    );
    const initialGroup = distinctGroups.length > 0 ? distinctGroups[0] : 'ALL';

    set({
      timetable: newTimetable,
      sessions: newSessions,
      selectedGroup: initialGroup,
      selectedDay: 'sunday',
    });
  },

  loadServerTimetable: (serverTimetable: any, serverSessions: any[]) => {
    const timetable: Timetable = {
      id: serverTimetable.id,
      code: serverTimetable.code,
      title: serverTimetable.title || 'Emploi du temps rejoint',
      owner_id: serverTimetable.ownerId || serverTimetable.owner_id || 'remote-owner',
      source_file_url: serverTimetable.sourceFileUrl || serverTimetable.source_file_url || null,
      created_at: serverTimetable.createdAt || serverTimetable.created_at || new Date().toISOString(),
      sessions: [],
    };

    const newSessions: Session[] = (serverSessions || []).map((s: any, idx: number) => ({
      id: s.id || `sess-server-${idx}`,
      timetable_id: serverTimetable.id,
      day: s.day || 'sunday',
      group: (s.group && s.group.trim() !== '' ? s.group.trim() : 'ALL') as SessionGroup,
      start: s.start,
      end: s.end,
      module: s.module,
      type: s.type || 'cours',
      teacher: s.teacher ?? null,
      room: s.room ?? null,
      confidence: 'high',
    }));

    const distinctGroups = Array.from(new Set(newSessions.map((s) => s.group))).filter(
      (g) => g && g !== 'ALL'
    );
    const initialGroup = distinctGroups.length > 0 ? distinctGroups[0] : 'ALL';

    set({
      timetable,
      sessions: newSessions,
      selectedGroup: initialGroup,
      selectedDay: 'sunday',
    });
  },

  toggleReminder: async (sessionId: string) => {
        const current = !!get().reminders[sessionId];
        const next = !current;
        const currentNotifId = get().sessionNotificationIds?.[sessionId];

        if (!next) {
          if (currentNotifId) {
            await cancelTaskNotification(currentNotifId);
          }
          set((state) => {
            const nextNotifs = { ...(state.sessionNotificationIds || {}) };
            delete nextNotifs[sessionId];
            return {
              reminders: {
                ...state.reminders,
                [sessionId]: false,
              },
              sessionNotificationIds: nextNotifs,
            };
          });
          return false;
        }

        const session = get().sessions.find((s) => s.id === sessionId);
        let notifId: string | undefined;
        if (session) {
          notifId = await scheduleSessionNotification(session);
        }

        set((state) => ({
          reminders: {
            ...state.reminders,
            [sessionId]: true,
          },
          sessionNotificationIds: {
            ...(state.sessionNotificationIds || {}),
            ...(notifId ? { [sessionId]: notifId } : {}),
          },
        }));

        return true;
      },

      setSavedCode: (id, code) => {
        set((state) => ({
          timetable: {
            ...state.timetable,
            id,
            code,
          },
        }));
      },

      setAbsenceManagerVisible: (absenceManagerVisible) => set({ absenceManagerVisible }),

      incrementAbsence: (moduleName, type, isJustified = false) => {
        const key = moduleName.trim();
        set((state) => {
          const currentMod = state.absences[key] || createDefaultModuleAbsence(key);
          const currentCounter = currentMod[type] || { unjustified: 0, justified: 0 };

          const updatedCounter = isJustified
            ? { ...currentCounter, justified: currentCounter.justified + 1 }
            : { ...currentCounter, unjustified: currentCounter.unjustified + 1 };

          return {
            absences: {
              ...state.absences,
              [key]: {
                ...currentMod,
                [type]: updatedCounter,
              },
            },
          };
        });
      },

      decrementAbsence: (moduleName, type, isJustified = false) => {
        const key = moduleName.trim();
        set((state) => {
          const currentMod = state.absences[key] || createDefaultModuleAbsence(key);
          const currentCounter = currentMod[type] || { unjustified: 0, justified: 0 };

          const updatedCounter = isJustified
            ? { ...currentCounter, justified: Math.max(0, currentCounter.justified - 1) }
            : { ...currentCounter, unjustified: Math.max(0, currentCounter.unjustified - 1) };

          return {
            absences: {
              ...state.absences,
              [key]: {
                ...currentMod,
                [type]: updatedCounter,
              },
            },
          };
        });
      },

      resetModuleAbsences: (moduleName, type) => {
        const key = moduleName.trim();
        set((state) => {
          const currentMod = state.absences[key] || createDefaultModuleAbsence(key);
          if (type) {
            return {
              absences: {
                ...state.absences,
                [key]: {
                  ...currentMod,
                  [type]: { unjustified: 0, justified: 0 },
                },
              },
            };
          }
          return {
            absences: {
              ...state.absences,
              [key]: createDefaultModuleAbsence(key),
            },
          };
        });
      },

      setReminderModalVisible: (reminderModalVisible) => set({ reminderModalVisible }),

      addTaskReminder: async (taskData) => {
        const id = `task-${Date.now()}`;
        const notificationId = await scheduleTaskNotification(taskData);

        const newTask: SessionTaskReminder = {
          ...taskData,
          id,
          scheduledNotificationId: notificationId,
          isCompleted: false,
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          taskReminders: [newTask, ...state.taskReminders],
        }));
      },

      toggleTaskReminderCompleted: async (id) => {
        const currentTask = get().taskReminders.find((t) => t.id === id);
        if (!currentTask) return;

        const nextCompleted = !currentTask.isCompleted;

        if (nextCompleted && currentTask.scheduledNotificationId) {
          await cancelTaskNotification(currentTask.scheduledNotificationId);
        } else if (!nextCompleted) {
          const newNotifId = await scheduleTaskNotification(currentTask);
          set((state) => ({
            taskReminders: state.taskReminders.map((t) =>
              t.id === id ? { ...t, isCompleted: false, scheduledNotificationId: newNotifId } : t
            ),
          }));
          return;
        }

        set((state) => ({
          taskReminders: state.taskReminders.map((t) =>
            t.id === id ? { ...t, isCompleted: nextCompleted } : t
          ),
        }));
      },

      deleteTaskReminder: async (id) => {
        const currentTask = get().taskReminders.find((t) => t.id === id);
        if (currentTask?.scheduledNotificationId) {
          await cancelTaskNotification(currentTask.scheduledNotificationId);
        }

        set((state) => ({
          taskReminders: state.taskReminders.filter((t) => t.id !== id),
        }));
      },
    }),
    {
      name: '@timetable_active_store_v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        timetable: state.timetable,
        sessions: state.sessions,
        selectedGroup: state.selectedGroup,
        reminders: state.reminders,
        sessionNotificationIds: state.sessionNotificationIds,
        absences: state.absences,
        taskReminders: state.taskReminders,
      }),
    }
  )
);
