'use server';

/**
 * @fileOverview Generates an image of a specific crop using AI.
 *
 * - generateCropImage - A function that generates an image of a crop.
 * - CropImageInput - The input type for the function.
 * - CropImageOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CropImageInputSchema = z.object({
  cropType: z.string().describe('The name of the crop.'),
});
export type CropImageInput = z.infer<typeof CropImageInputSchema>;

const CropImageOutputSchema = z.object({
  imageUrl: z.string().describe('A generated image of the crop as a data URI.'),
});
export type CropImageOutput = z.infer<typeof CropImageOutputSchema>;

export async function generateCropImage(input: CropImageInput): Promise<CropImageOutput> {
  return cropImageFlow(input);
}

const cropImageFlow = ai.defineFlow(
  {
    name: 'cropImageFlow',
    inputSchema: CropImageInputSchema,
    outputSchema: CropImageOutputSchema,
  },
  async input => {
    const response = await ai.generate({
      model: 'googleai/imagen-4.0-fast-generate-001',
      prompt: `A professional, detailed, high-quality photograph of a healthy ${input.cropType} plant growing in a fertile field under natural sunlight.`,
      config: {
        safetySettings: [
          {
            category: 'HARM_CATEGORY_HATE_SPEECH',
            threshold: 'BLOCK_NONE',
          },
          {
            category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
            threshold: 'BLOCK_NONE',
          },
          {
            category: 'HARM_CATEGORY_HARASSMENT',
            threshold: 'BLOCK_NONE',
          },
          {
            category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
            threshold: 'BLOCK_NONE',
          },
        ],
      },
    });

    if (!response.media?.url) {
      throw new Error('Image generation failed: No media URL returned.');
    }

    return {
      imageUrl: response.media.url,
    };
  }
);
