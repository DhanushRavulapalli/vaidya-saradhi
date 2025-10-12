import {z} from 'genkit';

export const SendDoctorSummaryEmailInputSchema = z.object({
  summary: z.string().describe("The AI-generated case summary."),
  notes: z.string().optional().describe("Additional notes from the user."),
});

export type SendDoctorSummaryEmailInput = z.infer<typeof SendDoctorSummaryEmailInputSchema>;
