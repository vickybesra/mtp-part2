'use server';

/**
 * @fileOverview Provides AI-powered crop properties and growing recommendations.
 *
 * - getCropAdvice - A function that provides crop-specific advice.
 * - CropAdviceInput - The input type for the getCropAdvice function.
 * - CropAdviceOutput - The return type for the getCropAdvice function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CropAdviceInputSchema = z.object({
  cropType: z.string().describe('The name of the crop (e.g., Tomato, Corn).'),
});
export type CropAdviceInput = z.infer<typeof CropAdviceInputSchema>;

const CropAdviceOutputSchema = z.object({
  properties: z.object({
    rowSpacing: z.number().describe('Recommended row spacing in meters.'),
    plantSpacing: z.number().describe('Recommended plant spacing in meters.'),
    sunlight: z.string().describe('Sunlight requirements.'),
    water: z.string().describe('Watering requirements.'),
    soil: z.string().describe('Preferred soil type.'),
  }),
  recommendations: z.string().describe('Detailed growing recommendations and tips.'),
});
export type CropAdviceOutput = z.infer<typeof CropAdviceOutputSchema>;

export async function getCropAdvice(input: CropAdviceInput): Promise<CropAdviceOutput> {
  return cropAdviceFlow(input);
}

const cropAdvicePrompt = ai.definePrompt({
  name: 'cropAdvicePrompt',
  input: {schema: CropAdviceInputSchema},
  output: {schema: CropAdviceOutputSchema},
  prompt: `You are an expert agronomist specializing in crop optimization.
  
  Provide detailed properties and growing recommendations for the following crop:
  Crop: {{cropType}}

  Your response should include:
  1. Ideal row spacing and plant spacing in meters.
  2. Sunlight, water, and soil requirements.
  3. Actionable advice for growing a healthy and high-yield crop.

  Be concise but thorough in your recommendations.
  `,
});

const cropAdviceFlow = ai.defineFlow(
  {
    name: 'cropAdviceFlow',
    inputSchema: CropAdviceInputSchema,
    outputSchema: CropAdviceOutputSchema,
  },
  async input => {
    const {output} = await cropAdvicePrompt(input);
    if (!output) {
      throw new Error('Failed to generate crop advice text.');
    }
    return output;
  }
);
