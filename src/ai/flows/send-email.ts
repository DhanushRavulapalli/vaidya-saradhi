'use server';

/**
 * @fileOverview A Genkit flow for sending an email with a doctor summary.
 *
 * - sendDoctorSummaryEmail - A function that sends the summary.
 * - SendDoctorSummaryEmailInput - The input type for the sendDoctorSummaryEmail function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

export const SendDoctorSummaryEmailInputSchema = z.object({
  summary: z.string().describe("The AI-generated case summary."),
  notes: z.string().optional().describe("Additional notes from the user."),
});
export type SendDoctorSummaryEmailInput = z.infer<typeof SendDoctorSummaryEmailInputSchema>;

// This is a placeholder. In a real application, you would use a proper email sending service.
async function sendEmail(recipient: string, subject: string, body: string) {
    console.log("Simulating sending email:");
    console.log(`To: ${recipient}`);
    console.log(`Subject: ${subject}`);
    console.log("Body:");
    console.log(body);
    // In a real implementation, you'd integrate with a service like SendGrid, Nodemailer, etc.
    return { success: true };
}

const sendDoctorSummaryEmailFlow = ai.defineFlow(
  {
    name: 'sendDoctorSummaryEmailFlow',
    inputSchema: SendDoctorSummaryEmailInputSchema,
    outputSchema: z.object({ success: z.boolean() }),
  },
  async (input) => {
    const recipient = 'kapauladda69@gmail.com';
    const subject = 'New Patient Case Summary for Review';
    const body = `
A new case summary has been submitted for your review.

AI-Generated Summary:
---------------------
${input.summary}

Additional Notes:
-----------------
${input.notes || 'No additional notes provided.'}

Please review the case and connect with the patient for a consultation.
    `;

    const result = await sendEmail(recipient, subject, body);
    return result;
  }
);

export async function sendDoctorSummaryEmail(input: SendDoctorSummaryEmailInput): Promise<{ success: boolean }> {
    return sendDoctorSummaryEmailFlow(input);
}
