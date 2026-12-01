import { NextRequest, NextResponse } from 'next/server';
import { db, timetables, sessions, memberships } from '@/db';
import { eq, desc } from 'drizzle-orm';
import { CreateTimetableSchema } from '@/lib/validation';
import { generateShortCode } from '@/lib/code-generator';
import { getAuthUserId } from '@/lib/auth';
import { ZodError } from 'zod';

export async function POST(request: NextRequest) {
  try {
    const userId = await getAuthUserId(request);

    if (!userId) {
      return NextResponse.json(
        { error: 'Non autorisé. Veuillez vous connecter.' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const input = CreateTimetableSchema.parse(body);

    // Generate unique short code with collision avoidance
    let code = '';
    let exists = true;
    let attempts = 0;

    while (exists && attempts < 5) {
      code = generateShortCode(6);
      const [found] = await db
        .select({ id: timetables.id })
        .from(timetables)
        .where(eq(timetables.code, code))
        .limit(1);

      if (!found) {
        exists = false;
      }
      attempts++;
    }

    if (exists) {
      return NextResponse.json(
        { error: 'Impossible de générer un code unique. Veuillez réessayer.' },
        { status: 500 }
      );
    }

    // 1. Insert timetable
    const [createdTimetable] = await db
      .insert(timetables)
      .values({
        code,
        title: input.title,
        ownerId: userId,
        sourceFileUrl: input.sourceFileUrl,
      })
      .returning();

    // 2. Insert all sessions
    const sessionRows = input.sessions.map((s) => ({
      timetableId: createdTimetable.id,
      day: s.day,
      group: s.group,
      start: s.start,
      end: s.end,
      module: s.module,
      type: s.type,
      teacher: s.teacher ?? null,
      room: s.room ?? null,
    }));

    await db.insert(sessions).values(sessionRows);

    // 3. Insert creator membership
    await db.insert(memberships).values({
      userId,
      timetableId: createdTimetable.id,
      group: 'ALL',
    });

    return NextResponse.json(
      {
        success: true,
        id: createdTimetable.id,
        code: createdTimetable.code,
        message: 'Emploi du temps enregistré avec succès.',
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Error in POST /api/timetables:', error);

    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: 'Données invalides.', details: error.errors },
        { status: 422 }
      );
    }

    return NextResponse.json(
      { error: error?.message || 'Erreur lors de la sauvegarde du tableau.' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const userId = await getAuthUserId(request);

    if (!userId) {
      return NextResponse.json(
        { error: 'Non autorisé. Veuillez vous connecter.' },
        { status: 401 }
      );
    }

    // 1. Check if user owns any timetable (latest first)
    let [userTimetable] = await db
      .select({
        id: timetables.id,
        code: timetables.code,
        title: timetables.title,
        ownerId: timetables.ownerId,
        sourceFileUrl: timetables.sourceFileUrl,
        createdAt: timetables.createdAt,
      })
      .from(timetables)
      .where(eq(timetables.ownerId, userId))
      .orderBy(desc(timetables.createdAt))
      .limit(1);

    // 2. If not owner, check if user is a member of any timetable (e.g. joined via code)
    if (!userTimetable) {
      const [membership] = await db
        .select({
          timetableId: memberships.timetableId,
        })
        .from(memberships)
        .where(eq(memberships.userId, userId))
        .orderBy(desc(memberships.joinedAt))
        .limit(1);

      if (membership) {
        [userTimetable] = await db
          .select({
            id: timetables.id,
            code: timetables.code,
            title: timetables.title,
            ownerId: timetables.ownerId,
            sourceFileUrl: timetables.sourceFileUrl,
            createdAt: timetables.createdAt,
          })
          .from(timetables)
          .where(eq(timetables.id, membership.timetableId))
          .limit(1);
      }
    }

    // 3. Fallback for accounts created after offline/guest import:
    // If the authenticated user has no timetable linked yet, claim the latest guest timetable!
    if (!userTimetable && userId !== 'guest_student') {
      const [latestGuestTimetable] = await db
        .select({
          id: timetables.id,
          code: timetables.code,
          title: timetables.title,
          ownerId: timetables.ownerId,
          sourceFileUrl: timetables.sourceFileUrl,
          createdAt: timetables.createdAt,
        })
        .from(timetables)
        .where(eq(timetables.ownerId, 'guest_student'))
        .orderBy(desc(timetables.createdAt))
        .limit(1);

      const isRecentGuest =
        latestGuestTimetable &&
        Date.now() - new Date(latestGuestTimetable.createdAt).getTime() < 15 * 60 * 1000;

      if (isRecentGuest) {
        // Officially assign ownership to this authenticated user
        await db
          .update(timetables)
          .set({ ownerId: userId })
          .where(eq(timetables.id, latestGuestTimetable.id));

        await db
          .insert(memberships)
          .values({
            userId,
            timetableId: latestGuestTimetable.id,
            group: 'ALL',
          })
          .catch(() => {});

        userTimetable = { ...latestGuestTimetable, ownerId: userId };
      }
    }

    if (!userTimetable) {
      return NextResponse.json({
        success: true,
        timetable: null,
        sessions: [],
      });
    }

    // Fetch sessions
    const sessionList = await db
      .select({
        id: sessions.id,
        day: sessions.day,
        group: sessions.group,
        start: sessions.start,
        end: sessions.end,
        module: sessions.module,
        type: sessions.type,
        teacher: sessions.teacher,
        room: sessions.room,
      })
      .from(sessions)
      .where(eq(sessions.timetableId, userTimetable.id));

    return NextResponse.json({
      success: true,
      timetable: userTimetable,
      sessions: sessionList,
    });
  } catch (error: any) {
    console.error('Error in GET /api/timetables:', error);
    return NextResponse.json(
      { error: error?.message || 'Erreur lors de la récupération des données.' },
      { status: 500 }
    );
  }
}
