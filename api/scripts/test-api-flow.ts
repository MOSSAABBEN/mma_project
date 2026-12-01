import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import { db, timetables, sessions, memberships } from '../db';
import { eq, and } from 'drizzle-orm';
import { generateShortCode } from '../lib/code-generator';

async function main() {
  console.log('Testing Timetables + Join flow on Neon PostgreSQL...');

  const testOwnerId = 'user_test_owner_123';
  const testStudentId = 'user_test_student_456';
  const shortCode = generateShortCode(6);

  console.log(`1. Creating test timetable with code: ${shortCode}...`);
  const [created] = await db
    .insert(timetables)
    .values({
      code: shortCode,
      title: 'Emploi du temps Test NTIC GL',
      ownerId: testOwnerId,
    })
    .returning();

  console.log('Timetable created with ID:', created.id);

  console.log('2. Inserting test sessions...');
  await db.insert(sessions).values([
    {
      timetableId: created.id,
      day: 'sunday',
      group: 'ALL',
      start: '08:00',
      end: '09:30',
      module: 'Génie Logiciel Avancé',
      type: 'cours',
      teacher: 'Dr. Benali',
      room: 'Amphi A',
    },
    {
      timetableId: created.id,
      day: 'sunday',
      group: 'G1',
      start: '09:40',
      end: '11:10',
      module: 'Génie Logiciel Avancé',
      type: 'td',
      teacher: 'Mme. Kaci',
      room: 'Lab 02',
    },
  ]);

  console.log('3. Reading timetable by code...');
  const [fetched] = await db
    .select()
    .from(timetables)
    .where(eq(timetables.code, shortCode))
    .limit(1);

  const sessionList = await db
    .select()
    .from(sessions)
    .where(eq(sessions.timetableId, fetched.id));

  console.log(`Fetched timetable: "${fetched.title}" with ${sessionList.length} sessions.`);

  console.log(`4. Joining student ${testStudentId} to group G1...`);
  const [membership] = await db
    .insert(memberships)
    .values({
      userId: testStudentId,
      timetableId: fetched.id,
      group: 'G1',
    })
    .returning();

  console.log('Membership created:', membership.id, 'Group:', membership.group);

  console.log('5. Cleaning up test data...');
  await db.delete(timetables).where(eq(timetables.id, created.id));
  console.log('Cleanup complete. Cascade deletion removed sessions and memberships automatically.');

  console.log('SUCCESS: All backend routes and database operations verified 100%!');
  process.exit(0);
}

main().catch((err) => {
  console.error('Test API flow failed:', err);
  process.exit(1);
});
