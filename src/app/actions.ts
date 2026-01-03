'use server';

import { generateRecipesFromIngredients, GenerateRecipesFromIngredientsOutput } from '@/ai/flows/generate-recipes-from-ingredients';

export async function generateRecipesAction(ingredients: string): Promise<{ success: true, data: GenerateRecipesFromIngredientsOutput } | { success: false, error: string }> {
  if (!ingredients || ingredients.trim().length < 3) {
    return { success: false, error: "Please enter at least one ingredient." };
  }
  try {
    const result = await generateRecipesFromIngredients({ ingredients });
    if (!result.recipes) {
      return { success: false, error: "Could not generate recipes from the ingredients provided. Try adding more!" };
    }
    return { success: true, data: result };
  } catch (e) {
    console.error("Error generating recipes:", e);
    return { success: false, error: "An AI error occurred while generating recipes. Please try again later." };
  }
}
