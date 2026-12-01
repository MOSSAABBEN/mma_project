import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import { GoogleGenAI } from '@google/genai';

async function main() {
  const apiKey = process.env.GEMINI_API_KEY;
  console.log('Testing Gemini API key...');
  const ai = new GoogleGenAI({ apiKey });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: 'Respond with exactly: {"status":"ok","message":"Gemini connected"}',
      config: {
        responseMimeType: 'application/json',
      },
    });

    console.log('Gemini Response:');
    console.log(response.text);
  } catch (err: any) {
    console.error('Gemini test error:', err);
    // If gemini-2.5-flash fails, test with gemini-2.0-flash or gemini-1.5-flash
    try {
      console.log('Testing fallback model gemini-2.0-flash...');
      const fallback = await ai.models.generateContent({
        model: 'gemini-2.0-flash',
        contents: 'Say Hello',
      });
      console.log('Fallback Response:', fallback.text);
    } catch (e2: any) {
      console.error('Fallback error:', e2);
    }
  }
}

main();
