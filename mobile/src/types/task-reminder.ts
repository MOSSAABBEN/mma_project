import { DayOfWeek, SessionType } from './timetable';

export type ReminderTiming = '1_day_before' | '2_days_before' | 'same_day_2h';

export interface SessionTaskReminder {
  id: string;
  sessionId?: string;             // Linked session ID if set from a session card
  moduleName: string;            // e.g. "Algorithmique"
  sessionType: SessionType;      // 'td' | 'tp' | 'cours'
  sessionDay: DayOfWeek;         // e.g. 'tuesday'
  sessionTime: string;           // e.g. '09:40'
  targetDate?: string;           // Optional specific calendar date 'YYYY-MM-DD'
  room?: string;                 // Optional room e.g. 'Lab 03'
  taskDescription: string;       // e.g. "Résoudre la série 2 du TP"
  reminderTiming: ReminderTiming;
  scheduledNotificationId?: string; // expo-notifications scheduled notification ID
  isCompleted: boolean;
  createdAt: string;
}
