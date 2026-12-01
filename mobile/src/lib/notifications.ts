import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { DayOfWeek, Session } from '@/types/timetable';
import { ReminderTiming, SessionTaskReminder } from '@/types/task-reminder';

// Configure notification behavior when app is in foreground
if (Platform.OS !== 'web') {
  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
      }),
    });
  } catch (err) {
    console.warn('Could not set notification handler:', err);
  }
}

/**
 * Request notification permissions from device
 */
export async function requestNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') return false;

  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    return finalStatus === 'granted';
  } catch (err) {
    console.warn('Error requesting notification permissions:', err);
    return false;
  }
}

/**
 * Calculate the next upcoming occurrence of a given session day & time
 */
export function getNextSessionDate(day: DayOfWeek, time: string): Date {
  const dayMap: Record<DayOfWeek, number> = {
    sunday: 0,
    monday: 1,
    tuesday: 2,
    wednesday: 3,
    thursday: 4,
    friday: 5,
    saturday: 6,
  };

  const targetDay = dayMap[day] ?? 0;
  const now = new Date();
  const currentDay = now.getDay();
  const [hours, minutes] = (time || '08:00').split(':').map(Number);

  let daysUntil = (targetDay - currentDay + 7) % 7;
  const candidate = new Date(now);
  candidate.setDate(now.getDate() + daysUntil);
  candidate.setHours(hours || 8, minutes || 0, 0, 0);

  // If time has already passed today, schedule for next week
  if (candidate.getTime() <= now.getTime()) {
    candidate.setDate(candidate.getDate() + 7);
  }

  return candidate;
}

/**
 * Calculate the exact trigger date based on reminder timing
 */
export function calculateTriggerDate(sessionDate: Date, timing: ReminderTiming): Date {
  const trigger = new Date(sessionDate);

  switch (timing) {
    case '2_days_before':
      trigger.setDate(trigger.getDate() - 2);
      trigger.setHours(18, 0, 0, 0); // 18:00 two days prior
      break;
    case '1_day_before':
    default:
      trigger.setDate(trigger.getDate() - 1);
      trigger.setHours(18, 0, 0, 0); // 18:00 the eve before
      break;
    case 'same_day_2h':
      trigger.setHours(trigger.getHours() - 2);
      break;
  }

  // If trigger is already in the past, schedule for 1 minute in the future
  if (trigger.getTime() <= Date.now()) {
    return new Date(Date.now() + 60 * 1000);
  }

  return trigger;
}

/**
 * Schedule a local notification on the device for a session task
 */
export async function scheduleTaskNotification(
  task: Omit<SessionTaskReminder, 'id' | 'isCompleted' | 'createdAt'>
): Promise<string | undefined> {
  if (Platform.OS === 'web') return undefined;

  try {
    const hasPermission = await requestNotificationPermissions();
    if (!hasPermission) return undefined;

    let sessionDate: Date;
    if (task.targetDate) {
      const [y, m, d] = task.targetDate.split('-').map(Number);
      const [hours, minutes] = (task.sessionTime || '08:00').split(':').map(Number);
      sessionDate = new Date(y, m - 1, d, hours || 8, minutes || 0, 0, 0);
    } else {
      sessionDate = getNextSessionDate(task.sessionDay, task.sessionTime);
    }

    const triggerDate = calculateTriggerDate(sessionDate, task.reminderTiming);

    const typeUpper = (task.sessionType || 'TP').toUpperCase();
    const title = `📚 Rappel ${typeUpper} : ${task.moduleName}`;
    const dateLabel = task.targetDate || task.sessionDay;
    const body = `À préparer : « ${task.taskDescription} » (Échéance : ${dateLabel} à ${task.sessionTime})`;

    const identifier = await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: true,
        data: {
          moduleName: task.moduleName,
          sessionType: task.sessionType,
          taskDescription: task.taskDescription,
        },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
      },
    });

    return identifier;
  } catch (err) {
    console.warn('Failed to schedule local notification:', err);
    return undefined;
  }
}

/**
 * Cancel a previously scheduled notification
 */
export async function cancelTaskNotification(notificationId?: string): Promise<void> {
  if (Platform.OS === 'web' || !notificationId) return;

  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch (err) {
    console.warn('Failed to cancel notification:', err);
  }
}

/**
 * Schedule a local notification on the device for an upcoming TP/TD/Course session (15 mins prior)
 */
export async function scheduleSessionNotification(session: Session): Promise<string | undefined> {
  if (Platform.OS === 'web') return undefined;

  try {
    const hasPermission = await requestNotificationPermissions();
    if (!hasPermission) return undefined;

    const sessionDate = getNextSessionDate(session.day, session.start);
    // 15 minutes before session begins
    const triggerDate = new Date(sessionDate.getTime() - 15 * 60 * 1000);

    const typeUpper = (session.type || 'cours').toUpperCase();
    const title = `🔔 Séance de ${typeUpper} dans 15 min : ${session.module}`;
    const roomStr = session.room ? ` • Salle : ${session.room}` : '';
    const teacherStr = session.teacher ? ` • ${session.teacher}` : '';
    const body = `Début à ${session.start}${roomStr}${teacherStr}`;

    const finalTrigger = triggerDate.getTime() <= Date.now()
      ? new Date(Date.now() + 60 * 1000)
      : triggerDate;

    const identifier = await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: true,
        data: {
          sessionId: session.id,
          module: session.module,
          type: session.type,
          room: session.room,
        },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: finalTrigger,
      },
    });

    return identifier;
  } catch (err) {
    console.warn('Failed to schedule session notification:', err);
    return undefined;
  }
}
