import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Session, DayOfWeek, SessionGroup } from '@/types/timetable';

const DAY_TO_ICS: Record<DayOfWeek, { byDay: string; dayIndex: number }> = {
  sunday: { byDay: 'SU', dayIndex: 0 },
  monday: { byDay: 'MO', dayIndex: 1 },
  tuesday: { byDay: 'TU', dayIndex: 2 },
  wednesday: { byDay: 'WE', dayIndex: 3 },
  thursday: { byDay: 'TH', dayIndex: 4 },
  friday: { byDay: 'FR', dayIndex: 5 },
  saturday: { byDay: 'SA', dayIndex: 6 },
};

/**
 * Returns the Date object for the next occurrence of a given day of the week.
 */
function getNextDayOccurrence(targetDayIndex: number, timeStr: string): Date {
  const [hours, minutes] = timeStr.split(':').map((v) => parseInt(v, 10) || 0);
  const now = new Date();
  const currentDay = now.getDay();
  let daysUntil = (targetDayIndex - currentDay + 7) % 7;
  if (daysUntil === 0) {
    // If today is target day, check if time has already passed
    const candidate = new Date(now);
    candidate.setHours(hours, minutes, 0, 0);
    if (candidate <= now) {
      daysUntil = 7;
    }
  }

  const targetDate = new Date(now);
  targetDate.setDate(now.getDate() + daysUntil);
  targetDate.setHours(hours, minutes, 0, 0);
  return targetDate;
}

function formatIcsDateTime(date: Date): string {
  const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
  const y = date.getUTCFullYear();
  const m = pad(date.getUTCMonth() + 1);
  const d = pad(date.getUTCDate());
  const h = pad(date.getUTCHours());
  const min = pad(date.getUTCMinutes());
  const s = pad(date.getUTCSeconds());
  return `${y}${m}${d}T${h}${min}${s}Z`;
}

/**
 * Generates RFC 5545 iCalendar content for university sessions,
 * filtered by the student's selected group (G1, G2, or ALL).
 */
export function generateIcsContent(
  title: string,
  sessions: Session[],
  selectedGroup: SessionGroup = 'ALL'
): string {
  const nowStr = formatIcsDateTime(new Date());

  const targetSessions = sessions.filter((s) => {
    if (selectedGroup === 'ALL') return true;
    return s.group === 'ALL' || s.group === selectedGroup;
  });

  const events = targetSessions.map((session, index) => {
    const dayInfo = DAY_TO_ICS[session.day] || { byDay: 'SU', dayIndex: 0 };
    const startDate = getNextDayOccurrence(dayInfo.dayIndex, session.start);
    const endDate = getNextDayOccurrence(dayInfo.dayIndex, session.end);

    const uid = `session-${session.id || index}@timetablescanner.dz`;
    const summary = `${session.module} (${session.type.toUpperCase()})`;
    const description = [
      session.teacher ? `Enseignant: ${session.teacher}` : '',
      session.group !== 'ALL' ? `Groupe: ${session.group}` : 'Tous les groupes',
      'Généré par Timetable Scanner NTIC',
    ]
      .filter(Boolean)
      .join('\\n');

    const location = session.room ? session.room.replace(/,/g, '\\,') : '';

    return [
      'BEGIN:VEVENT',
      `UID:${uid}`,
      `DTSTAMP:${nowStr}`,
      `DTSTART:${formatIcsDateTime(startDate)}`,
      `DTEND:${formatIcsDateTime(endDate)}`,
      `RRULE:FREQ=WEEKLY;BYDAY=${dayInfo.byDay}`,
      `SUMMARY:${summary.replace(/,/g, '\\,')}`,
      `DESCRIPTION:${description}`,
      location ? `LOCATION:${location}` : '',
      'STATUS:CONFIRMED',
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'DESCRIPTION:Rappel de cours',
      'TRIGGER:-PT30M',
      'END:VALARM',
      'END:VEVENT',
    ]
      .filter(Boolean)
      .join('\r\n');
  });

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//TimetableScanner//AlgerianUniversityTimetable//FR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${title.replace(/,/g, '\\,')}`,
    'X-WR-TIMEZONE:Africa/Algiers',
    events.join('\r\n'),
    'END:VCALENDAR',
  ].join('\r\n');
}

/**
 * Exports the sessions to a .ics file and opens the native share/save sheet.
 */
export async function exportTimetableToCalendar(
  title: string,
  sessions: Session[],
  selectedGroup: SessionGroup = 'ALL'
): Promise<boolean> {
  try {
    const isAvailable = await Sharing.isAvailableAsync();
    if (!isAvailable) {
      throw new Error('Le partage de fichiers n\'est pas disponible sur cet appareil.');
    }

    const icsContent = generateIcsContent(title, sessions, selectedGroup);
    const filename = `emploi_du_temps_${Date.now()}.ics`;
    const fileUri = `${FileSystem.cacheDirectory}${filename}`;

    await FileSystem.writeAsStringAsync(fileUri, icsContent, {
      encoding: FileSystem.EncodingType.UTF8,
    });

    await Sharing.shareAsync(fileUri, {
      mimeType: 'text/calendar',
      dialogTitle: 'Exporter vers votre agenda',
      UTI: 'com.apple.ical.ics',
    });

    return true;
  } catch (error: any) {
    console.error('Error exporting ICS:', error);
    throw error;
  }
}
