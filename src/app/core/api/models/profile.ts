/** The body data behind the daily targets, and the targets themselves. */

export type Sex = 'Female' | 'Male';

/**
 * Targets for one day. Energy is additive: TDEE = BMR + NEAT + HIT, where BMR comes from the
 * profile and the two activity figures from that particular day. The thermic effect of food is
 * not modelled.
 */
export interface NutritionTargets {
  bmr: number;
  /** True when the BMR was given rather than calculated - by the day or the profile. */
  bmrIsGiven: boolean;
  /** True when the BMR was set for this day specifically, overriding the profile. */
  bmrIsForThisDay: boolean;
  neat: number;
  hit: number;
  tdee: number;
  /**
   * What the diary counts down from, and always the sum of the three macro targets below.
   * The difference from tdee is the deficit or the surplus.
   */
  targetCalories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  proteinPercent: number;
  carbsPercent: number;
  fatPercent: number;
  age: number;
  bmi: number;
  /** Bodyweight minus fat. Null when the body fat percentage is not known. */
  leanMassKg: number | null;
  /** Advice, not enforcement. */
  warning: string | null;
}

/** Only what does not change day to day. The activity on top of BMR belongs to a day. */
export interface UserProfile {
  id: number;
  displayName: string | null;
  sex: Sex;
  /** ISO date. Stored instead of the age, which would be wrong again next birthday. */
  birthDate: string;
  heightCm: number;
  weightKg: number;
  /** When set, BMR follows lean mass rather than total weight. */
  bodyFatPercent: number | null;
  /** A measured BMR. Null leaves it calculated. */
  bmrOverride: number | null;
  /**
   * The standing macro targets, and the only place a target is stated: the calorie target is
   * their sum. Null on any of them falls back to a split of that day's TDEE.
   */
  targetProteinG: number | null;
  targetCarbsG: number | null;
  targetFatG: number | null;
  targets: NutritionTargets;
}

export interface SaveProfileRequest {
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

/**
 * What one day is expected to burn, and what it is aiming for. Sent as totals, not as the
 * increments the UI collects: the page adds up what was typed, so a saved day means the same
 * thing however it was reached.
 */
export interface SaveDailyNeedsRequest {
  date: string;
  /** Null follows the profile's BMR for this day. */
  bmrKcal: number | null;
  neatKcal: number;
  hitKcal: number;
  /**
   * Macro targets for this day. Null on any of them follows the profile's standing figure.
   * The calorie target is their sum, so there is nothing to send for it.
   */
  targetProteinG: number | null;
  targetCarbsG: number | null;
  targetFatG: number | null;
  /** This morning's weight in kg. Null clears it, for a day that was not measured. */
  weightKg: number | null;
}
