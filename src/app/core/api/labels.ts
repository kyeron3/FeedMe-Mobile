import { MealType, ServingUnit } from './models';

/** Hungarian display text for the API's enum values. The wire format stays English. */

export const MEAL_LABELS: Record<MealType, string> = {
  Breakfast: 'Reggeli',
  Lunch: 'Ebéd',
  Dinner: 'Vacsora',
  Snack: 'Nasi',
};

/** Order the meals are shown in, which is the order they happen in. */
export const MEAL_ORDER: readonly MealType[] = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

export const SERVING_UNIT_LABELS: Record<ServingUnit, string> = {
  Piece: 'db',
  Slice: 'szelet',
  Portion: 'adag',
  Package: 'csomag',
  Can: 'konzerv',
  Bottle: 'üveg',
  Cup: 'pohár',
  Tablespoon: 'evőkanál',
  Teaspoon: 'kávéskanál',
  Handful: 'marék',
};

/** Order the units are offered in: the everyday ones first, the rarely used ones last. */
export const SERVING_UNIT_ORDER: readonly ServingUnit[] = [
  'Piece',
  'Slice',
  'Portion',
  'Package',
  'Handful',
  'Cup',
  'Tablespoon',
  'Teaspoon',
  'Can',
  'Bottle',
];

/**
 * Picks the meal that matches the time of day, so the add bar starts on the right one
 * and usually needs no attention.
 */
export function mealForHour(hour: number): MealType {
  if (hour < 10) return 'Breakfast';
  if (hour < 15) return 'Lunch';
  if (hour < 21) return 'Dinner';
  return 'Snack';
}
