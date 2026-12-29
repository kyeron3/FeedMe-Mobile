import { FoodItem, Nutrients, Recipe } from '../../core/api/models';
import { scaleNutrients, ZERO_NUTRIENTS } from '../../shared/nutrition';

/** The category a saved dish is shown under. Not a stored value - recipes have no category. */
export const PREPARED_CATEGORY = 'Készétel';

/**
 * Value of the "prepared dishes" entry in the category filter. Deliberately not the label:
 * a real food category could be named "Készétel" too, and the two must not collide.
 */
export const PREPARED_FILTER = '@recipes';

/**
 * One line of the catalogue, whichever of the two things it came from. Both are shown per 100 g,
 * because that is the only basis on which a raw ingredient and a cooked dish compare.
 */
export interface CatalogueRow {
  kind: 'food' | 'recipe';
  /** Unique across both kinds, so the table can track rows without collisions. */
  key: string;
  name: string;
  brand: string;
  category: string;
  per100g: Nutrients;
  /** "közepes (180 g)" for a food, "4 adag × 300 g" for a dish. Empty when there is none. */
  servingsLabel: string;
  /** Set for a food row - the editor and the delete confirmation need the whole item. */
  food: FoodItem | null;
}

export function foodRow(food: FoodItem): CatalogueRow {
  return {
    kind: 'food',
    key: `f${food.id}`,
    name: food.name,
    brand: food.brand ?? '',
    category: food.category ?? '',
    per100g: food.nutrientsPer100g,
    // The unit is left out on purpose: next to the serving's own name it reads as noise
    // ("M db"), and the grams are what actually matter here.
    servingsLabel: food.servingSizes.map((s) => `${s.name} (${s.grams} g)`).join(' · '),
    food,
  };
}

/**
 * A dish alongside the raw ingredients. Its nutrients are stored per portion and in total, so
 * the per-100 g figure is derived from the raw weight that went into it - the same basis the
 * diary uses when a plate is weighed rather than counted in portions.
 */
export function recipeRow(recipe: Recipe): CatalogueRow {
  const weight = recipe.totalWeightGrams;
  const portions = recipe.servings > 0 ? recipe.servings : 1;

  return {
    kind: 'recipe',
    key: `r${recipe.id}`,
    name: recipe.name,
    brand: '',
    category: PREPARED_CATEGORY,
    per100g: weight > 0 ? scaleNutrients(recipe.totalNutrients, 100 / weight) : ZERO_NUTRIENTS,
    // The portion is this dish's one serving size - that is what it was divided into.
    servingsLabel:
      weight > 0
        ? `${recipe.servings} adag × ${Math.round(weight / portions)} g`
        : `${recipe.servings} adag`,
    food: null,
  };
}
