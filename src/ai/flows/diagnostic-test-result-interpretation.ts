
// DiagnosticTestResultInterpretation Story: As a user, I want to be able to scan the results of a low-cost diagnostic test (e.g., urine strip), so the AI can interpret the results and update my health record.

'use server';

/**
 * @fileOverview Interprets diagnostic test results from an image.
 *
 * - interpretTestResults - A function that handles the interpretation of diagnostic test results.
 * - InterpretTestResultsInput - The input type for the interpretTestResults function.
 * - InterpretTestResultsOutput - The return type for the interpretTestResults function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const InterpretTestResultsInputSchema = z.object({
  testImage: z
    .string()
    .describe(
      "A photo of the diagnostic test results, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'." // Corrected typo here
    ),
});
export type InterpretTestResultsInput = z.infer<typeof InterpretTestResultsInputSchema>;

const InterpretTestResultsOutputSchema = z.object({
  interpretation: z
    .string()
    .describe('The interpretation of the test results, including specific values and their meaning.'),
  confidenceScore: z.number().describe('The confidence score of the interpretation (0-1).'),
  howToHandle: z.string().describe('Instructions on how to handle the current situation based on the results.'),
  homeRemedy: z.string().describe('A simple, safe home remedy based on the results.'),
  medicationSuggestion: z.string().describe('A basic medication or lifestyle suggestion based on the results, including dosage and duration if applicable.'),
  precautions: z.string().describe('Precautions or next steps, including the clear recommendation to see a doctor for a definitive interpretation and treatment plan.'),
});
export type InterpretTestResultsOutput = z.infer<typeof InterpretTestResultsOutputSchema>;

export async function interpretTestResults(input: InterpretTestResultsInput): Promise<InterpretTestResultsOutput> {
  return interpretTestResultsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'interpretTestResultsPrompt',
  input: {schema: InterpretTestResultsInputSchema},
  output: {schema: InterpretTestResultsOutputSchema},
  prompt: `You are an AI assistant specialized in interpreting diagnostic test results. Analyze the provided image.
Your task is to:
1. First, identify the type of diagnostic test from the image (e.g., urine strip, glucometer, BP monitor).
2. Then, provide an 'interpretation' of the test results, including specific values if visible in the image.
3. Provide a 'confidenceScore' for the interpretation (0-1).
4. Provide 'howToHandle' instructions based on the results.
5. Provide a simple and safe 'homeRemedy' based on the results.
6. Provide a basic 'medicationSuggestion' if applicable. This suggestion must include the name of the medicine, how many times a day it should be taken, and for how many days.
7. Provide 'precautions' and next steps. This field must include a clear statement that the user should consult a doctor for a definitive diagnosis and treatment plan.

Test Image: {{media url=testImage}}

Output in JSON format.`,
});

const interpretTestResultsFlow = ai.defineFlow(
  {
    name: 'interpretTestResultsFlow',
    inputSchema: InterpretTestResultsInputSchema,
    outputSchema: InterpretTestResultsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
