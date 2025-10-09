'use server';

/**
 * @fileOverview An AI agent that triages symptoms described via voice in local languages.
 *
 * - voiceBasedAISymptomTriage - A function that handles the symptom triage process.
 * - VoiceBasedAISymptomTriageInput - The input type for the voiceBasedAISymptomTriage function.
 * - VoiceBasedAISymptomTriageOutput - The return type for the voiceBasedAISymptomTriage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VoiceBasedAISymptomTriageInputSchema = z.object({
  voiceDataUri: z
    .string()
    .describe(
      'A voice recording of the user describing their symptoms, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' 
    ),
  language: z.string().describe('The language the user is speaking.'),
});
export type VoiceBasedAISymptomTriageInput = z.infer<typeof VoiceBasedAISymptomTriageInputSchema>;

const VoiceBasedAISymptomTriageOutputSchema = z.object({
  conditionPrediction: z.string().describe('The predicted medical condition.'),
  confidenceScore: z.number().describe('The confidence score of the prediction (0-1).'),
  recommendedAction: z.string().describe('The recommended action for the user.'),
  shouldReferToDoctor: z.boolean().describe('Whether the user should be referred to a doctor.'),
});
export type VoiceBasedAISymptomTriageOutput = z.infer<typeof VoiceBasedAISymptomTriageOutputSchema>;


const askFollowUpQuestionsTool = ai.defineTool({
  name: 'askFollowUpQuestions',
  description: 'Ask follow-up questions to the user to gather more information about their symptoms.',
  inputSchema: z.object({
    question: z.string().describe('The follow-up question to ask the user.'),
  }),
  outputSchema: z.string().describe('The user\'s answer to the follow-up question.'),
}, async (input) => {
  // This is a placeholder implementation.
  // In a real application, this would involve interacting with the user interface
  // to ask the question and get the user's response.
  console.log(`Follow-up question: ${input.question}`);
  return ""; // Assume no answer for now
});

export async function voiceBasedAISymptomTriage(input: VoiceBasedAISymptomTriageInput): Promise<VoiceBasedAISymptomTriageOutput> {
  return voiceBasedAISymptomTriageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'voiceBasedAISymptomTriagePrompt',
  input: {schema: VoiceBasedAISymptomTriageInputSchema},
  output: {schema: VoiceBasedAISymptomTriageOutputSchema},
  tools: [askFollowUpQuestionsTool],
  prompt: `You are an AI-powered symptom triage assistant designed to help users in rural areas with limited literacy access preliminary medical advice.
  You will receive a voice recording of the user describing their symptoms in their local language.
  Your task is to:
  1. Understand the user's symptoms from the voice recording.
  2. Identify potential medical conditions based on the described symptoms.
  3. Provide preliminary advice and a confidence score for your prediction.
  4. Determine if the user should be referred to a doctor based on the severity and uncertainty of the case.

  Here is the voice recording of the user:
  {{media url=voiceDataUri}}

  The user is speaking in: {{language}}

  Important:
  - If the information from the voice recording is not sufficient, use the askFollowUpQuestions tool to request more information.
  - Provide the output in a JSON format.
  `,
});

const voiceBasedAISymptomTriageFlow = ai.defineFlow(
  {
    name: 'voiceBasedAISymptomTriageFlow',
    inputSchema: VoiceBasedAISymptomTriageInputSchema,
    outputSchema: VoiceBasedAISymptomTriageOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
