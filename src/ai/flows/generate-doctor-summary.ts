'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating a summary of a patient's symptoms and test results for doctors.
 *
 * - generateDoctorSummary - A function that generates a doctor summary.
 * - GenerateDoctorSummaryInput - The input type for the generateDoctorSummary function.
 * - GenerateDoctorSummaryOutput - The return type for the generateDoctorSummary function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateDoctorSummaryInputSchema = z.object({
  symptoms: z.string().describe('The symptoms reported by the patient.'),
  testResults: z.string().describe('The results of any diagnostic tests performed.'),
  patientHistory: z.string().optional().describe('The patient medical history.'),
});
export type GenerateDoctorSummaryInput = z.infer<typeof GenerateDoctorSummaryInputSchema>;

const GenerateDoctorSummaryOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the patient symptoms and test results.'),
});
export type GenerateDoctorSummaryOutput = z.infer<typeof GenerateDoctorSummaryOutputSchema>;

export async function generateDoctorSummary(input: GenerateDoctorSummaryInput): Promise<GenerateDoctorSummaryOutput> {
  return generateDoctorSummaryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateDoctorSummaryPrompt',
  input: {schema: GenerateDoctorSummaryInputSchema},
  output: {schema: GenerateDoctorSummaryOutputSchema},
  prompt: `You are an AI assistant that summarizes patient information for doctors.

  Create a concise summary of the patient's symptoms, test results, and medical history.
  Symptoms: {{{symptoms}}}
  Test Results: {{{testResults}}}
  Patient History: {{{patientHistory}}}
  
  Summary: `,
});

const generateDoctorSummaryFlow = ai.defineFlow(
  {
    name: 'generateDoctorSummaryFlow',
    inputSchema: GenerateDoctorSummaryInputSchema,
    outputSchema: GenerateDoctorSummaryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
