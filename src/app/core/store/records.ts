/**
 * What is actually kept on the device. Close to the shapes the pages use, but not the same: a
 * record holds only what was entered, and everything derived from it is worked out when it is read.
 */

import type { MealType, Nutrients, ServingSize, Sex } from '../api/models';

/**
 * Carried by every record, for the day two devices are brought together: the later change wins.
 *
 * A deleted record stays behind, marked, rather than going away. Without that the other device
 * would only see something it has and this one does not, and would hand it straight back.
 */
export interface Stamped {
  /** Milliseconds since 1970. Zero on the starter foods, so any edit of one outranks it. */
  modified: number;
  deleted?: boolean;
}

export interface FoodRecord extends Stamped {
  id: number;
  name: string;
  brand: string | null;
  barcode: string | null;
  category: string | null;
  nutrientsPer100g: Nutrients;
  servingSizes: ServingSize[];
}

export interface CategoryRecord extends Stamped {
  /** The name in lower case: 'Hús' and 'hús' are one category. */
  key: string;
  name: string;
}

export interface IngredientRecord {
  id: number;
  foodItemId: number;
  quantityGrams: number;
  note: string | null;
  sortOrder: number;
}

export interface RecipeRecord extends Stamped {
  id: number;
  name: string;
  description: string | null;
  instructions: string | null;
  servings: number;
  prepMinutes: number | null;
  cookMinutes: number | null;
  created: number;
  ingredients: IngredientRecord[];
}

export interface EntryRecord extends Stamped {
  id: number;
  date: string;
  mealType: MealType;
  foodItemId: number | null;
  recipeId: number | null;
  quantityGrams: number | null;
  servingSizeId: number | null;
  servingCount: number | null;
  servings: number | null;
  /** Both are copies taken when it was logged: editing the food later must not rewrite the day. */
  name: string;
  nutrients: Nutrients;
  isPlanned: boolean;
  created: number;
}

export interface DayRecord extends Stamped {
  date: string;
  bmrKcal: number | null;
  neatKcal: number;
  hitKcal: number;
  targetProteinG: number | null;
  targetCarbsG: number | null;
  targetFatG: number | null;
  weightKg: number | null;
  /** The weight the day is calculated with. Written once, so an old day keeps its own figures. */
  referenceWeightKg: number | null;
  excludedFromTotals: boolean;
}

export interface ProfileRecord extends Stamped {
  key: 'profile';
  displayName: string | null;
  sex: Sex;
  birthDate: string;
  heightCm: number;
  weightKg: number;
  bodyFatPercent: number | null;
  bmrOverride: number | null;
  targetProteinG: number | null;
  targetCarbsG: number | null;
  targetFatG: number | null;
}

/** Every collection, by the name it is stored under. */
export interface Collections {
  foods: FoodRecord;
  categories: CategoryRecord;
  recipes: RecipeRecord;
  entries: EntryRecord;
  days: DayRecord;
  profile: ProfileRecord;
}

export type CollectionName = keyof Collections;

/** The field each collection is keyed by. */
export const KEY_PATHS = {
  foods: 'id',
  categories: 'key',
  recipes: 'id',
  entries: 'id',
  days: 'date',
  profile: 'key',
} as const satisfies { [N in CollectionName]: keyof Collections[N] };

export const COLLECTION_NAMES = Object.keys(KEY_PATHS) as CollectionName[];

/** Records to be written together: all of them land, or none does. */
export type Changes = { [N in CollectionName]?: Collections[N][] };
