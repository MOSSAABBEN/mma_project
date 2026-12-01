import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import { GoogleGenAI } from '@google/genai';

async function testExtraction() {
  const apiKey = process.env.GEMINI_API_KEY;
  const modelName = 'gemini-3.1-flash-lite';
  const ai = new GoogleGenAI({ apiKey });

  const imagePath = path.resolve('..', 'context', 'design', 'sample-timetable-ntic-ing4-gl.jpg');
  console.log('Reading timetable sample image from:', imagePath);
  const imageBuffer = fs.readFileSync(imagePath);
  const base64Image = imageBuffer.toString('base64');

  const systemInstruction = `
You are an expert university timetable extractor specialized in Algerian universities (NTIC, ESI, USTHB, Boumerdes, etc.).
Your job is to read an image or PDF of a university timetable and extract every single class session into structured JSON.

Rules:
1. Day must be one of: "sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday". (In Algeria, the academic week begins on Sunday "Dimanche").
2. Type must be one of: "cours" (lecture/cours magistral), "td" (travaux dirigés), "tp" (travaux pratiques).
3. If a session is for the entire class/promotion, set "group": "ALL". If it specifies a group (e.g. G1, G2, Groupe 1, Groupe 2), set "group": "G1", "G2", etc.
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

  console.log('Calling Gemini Flash with timetable image...');
  const response = await ai.models.generateContent({
    model: modelName,
    contents: [
      {
        role: 'user',
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image,
            },
          },
          {
            text: 'Extract the full timetable from this image into strict JSON according to the instructions.',
          },
        ],
      },
    ],
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      temperature: 0,
    },
  });

  console.log('Extraction Result:');
  const parsed = JSON.parse(response.text || '{}');
  console.log('Title:', parsed.title);
  console.log('Total sessions extracted:', parsed.sessions?.length);
  console.log(JSON.stringify(parsed.sessions?.slice(0, 3), null, 2));
}

testExtraction().catch(console.error);
