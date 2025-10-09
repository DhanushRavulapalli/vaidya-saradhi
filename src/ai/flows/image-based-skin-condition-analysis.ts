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
  prompt: `You are a dermatologist specializing in diagnosing skin conditions based on images.

You will analyze the provided image of a skin rash and provide a preliminary diagnosis and a confidence score (0-1).

Analyze the following image:
{{media url=photoDataUri}}

Respond with the diagnosis and the confidence score.

Diagnosis: {{diagnosis}}
Confidence Score: {{confidenceScore}}`,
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
