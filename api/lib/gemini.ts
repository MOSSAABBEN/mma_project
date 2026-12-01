import { GoogleGenAI } from '@google/genai';
import { ExtractedTimetable, ExtractedTimetableSchema } from './validation';

const apiKey = process.env.GEMINI_API_KEY;
const modelName = process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite';

if (!apiKey) {
  console.warn('GEMINI_API_KEY is not set in environment variables');
}

export const ai = new GoogleGenAI({ apiKey: apiKey || '' });

const EXTRACTION_SYSTEM_INSTRUCTION = `
You are an expert university timetable extractor specialized in Algerian universities (NTIC, ESI, USTHB, Boumerdes, etc.).
Your job is to read an image or PDF of a university timetable and extract every single class session into structured JSON.

Rules:
1. Day must be one of: "sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday". (In Algeria, the academic week begins on Sunday "Dimanche").
2. Type must be one of: "cours" (lecture/cours magistral), "td" (travaux dirigés), "tp" (travaux pratiques).
3. If a session is for the entire class/promotion, set "group": "ALL". If it specifies a group (e.g. G1, G2, G3, G4, Groupe 1, Groupe 2, Section A, Section B, etc.), extract and standardize the exact group identifier (e.g. "G1", "G2", "G3", "G4", etc.). Extract ALL distinct groups present in the schedule — never limit to 2 groups.
4. "start" and "end" MUST be in 24-hour "HH:MM" format (e.g. "08:00", "09:30", "11:00", "12:30", "14:00", "15:30").
5. "module": Clean full module name (e.g. "Génie Logiciel Avancé", "Sécurité des Systèmes"). Do not translate.
6. "teacher": Instructor or teacher name if present, or null.
7. "room": Classroom, Lab, or Amphitheater name (e.g. "Amphi A", "Lab 02", "Salle 104"), or null.
8. "confidence": "high" if clearly readable, "low" if handwriting or blurry or uncertain.

Return a JSON object matching this schema exactly:
{
  "title": string,
  "sessions": [
    {
      "day": "sunday" | "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday",
      "group": string,
      "start": string,
      "end": string,
      "module": string,
      "type": "cours" | "td" | "tp",
      "teacher": string | null,
      "room": string | null,
      "confidence": "high" | "low"
    }
  ]
}
`;

const CANDIDATE_MODELS = [
  process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-flash-lite-latest',
  'gemini-3.1-flash-lite',
];

export async function extractTimetableFromBuffer(
  buffer: Buffer,
  mimeType: string
): Promise<ExtractedTimetable> {
  const base64Data = buffer.toString('base64');
  let lastError: any = null;

  for (const model of CANDIDATE_MODELS) {
    try {
      console.log(`[Gemini] Attempting extraction with model: ${model}...`);
      const response = await ai.models.generateContent({
        model,
        contents: [
          {
            role: 'user',
            parts: [
              {
                inlineData: {
                  mimeType,
                  data: base64Data,
                },
              },
              {
                text: 'Extract the full timetable from this document into strict JSON according to the instructions.',
              },
            ],
          },
        ],
        config: {
          systemInstruction: EXTRACTION_SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          temperature: 0,
        },
      });

      const rawText = response.text || '{}';
      let parsedJson: unknown;

      try {
        parsedJson = JSON.parse(rawText);
      } catch {
        throw new Error('Gemini returned an invalid JSON response');
      }

      // Strict validation with Zod
      const validated = ExtractedTimetableSchema.parse(parsedJson);
      return validated;
    } catch (err: any) {
      console.warn(`[Gemini] Model ${model} encountered error:`, err?.status || err?.message || err);
      lastError = err;
      // If 503 high demand or 429 rate limit or generic API error, try fallback model
      if (
        err?.status === 503 ||
        err?.status === 429 ||
        err?.message?.includes('503') ||
        err?.message?.includes('429') ||
        err?.message?.includes('high demand')
      ) {
        continue;
      }
      // If validation error, fail early
      if (err?.name === 'ZodError') {
        throw err;
      }
    }
  }

  throw lastError || new Error("Échec de l'analyse avec les modèles IA disponibles.");
}
