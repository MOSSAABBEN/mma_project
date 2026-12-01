import { z } from 'zod';

export const DaySchema = z.enum([
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
]);

export const SessionTypeSchema = z.enum(['cours', 'td', 'tp']);

export const ExtractedSessionSchema = z.object({
  day: DaySchema,
  group: z.string().default('ALL'),
  start: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Invalid time format (HH:MM)'),
  end: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Invalid time format (HH:MM)'),
  module: z.string().min(1, 'Module name is required'),
  type: SessionTypeSchema.default('cours'),
  teacher: z.string().nullable().optional().default(null),
  room: z.string().nullable().optional().default(null),
  confidence: z.enum(['high', 'low']).default('high'),
});

export const ExtractedTimetableSchema = z.object({
  title: z.string().min(1).default('Emploi du temps'),
  sessions: z.array(ExtractedSessionSchema).min(1, 'At least one session must be extracted'),
});

export type ExtractedSession = z.infer<typeof ExtractedSessionSchema>;
export type ExtractedTimetable = z.infer<typeof ExtractedTimetableSchema>;

export const CreateTimetableSchema = z.object({
  title: z.string().min(1, 'Le titre est requis'),
  sourceFileUrl: z.string().optional().nullable().default(null),
  sessions: z.array(ExtractedSessionSchema).min(1, 'Au moins une séance doit être fournie'),
});

export const JoinTimetableSchema = z.object({
  group: z.string().min(1, 'Le groupe est requis').default('ALL'),
});

export type CreateTimetableInput = z.infer<typeof CreateTimetableSchema>;
export type JoinTimetableInput = z.infer<typeof JoinTimetableSchema>;

