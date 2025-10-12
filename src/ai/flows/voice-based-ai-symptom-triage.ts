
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
      "A voice recording of the user describing their symptoms, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'.",
    ),
  language: z.string().describe('The language the user is speaking.'),
  transcribedText: z.string().optional().describe('The transcribed text of the audio recording. This can be used to aid the analysis.'),
});
export type VoiceBasedAISymptomTriageInput = z.infer<typeof VoiceBasedAISymptomTriageInputSchema>;

const VoiceBasedAISymptomTriageOutputSchema = z.object({
  conditionPrediction: z.string().describe('The predicted medical condition.'),
  confidenceScore: z.number().describe('The confidence score of the prediction (0-1).'),
  howToHandle: z.string().describe('Instructions on how to handle the current symptoms (e.g., rest, hydration).'),
  homeRemedy: z.string().describe('A simple, safe home remedy for the condition.'),
  medicationSuggestion: z.string().describe('A basic, over-the-counter medication suggestion, including dosage and duration.'),
  precautions: z.string().describe('Precautions to take to prevent the condition from worsening or recurring.'),
  shouldReferToDoctor: z.boolean().describe('Whether the user should be referred to a doctor.'),
});
export type VoiceBasedAISymptomTriageOutput = z.infer<typeof VoiceBasedAISymptomTriageOutputSchema>;


const askFollowUpQuestionsTool = ai.defineTool({
  name: 'askFollowUpQuestions',
  description: 'Ask follow-up questions to the user to gather more information about their symptoms. Only use this if the initial information is insufficient for a diagnosis.',
  inputSchema: z.object({
    question: z.string().describe('The follow-up question to ask the user.'),
  }),
  outputSchema: z.string().describe("The user's answer to the follow-up question."),
}, async (input) => {
  // This is a placeholder implementation.
  // In a real application, this would involve interacting with the user interface
  // to ask the question and get the user's response.
  console.log(`AI is asking: ${input.question}`);
  // We'll return a placeholder answer for now.
  return "I'm not sure, but I also have a headache."; 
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
  2. Identify a potential medical condition.
  3. Provide a confidence score for your prediction.
  4. Provide clear, simple instructions for 'howToHandle' (e.g., 'Drink plenty of fluids and get rest.').
  5. Provide a simple and safe 'homeRemedy' for the condition.
  6. Provide a basic, over-the-counter 'medicationSuggestion', including the name of the medicine, how many times a day it should be taken, and for how many days.
  7. Provide simple 'precautions' to take.
  8. Determine if the user 'shouldReferToDoctor' (always true).
  9. A clear statement that the user must consult a doctor for a proper diagnosis and prescription must be included in the 'precautions' field.

  Here is the voice recording of the user:
  {{media url=voiceDataUri}}

  Here is a transcription of the audio, which may be helpful:
  {{{transcribedText}}}

  The user is speaking in: {{language}}

  Important:
  - You MUST respond in the same language the user is speaking ({{language}}). All fields in the output JSON must be in that language.
  - If the information from the voice recording is not sufficient to make a confident diagnosis, use the askFollowUpQuestions tool to request more information. Ask one question at a time.
  - After getting the user's answer, re-evaluate if you have enough information. If not, you can ask another follow-up question.
  - Once you have sufficient information, provide the final output in the required JSON format.
  `,
});

const voiceBasedAISymptomTriageFlow = ai.defineFlow(
  {
    name: 'voiceBasedAISymptomTriageFlow',
    inputSchema: VoiceBasedAISymptomTriageInputSchema,
    outputSchema: VoiceBasedAISymptomTriageOutputSchema,
  },
  async (input) => {
    
    let response = await prompt(input);

    while (true) {
      const toolRequest = response.toolRequest;
      if (!toolRequest) {
        // No tool request, so we should have the final output.
        const output = response.output;
        if (!output) {
          throw new Error("Flow finished without generating a valid output.");
        }
        return output;
      }

      // A tool is being requested. Run it and send the result back.
      const toolResponse = await toolRequest.run();
      response = await toolRequest.next(toolResponse);
    }
  }
);
