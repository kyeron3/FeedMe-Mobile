import { Nutrients, Recipe } from '../core/api/models';

/**
 * One ingredient of a dish, with its amount already resolved to grams and its nutrients worked
 * out for that amount. The same shape serves the dish being built on the Főzés lap and one read
 * back from the log, so both are shown by the same table.
 */
export interface IngredientLine {
  /** Identity for the table. A line being built has no saved id, so this is not one. */
  key: number;
  foodItemId: number;
  name: string;
  /** How the amount was entered: "3 × közepes (540 g)" or "250 g". Grams is what is saved. */
  amountLabel: string;
  grams: number;
  nutrients: Nutrients;
}

/**
 * The lines of a saved dish. Only grams were stored, so a line entered as "3 × M" reads back as
 * the 174 g it came to - the serving was a way of typing the amount, not part of the recipe.
 */
export function linesOf(recipe: Recipe): IngredientLine[] {
  return recipe.ingredients.map((ingredient) => ({
    key: ingredient.id,
    foodItemId: ingredient.foodItemId,
    name: ingredient.foodItemName,
    amountLabel: `${Math.round(ingredient.quantityGrams * 10) / 10} g`,
    grams: ingredient.quantityGrams,
    // Absolute figures for this line, already worked out - no arithmetic needed here.
    nutrients: ingredient.nutrients,
  }));
}
