'use server';

/**
 * @fileOverview Provides AI-powered recommendations on grid optimization for optimal planting arrangement.
 *
 * - analyzePlantDensity - A function that analyzes plant density and provides recommendations.
 * - PlantDensityAnalysisInput - The input type for the analyzePlantDensity function.
 * - PlantDensityAnalysisOutput - The return type for the analyzePlantDensity function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PlantDensityAnalysisInputSchema = z.object({
  farmlandData: z
    .string()
    .describe('Farmland data including boundaries as a GeoJSON string.'),
  cropType: z.string().describe('The type of crop to be planted.'),
  spacingCriteria: z
    .string()
    .describe(
      'User-defined criteria for crop spacing, such as desired density and buffer zones.'
    ),
});
export type PlantDensityAnalysisInput = z.infer<typeof PlantDensityAnalysisInputSchema>;

const PlantDensityAnalysisOutputSchema = z.object({
  recommendations: z
    .string()
    .describe(
      'AI-powered recommendations on grid optimization based on farmland data and user-defined criteria.'
    ),
  optimizedGridData: z
    .string()
    .describe('Optimized grid data in GeoJSON format.'),
  plantCount: z.number().describe('Estimated plant count for the optimized grid.'),
});
export type PlantDensityAnalysisOutput = z.infer<typeof PlantDensityAnalysisOutputSchema>;

export async function analyzePlantDensity(
  input: PlantDensityAnalysisInput
): Promise<PlantDensityAnalysisOutput> {
  return plantDensityAnalysisFlow(input);
}

const plantDensityAnalysisPrompt = ai.definePrompt({
  name: 'plantDensityAnalysisPrompt',
  input: {schema: PlantDensityAnalysisInputSchema},
  output: {schema: PlantDensityAnalysisOutputSchema},
  prompt: `You are an expert in agricultural optimization, specializing in maximizing crop yield through grid-based planting arrangements.

  Analyze the provided farmland data, crop type, and spacing criteria to provide recommendations for grid optimization.

  Farmland Data (GeoJSON):
  {{farmlandData}}

  Crop Type:
  {{cropType}}

  Spacing Criteria:
  {{spacingCriteria}}

  Provide clear and actionable recommendations for optimizing the grid layout, including considerations for plant density, buffer zones, and multiple grid orientations.
  Also generate the optimized grid data in GeoJSON format.
  Estimate the number of plants that can be placed in the optimized grid.
  Be concise in the output.
  `,
});

const plantDensityAnalysisFlow = ai.defineFlow(
  {
    name: 'plantDensityAnalysisFlow',
    inputSchema: PlantDensityAnalysisInputSchema,
    outputSchema: PlantDensityAnalysisOutputSchema,
  },
  async input => {
    const {output} = await plantDensityAnalysisPrompt(input);
    return output!;
  }
);
