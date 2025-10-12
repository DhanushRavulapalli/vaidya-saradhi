import { config } from 'dotenv';
config();

import '@/ai/flows/image-based-skin-condition-analysis.ts';
import '@/ai/flows/voice-based-ai-symptom-triage.ts';
import '@/ai/flows/diagnostic-test-result-interpretation.ts';
import '@/ai/flows/generate-doctor-summary.ts';
import '@/ai/flows/text-to-speech.ts';
import '@/ai/flows/send-email.ts';
import '@/ai/flows/transcribe-audio.ts';
