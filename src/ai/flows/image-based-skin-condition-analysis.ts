'use server';
/**
 * @fileOverview Analyzes an image of a skin rash to provide a preliminary diagnosis and confidence score.
 *
 * - imageBasedSkinConditionAnalysis - A function that handles the image analysis process.
 * - ImageBasedSkinConditionAnalysisInput - The input type for the imageBasedSkinConditionAnalysis function.
 * - ImageBasedSkinConditionAnalysisOutput - The return type for the imageBasedSkinConditionAnalysis function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ImageBasedSkinConditionAnalysisInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a skin rash, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ImageBasedSkinConditionAnalysisInput = z.infer<typeof ImageBasedSkinConditionAnalysisInputSchema>;

const ImageBasedSkinConditionAnalysisOutputSchema = z.object({
  diagnosis: z.string().describe('A preliminary diagnosis of the skin condition.'),
  confidenceScore: z.number().describe('The confidence score (0-1) of the diagnosis.'),
  medicationSuggestion: z.string().describe('A basic, over-the-counter medication suggestion, including how many times a day and for how many days it should be taken.'),
  recommendation: z.string().describe('The recommendation to consult a doctor.'),
});
export type ImageBasedSkinConditionAnalysisOutput = z.infer<typeof ImageBasedSkinConditionAnalysisOutputSchema>;

export async function imageBasedSkinConditionAnalysis(
  input: ImageBasedSkinConditionAnalysisInput
): Promise<ImageBasedSkinConditionAnalysisOutput> {
  return imageBasedSkinConditionAnalysisFlow(input);
}

const prompt = ai.definePrompt({
  name: 'imageBasedSkinConditionAnalysisPrompt',
  input: {schema: ImageBasedSkinConditionAnalysisInputSchema},
  output: {schema: ImageBasedSkinConditionAnalysisOutputSchema},
  prompt: `You are a dermatologist specializing in diagnosing skin conditions from images.
Analyze the provided image of a skin rash.
Provide a preliminary diagnosis and a confidence score between 0 and 1.
Also provide a basic, over-the-counter medication suggestion for the condition. This suggestion should include the name of the medicine, how many times a day it should be taken, and for how many days.
Finally, provide a clear recommendation to consult a doctor for a proper diagnosis and prescription.

Image: {{media url=photoDataUri}}

Output the diagnosis, confidence score, medication suggestion, and recommendation in JSON format.`,
});

const imageBasedSkinConditionAnalysisFlow = ai.defineFlow(
  {
    name: 'imageBasedSkinConditionAnalysisFlow',
    inputSchema: ImageBasedSkinConditionAnalysisInputSchema,
    outputSchema: ImageBasedSkinConditionAnalysisOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
