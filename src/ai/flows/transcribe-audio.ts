'use server';
/**
 * @fileOverview A flow for transcribing audio.
 *
 * - transcribeAudio - A function that converts audio to text.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { googleAI } from '@genkit-ai/google-genai';


const transcribeAudioFlow = ai.defineFlow(
    {
      name: 'transcribeAudioFlow',
      inputSchema: z.string(), // webm audio data uri
      outputSchema: z.string(),
    },
    async (audioDataUri) => {
      // The Gemini API can often handle webm/opus directly.
      // We pass it with the appropriate MIME type.
      // The previous ffmpeg implementation was causing build failures
      // because 'child_process' is not available in this environment.
      try {
          const mimeType = audioDataUri.match(/data:(audio\/.*?);/)?.[1] || 'audio/webm';
          const {text} = await ai.generate({
              model: googleAI.model('gemini-2.5-flash-preview'),
              config: {
                  responseModalities: ['TEXT']
              },
              prompt: [{media: {url: audioDataUri, contentType: mimeType}}]
          })
          return text;
      }
      catch (e) {
          console.error("Transcription failed. The audio format may not be directly supported by the API without server-side conversion.", e);
          // Return empty string on failure.
          return "";
      }
    }
  );

export async function transcribeAudio(audioDataUri: string): Promise<string> {
    return transcribeAudioFlow(audioDataUri);
}
