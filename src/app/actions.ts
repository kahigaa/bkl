'use server';

import { suggestIngredients as suggestIngredientsFlow } from '@/ai/flows/suggest-ingredients';
import type { SuggestIngredientsInput, SuggestIngredientsOutput } from '@/lib/types';

export async function suggestIngredients(
  input: SuggestIngredientsInput
): Promise<{ success: boolean; data?: SuggestIngredientsOutput; error?: string }> {
  try {
    const result = await suggestIngredientsFlow(input);
    return { success: true, data: result };
  } catch (error) {
    console.error('Error suggesting ingredients:', error);
    return { success: false, error: 'Failed to suggest ingredients. Please try again.' };
  }
}
