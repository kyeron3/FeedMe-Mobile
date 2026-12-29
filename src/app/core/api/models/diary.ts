/** The food diary: what was eaten on a day, and what the day was supposed to add up to. */

import { Nutrients } from './common';
import { ServingUnit } from './food';
// Lives with the profile it is derived from; the diary only reports it back.
import { NutritionTargets } from './profile';

export type MealType = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';

export interface DiaryEntry {
  id: number;
  date: string;
  mealType: MealType;
  foodItemId: number | null;
  recipeId: number | null;
  /** Always set for a food entry, whichever way the amount was entered. */
  quantityGrams: number | null;
  servings: number | null;
  name: string;
  nutrients: Nutrients;
  /** Null when grams were typed by hand. */
  servingSizeId: number | null;
  servingCount: number | null;
  servingName: string | null;
  servingUnit: ServingUnit | null;
  /**
   * On the day as a plan, not yet eaten. Shown with the rest, but left out of every total until
   * it is ticked off.
   */
  isPlanned: boolean;
}

export interface MealGroup {
  mealType: MealType;
  /** Eaten entries only - planned ones are listed but not added in. */
  totals: Nutrients;
  entries: DiaryEntry[];
}

/** A weight measurement and the morning it was taken on. */
export interface DailyWeight {
  date: string;
  kg: number;
}

export interface DailySummary {
  date: string;
  /** Null until the profile has been filled in. */
  targets: NutritionTargets | null;
  /**
   * What was recorded for the day, carried outside targets so it can be edited before there is
   * a profile to derive any targets from. Null on any of these means the day follows the profile.
   */
  bmrKcal: number | null;
  neatKcal: number;
  hitKcal: number;
  targetProteinG: number | null;
  targetCarbsG: number | null;
  targetFatG: number | null;
  /** This morning's weight in kg. Null on a day that was not measured. */
  weightKg: number | null;
  /**
   * The last measurement before this day, with the morning it was taken on. Not fixed to
   * yesterday: a missed morning would otherwise leave today with nothing to compare against.
   */
  previousWeight: DailyWeight | null;
  /** Eaten entries only. */
  consumed: Nutrients;
  /** The targets minus what was eaten - plans do not count against them. */
  remaining: Nutrients;
  /** What is still planned on the day and not yet ticked off, summed on its own. */
  planned: Nutrients;
  meals: MealGroup[];
}

/**
 * One day as the calendar sees it: what it was expected to burn against what was eaten on it.
 * Every day of the asked-for range comes back, including the ones with nothing on them.
 */
export interface DailyBalance {
  date: string;
  /** What the day was expected to burn. Null until the profile has been filled in. */
  tdee: number | null;
  /** The macro targets added up - the number the day view counts down from. */
  targetCalories: number | null;
  consumedCalories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  /** Eaten rows only. Zero means nothing was logged as eaten that day, not that nothing was eaten. */
  entryCount: number;
  /** True when the day states needs of its own rather than following the profile alone. */
  hasNeeds: boolean;
  /**
   * The day has been marked as not counting towards the week and month totals. What was logged
   * on it is untouched - this only keeps a day that would misreport the average out of it.
   */
  excludedFromTotals: boolean;
}

/**
 * Carries no nutrient values on purpose: DiaryApi resolves the amount and calculates the
 * snapshot itself, so a page cannot get the numbers wrong.
 *
 * Exactly one of foodItemId and recipeId is set, and the amount is expressed one way only:
 * a food in grams or as servingSizeId + servingCount, a recipe in servings or in grams.
 */
export interface CreateDiaryEntryRequest {
  date: string;
  mealType: MealType;
  foodItemId?: number;
  recipeId?: number;
  quantityGrams?: number;
  servingSizeId?: number;
  servingCount?: number;
  /** Portions of a recipe. */
  servings?: number;
  /** Logged as a plan: on the day, but not counted until ticked off. Left out means eaten. */
  isPlanned?: boolean;
}
