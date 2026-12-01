export type DayOfWeek =
  | 'sunday'
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday';

export type SessionType = 'cours' | 'td' | 'tp';

// Dynamic group name (e.g. 'G1', 'G2', 'G3', 'Section A', 'ALL')
export type SessionGroup = string;

export interface Session {
  id: string;
  timetable_id: string;
  day: DayOfWeek;
  group: SessionGroup;
  start: string; // "HH:MM" (e.g. "08:00")
  end: string;   // "HH:MM" (e.g. "09:30")
  module: string;
  type: SessionType;
  teacher: string | null;
  room: string | null;
  confidence?: 'high' | 'low'; // for low-confidence extracted fields warning
}

export interface Timetable {
  id: string;
  code: string;
  title: string;
  owner_id: string;
  source_file_url: string | null;
  created_at: string;
  sessions: Session[];
}
