'use server';

/**
 * @fileOverview Suggests a list of ingredients based on the pastry type.
 *
 * - suggestIngredients - A function that suggests ingredients based on the pastry type.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import type { SuggestIngredientsInput, SuggestIngredientsOutput } from '@/lib/types';

const SuggestIngredientsInputSchema = z.object({
  pastryType: z.string().describe('The type of pastry being made.'),
});

const SuggestIngredientsOutputSchema = z.object({
  ingredients: z
    .array(z.string())
    .describe('A list of suggested ingredients for the pastry.'),
});

export async function suggestIngredients(
  input: SuggestIngredientsInput
): Promise<SuggestIngredientsOutput> {
  return suggestIngredientsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestIngredientsPrompt',
  input: {schema: SuggestIngredientsInputSchema},
  output: {schema: SuggestIngredientsOutputSchema},
  prompt: `You are a pastry chef. Given the pastry type, suggest a list of ingredients. Do not include quantities, only ingredient names.\n\nPastry Type: {{{pastryType}}}\n\nIngredients:`,
});

const suggestIngredientsFlow = ai.defineFlow(
  {
    name: 'suggestIngredientsFlow',
    inputSchema: SuggestIngredientsInputSchema,
    outputSchema: SuggestIngredientsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
