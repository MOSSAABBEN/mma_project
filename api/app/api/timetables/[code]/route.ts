import { NextRequest, NextResponse } from 'next/server';
import { db, timetables, sessions } from '@/db';
import { eq } from 'drizzle-orm';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;

    if (!code) {
      return NextResponse.json(
        { error: 'Le code de l\'emploi du temps est requis.' },
        { status: 400 }
      );
    }

    const cleanCode = code.trim().toUpperCase();

    // Query timetable by short code
    const [timetable] = await db
      .select({
        id: timetables.id,
        code: timetables.code,
        title: timetables.title,
        ownerId: timetables.ownerId,
        sourceFileUrl: timetables.sourceFileUrl,
        createdAt: timetables.createdAt,
      })
      .from(timetables)
      .where(eq(timetables.code, cleanCode))
      .limit(1);

    if (!timetable) {
      return NextResponse.json(
        { error: 'Emploi du temps introuvable. Veuillez vérifier le code.' },
        { status: 404 }
      );
    }

    // Query sessions belonging to this timetable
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
      .where(eq(sessions.timetableId, timetable.id));

    return NextResponse.json({
      success: true,
      timetable,
      sessions: sessionList,
    });
  } catch (error: any) {
    console.error('Error in GET /api/timetables/[code]:', error);
    return NextResponse.json(
      { error: error?.message || 'Erreur lors de la récupération du tableau.' },
      { status: 500 }
    );
  }
}
