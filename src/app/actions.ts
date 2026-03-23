'use server';

import { getCropAdvice, CropAdviceInput, CropAdviceOutput } from '@/ai/flows/crop-advice';

export async function runCropAdvice(
  input: CropAdviceInput
): Promise<CropAdviceOutput | null> {
  try {
    const result = await getCropAdvice(input);
    return result;
  } catch (error) {
    console.error('Error in runCropAdvice:', error);
    throw new Error('Failed to fetch crop advice.');
  }
}
