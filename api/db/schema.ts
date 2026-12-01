import { pgTable, uuid, varchar, text, timestamp, pgEnum } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Day enum (Sunday-first week for Algeria)
export const dayEnum = pgEnum('day', [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
]);

// Session type enum
export const sessionTypeEnum = pgEnum('session_type', ['cours', 'td', 'tp']);

// 1. Timetables Table
export const timetables = pgTable('timetables', {
  id: uuid('id').defaultRandom().primaryKey(),
  code: varchar('code', { length: 8 }).notNull().unique(), // 6-8 char code for short link & QR
  title: text('title').notNull(),
  ownerId: text('owner_id').notNull(), // Clerk User ID of creator
  sourceFileUrl: text('source_file_url'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// 2. Sessions Table
export const sessions = pgTable('sessions', {
  id: uuid('id').defaultRandom().primaryKey(),
  timetableId: uuid('timetable_id')
    .notNull()
    .references(() => timetables.id, { onDelete: 'cascade' }),
  day: dayEnum('day').notNull(),
  group: varchar('group', { length: 32 }).notNull().default('ALL'), // "ALL", "G1", "G2"
  start: varchar('start', { length: 5 }).notNull(), // "HH:MM" e.g. "08:00"
  end: varchar('end', { length: 5 }).notNull(), // "HH:MM" e.g. "09:30"
  module: text('module').notNull(),
  type: sessionTypeEnum('type').notNull().default('cours'),
  teacher: text('teacher'),
  room: text('room'),
});

// 3. Memberships Table
export const memberships = pgTable('memberships', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').notNull(), // Clerk User ID
  timetableId: uuid('timetable_id')
    .notNull()
    .references(() => timetables.id, { onDelete: 'cascade' }),
  group: varchar('group', { length: 32 }).notNull().default('ALL'),
  joinedAt: timestamp('joined_at', { withTimezone: true }).defaultNow().notNull(),
});

// Relations
export const timetablesRelations = relations(timetables, ({ many }) => ({
  sessions: many(sessions),
  memberships: many(memberships),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  timetable: one(timetables, {
    fields: [sessions.timetableId],
    references: [timetables.id],
  }),
}));

export const membershipsRelations = relations(memberships, ({ one }) => ({
  timetable: one(timetables, {
    fields: [memberships.timetableId],
    references: [timetables.id],
  }),
}));
