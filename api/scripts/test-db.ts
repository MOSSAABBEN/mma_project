import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import { db, timetables } from '../db';

async function main() {
  console.log('Testing connection to Neon PostgreSQL...');
  const count = await db.select().from(timetables);
  console.log('Query successful! Current timetables count:', count.length);
  process.exit(0);
}

main().catch((err) => {
  console.error('Database connection test failed:', err);
  process.exit(1);
});
