/** The food catalogue: what can be logged, and the ways of measuring it without a scale. */

import { Nutrients } from './common';

export type ServingUnit =
  | 'Piece'
  | 'Slice'
  | 'Portion'
  | 'Package'
  | 'Can'
  | 'Bottle'
  | 'Cup'
  | 'Tablespoon'
  | 'Teaspoon'
  | 'Handful';

export interface ServingSize {
  id: number;
  name: string;
  unit: ServingUnit;
  /** What one of these weighs. All arithmetic goes through grams. */
  grams: number;
  isDefault: boolean;
  sortOrder: number;
}

export interface FoodItem {
  id: number;
  name: string;
  brand: string | null;
  barcode: string | null;
  category: string | null;
  nutrientsPer100g: Nutrients;
  /** May be empty - grams is always available regardless. */
  servingSizes: ServingSize[];
}

/**
 * One serving line as the food editor sends it back. A null id is a row the user has just
 * added; an existing row keeps its id so the diary entries pointing at it survive the edit.
 */
export interface SaveServingSizeRequest {
  id: number | null;
  name: string;
  unit: ServingUnit;
  grams: number;
  isDefault: boolean;
}

/**
 * Carries the serving list whole: whatever is missing from it is deleted.
 * The order of the array is the order the servings are stored in.
 */
export interface SaveFoodItemRequest {
  name: string;
  brand: string | null;
  barcode: string | null;
  category: string | null;
  nutrientsPer100g: Nutrients;
  servingSizes: SaveServingSizeRequest[];
}

/**
 * A category foods can be filed under. Categories are rows of their own, so one can exist with
 * nothing in it yet - which is what `foodCount` reports, and what makes deleting one a decision
 * the user can be shown the cost of beforehand.
 */
export interface FoodCategory {
  name: string;
  foodCount: number;
}
