import { config } from 'dotenv';
config();

import '@/ai/flows/image-based-skin-condition-analysis.ts';
import '@/ai/flows/voice-based-ai-symptom-triage.ts';
import '@/ai/flows/diagnostic-test-result-interpretation.ts';
import '@/ai/flows/generate-doctor-summary.ts';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';
import wav from 'wav';

ai.defineFlow(
  {
    name: 'transcribeAudio',
    inputSchema: z.string(), // base64 pcm audio
    outputSchema: z.string(),
  },
  async (audioBase64) => {
    const {text} = await ai.generate({
        model: googleAI.model('gemini-2.5-flash-preview'),
        config: {
            responseModalities: ['TEXT']
        },
        prompt: [{media: {url: audioBase64, contentType: 'audio/wav'}}]
    })
    return text;
  }
);
