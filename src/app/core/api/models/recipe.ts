/** Cooked dishes: a named set of ingredient lines that yields a number of portions. */

import { Nutrients } from './common';

export interface RecipeIngredient {
  id: number;
  foodItemId: number;
  foodItemName: string;
  quantityGrams: number;
  note: string | null;
  sortOrder: number;
  /** Absolute, for this line's grams - not per 100 g. */
  nutrients: Nutrients;
}

/**
 * The nutrient figures are derived from the ingredient lines rather than stored,
 * so a recipe cannot drift out of step with what it is made of.
 */
export interface Recipe {
  id: number;
  name: string;
  description: string | null;
  instructions: string | null;
  /** How many portions the finished dish yields. Never zero. */
  servings: number;
  prepMinutes: number | null;
  cookMinutes: number | null;
  /** Raw weight of everything that went in - the reference for logging the dish by weight. */
  totalWeightGrams: number;
  totalNutrients: Nutrients;
  nutrientsPerServing: Nutrients;
  /** When the dish was cooked. ISO 8601 in UTC - the date pipe converts it for display. */
  created: string;
  /**
   * True once a day in the diary was logged from this dish. Those entries hold their own
   * snapshot of the nutrients, so from that point the ingredient list is fixed and the log
   * offers no edit - RecipesApi refuses one too.
   */
  loggedInDiary: boolean;
  ingredients: RecipeIngredient[];
}

export interface SaveRecipeIngredientRequest {
  foodItemId: number;
  quantityGrams: number;
  note?: string | null;
  sortOrder: number;
}

/** The ingredient list is sent whole; it replaces whatever the recipe had. */
export interface SaveRecipeRequest {
  name: string;
  description?: string | null;
  instructions?: string | null;
  servings: number;
  prepMinutes?: number | null;
  cookMinutes?: number | null;
  ingredients: SaveRecipeIngredientRequest[];
}
