import { Nutrients } from '../api/models';
import { forGrams, scaleNutrients, sumNutrients, ZERO_NUTRIENTS } from '../../shared/nutrition';
import { FoodRecord, IngredientRecord, RecipeRecord } from '../store/records';

/** Finds a food by id, deleted ones included: a dish keeps its figures when a food is removed. */
export type FoodLookup = (id: number) => FoodRecord | undefined;

export function ingredientNutrients(line: IngredientRecord, foods: FoodLookup): Nutrients {
  const food = foods(line.foodItemId);
  return food ? forGrams(food.nutrientsPer100g, line.quantityGrams) : ZERO_NUTRIENTS;
}

export function recipeTotal(recipe: RecipeRecord, foods: FoodLookup): Nutrients {
  return sumNutrients(recipe.ingredients.map((line) => ingredientNutrients(line, foods)));
}

export function recipePerServing(recipe: RecipeRecord, foods: FoodLookup): Nutrients {
  return scaleNutrients(recipeTotal(recipe, foods), 1 / portionsOf(recipe));
}

/** Raw weight of everything that went in. */
export function recipeWeight(recipe: RecipeRecord): number {
  return recipe.ingredients.reduce((total, line) => total + line.quantityGrams, 0);
}

export function portionsOf(recipe: RecipeRecord): number {
  return recipe.servings > 0 ? recipe.servings : 1;
}
