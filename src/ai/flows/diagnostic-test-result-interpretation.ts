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
  testType: z.string().describe('The type of diagnostic test performed (e.g., urine strip, glucometer).'),
  testImage: z
    .string()
    .describe(
      'A photo of the diagnostic test results, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' // Corrected typo here
    ),
});
export type InterpretTestResultsInput = z.infer<typeof InterpretTestResultsInputSchema>;

const InterpretTestResultsOutputSchema = z.object({
  interpretation: z
    .string()
    .describe('The interpretation of the test results, including specific values and their meaning.'),
  confidenceScore: z.number().describe('The confidence score of the interpretation (0-1).'),
  recommendations: z.string().describe('Recommendations based on the test results, including a basic medication suggestion with dosage and duration, and advice to see a doctor.'),
});
export type InterpretTestResultsOutput = z.infer<typeof InterpretTestResultsOutputSchema>;

export async function interpretTestResults(input: InterpretTestResultsInput): Promise<InterpretTestResultsOutput> {
  return interpretTestResultsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'interpretTestResultsPrompt',
  input: {schema: InterpretTestResultsInputSchema},
  output: {schema: InterpretTestResultsOutputSchema},
  prompt: `You are an AI assistant specialized in interpreting diagnostic test results. Analyze the provided image of a {{testType}}.
Provide an interpretation, a confidence score, and recommendations.
Your recommendations should include a basic medication suggestion if applicable. This suggestion must include the name of the medicine, how many times a day it should be taken, and for how many days. Also, include a clear statement that the user should consult a doctor for a definitive diagnosis and treatment plan.

Test Image: {{media url=testImage}}

Ensure the interpretation includes specific values if visible in the image.

Output in JSON format. Confidence score should be between 0 and 1.`,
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
