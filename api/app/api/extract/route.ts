import { NextRequest, NextResponse } from 'next/server';
import { extractTimetableFromBuffer } from '@/lib/gemini';
import { ZodError } from 'zod';

// Maximum upload size: 6 MB
const MAX_FILE_SIZE = 6 * 1024 * 1024;

// Allowed MIME types
const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
];

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json(
        { error: 'Aucun fichier fourni (champ "file" requis).' },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: 'Le fichier dépasse la taille maximale autorisée (6 Mo).' },
        { status: 413 }
      );
    }

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return NextResponse.json(
        {
          error:
            'Format de fichier non supporté. Veuillez importer une image (JPEG, PNG, WebP) ou un document PDF.',
        },
        { status: 415 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const result = await extractTimetableFromBuffer(buffer, file.type);

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    console.error('Extraction route error:', error);

    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          error: "La structure du tableau extraite n'est pas valide.",
          details: error.errors,
        },
        { status: 422 }
      );
    }

    if (error?.status === 503 || error?.message?.includes('503') || error?.message?.includes('high demand')) {
      return NextResponse.json(
        {
          error:
            "Les serveurs d'IA sont temporairement très sollicités. Veuillez patienter 10 secondes et réessayer.",
        },
        { status: 503 }
      );
    }

    if (error?.status === 429 || error?.message?.includes('429')) {
      return NextResponse.json(
        {
          error:
            "Le service d'extraction est temporairement surchargé. Veuillez réessayer dans quelques instants.",
        },
        { status: 429 }
      );
    }

    return NextResponse.json(
      {
        error:
          error?.message ||
          "Une erreur est survenue lors de l'analyse de l'emploi du temps.",
      },
      { status: 500 }
    );
  }
}
