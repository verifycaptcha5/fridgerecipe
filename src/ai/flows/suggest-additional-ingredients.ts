'use server';

/**
 * @fileOverview A flow for suggesting additional ingredients to enhance a recipe.
 *
 * - suggestAdditionalIngredients - A function that suggests additional ingredients for a given list of ingredients.
 * - SuggestAdditionalIngredientsInput - The input type for the suggestAdditionalIngredients function.
 * - SuggestAdditionalIngredientsOutput - The return type for the suggestAdditionalIngredients function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestAdditionalIngredientsInputSchema = z.object({
  ingredients: z
    .array(z.string())
    .describe('A list of ingredients the user has available.'),
});
export type SuggestAdditionalIngredientsInput = z.infer<
  typeof SuggestAdditionalIngredientsInputSchema
>;

const SuggestAdditionalIngredientsOutputSchema = z.object({
  additionalIngredients: z
    .array(z.string())
    .describe(
      'A list of suggested additional ingredients that would pair well with the provided ingredients.'
    ),
});
export type SuggestAdditionalIngredientsOutput = z.infer<
  typeof SuggestAdditionalIngredientsOutputSchema
>;

export async function suggestAdditionalIngredients(
  input: SuggestAdditionalIngredientsInput
): Promise<SuggestAdditionalIngredientsOutput> {
  return suggestAdditionalIngredientsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestAdditionalIngredientsPrompt',
  input: {schema: SuggestAdditionalIngredientsInputSchema},
  output: {schema: SuggestAdditionalIngredientsOutputSchema},
  prompt: `You are a recipe suggestion expert. Given the following list of ingredients a user has on hand, suggest additional ingredients that would pair well with them to create a more complete recipe.

Ingredients: {{{ingredients}}}

Additional Ingredients:`,
});

const suggestAdditionalIngredientsFlow = ai.defineFlow(
  {
    name: 'suggestAdditionalIngredientsFlow',
    inputSchema: SuggestAdditionalIngredientsInputSchema,
    outputSchema: SuggestAdditionalIngredientsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
