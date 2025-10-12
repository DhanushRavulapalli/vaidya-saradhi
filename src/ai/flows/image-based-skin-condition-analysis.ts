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
  howToHandle: z.string().describe('Instructions on how to handle the current symptoms (e.g., keep the area clean).'),
  homeRemedy: z.string().describe('A simple, safe home remedy for the condition.'),
  medicationSuggestion: z.string().describe('A basic, over-the-counter medication suggestion, including dosage and duration.'),
  precautions: z.string().describe('Precautions to take to prevent the condition from worsening or recurring, including the recommendation to see a doctor.'),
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
Your task is to:
1. Provide a preliminary 'diagnosis' of the skin condition.
2. Provide a 'confidenceScore' between 0 and 1.
3. Provide clear, simple instructions for 'howToHandle' (e.g., 'Keep the area clean and dry. Avoid scratching.').
4. Provide a simple and safe 'homeRemedy' for the condition.
5. Provide a basic, over-the-counter 'medicationSuggestion', including the name of the medicine, how many times a day it should be taken, and for how many days.
6. Provide simple 'precautions' to take. This must include the clear recommendation to consult a doctor for a proper diagnosis and prescription.

Image: {{media url=photoDataUri}}

Output the results in JSON format.`,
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
