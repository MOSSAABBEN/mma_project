import { NextRequest, NextResponse } from 'next/server';
import { db, timetables, memberships } from '@/db';
import { eq, and } from 'drizzle-orm';
import { JoinTimetableSchema } from '@/lib/validation';
import { getAuthUserId } from '@/lib/auth';
import { ZodError } from 'zod';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const userId = await getAuthUserId(request);

    if (!userId) {
      return NextResponse.json(
        { error: 'Non autorisé. Veuillez vous connecter pour rejoindre ce tableau.' },
        { status: 401 }
      );
    }

    const { code } = await params;

    if (!code) {
      return NextResponse.json(
        { error: 'Le code de l\'emploi du temps est requis.' },
        { status: 400 }
      );
    }

    const cleanCode = code.trim().toUpperCase();

    // Verify timetable exists
    const [timetable] = await db
      .select({ id: timetables.id })
      .from(timetables)
      .where(eq(timetables.code, cleanCode))
      .limit(1);

    if (!timetable) {
      return NextResponse.json(
        { error: 'Emploi du temps introuvable. Veuillez vérifier le code.' },
        { status: 404 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const { group } = JoinTimetableSchema.parse(body);

    // Check existing membership
    const [existingMembership] = await db
      .select()
      .from(memberships)
      .where(
        and(
          eq(memberships.userId, userId),
          eq(memberships.timetableId, timetable.id)
        )
      )
      .limit(1);

    if (existingMembership) {
      const [updated] = await db
        .update(memberships)
        .set({ group })
        .where(eq(memberships.id, existingMembership.id))
        .returning();

      return NextResponse.json({
        success: true,
        message: 'Groupe mis à jour avec succès.',
        membership: updated,
      });
    }

    // Insert new membership
    const [newMembership] = await db
      .insert(memberships)
      .values({
        userId,
        timetableId: timetable.id,
        group,
      })
      .returning();

    return NextResponse.json(
      {
        success: true,
        message: 'Emploi du temps rejoint avec succès.',
        membership: newMembership,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Error in POST /api/timetables/[code]/join:', error);

    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: 'Données invalides.', details: error.errors },
        { status: 422 }
      );
    }

    return NextResponse.json(
      { error: error?.message || 'Erreur lors de l\'adhésion au tableau.' },
      { status: 500 }
    );
  }
}
