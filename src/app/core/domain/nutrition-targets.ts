import { NutritionTargets, SaveProfileRequest } from '../api/models';
import { DayRecord } from '../store/records';
import { round } from './rounding';

/** Below these a day is not refused, only remarked on. */
const LOW_CALORIES = { Female: 1200, Male: 1500 } as const;

const DEFAULT_PROTEIN_PER_KG = 1.6;
const DEFAULT_FAT_SHARE = 0.25;

/** The body data the formula needs - a saved profile, or one still being typed in. */
export type Body = Omit<SaveProfileRequest, 'displayName'>;

/**
 * What a day is expected to burn and what it should aim for. TDEE = BMR + NEAT + HIT; the thermic
 * effect of food is not modelled. The same formula as NutritionCalculator on the FeedMe server,
 * and nutrition-targets.spec.ts holds the two to the same answers.
 */
export function calculateTargets(
  body: Body,
  day: DayRecord | undefined,
  date: string,
): NutritionTargets {
  const age = ageOn(body.birthDate, date);

  // What the body weighed on this day. The profile's figure is only the fallback, for a day that
  // was never used and so never had a weight written onto it.
  const weightKg = positive(day?.referenceWeightKg) ?? body.weightKg;

  const dayBmr = positive(day?.bmrKcal);
  const bmr = dayBmr ?? bmrOf(body, age, weightKg);

  const neat = Math.max(0, day?.neatKcal ?? 0);
  const hit = Math.max(0, day?.hitKcal ?? 0);
  const tdee = bmr + neat + hit;

  // The macros are the target. The calorie figure is their sum rather than a number of its own,
  // so the two can never disagree.
  const { proteinG, carbsG, fatG } = macroTargets(body, day, tdee, weightKg);
  const target = proteinG * 4 + carbsG * 4 + fatG * 9;

  const low = LOW_CALORIES[body.sex];
  const leanKg = leanMass(body, weightKg);

  return {
    bmr: round(bmr),
    bmrIsGiven: dayBmr !== null || positive(body.bmrOverride) !== null,
    bmrIsForThisDay: dayBmr !== null,
    neat: round(neat),
    hit: round(hit),
    tdee: round(tdee),
    targetCalories: round(target),
    proteinG: round(proteinG),
    carbsG: round(carbsG),
    fatG: round(fatG),
    proteinPercent: percent(proteinG * 4, target),
    carbsPercent: percent(carbsG * 4, target),
    fatPercent: percent(fatG * 9, target),
    age,
    bmi: body.heightCm > 0 ? round(weightKg / (body.heightCm / 100) ** 2, 1) : 0,
    leanMassKg: leanKg === null ? null : round(leanKg, 1),
    // Said, not done: overriding a number the user typed would be the app deciding it knows better.
    warning:
      target > 0 && target < low
        ? `A napi cél ${Math.round(target)} kcal, ami ${low} kcal alatt van. Hosszabb távon ez kevés lehet.`
        : null,
  };
}

/** Whole years lived by `date`. Both are ISO dates, which compare correctly as text. */
export function ageOn(birthDate: string, date: string): number {
  const age = Number(date.slice(0, 4)) - Number(birthDate.slice(0, 4));
  return Math.max(0, birthdayIn(birthDate, Number(date.slice(0, 4))) > date ? age - 1 : age);
}

/** 29 February falls on the 28th in a year that has no 29th. */
function birthdayIn(birthDate: string, year: number): string {
  const monthDay = birthDate.slice(5);
  const isLeap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  return `${`${year}`.padStart(4, '0')}-${monthDay === '02-29' && !isLeap ? '02-28' : monthDay}`;
}

/** Katch-McArdle when the body fat is known, Mifflin-St Jeor otherwise. A measured BMR beats both. */
function bmrOf(body: Body, age: number, weightKg: number): number {
  const given = positive(body.bmrOverride);
  if (given !== null) return given;

  const leanKg = leanMass(body, weightKg);
  if (leanKg !== null) return 370 + 21.6 * leanKg;

  const mifflin =
    10 * weightKg + 6.25 * body.heightCm - 5 * age + (body.sex === 'Male' ? 5 : -161);
  return Math.max(0, mifflin);
}

function leanMass(body: Body, weightKg: number): number | null {
  const fat = positive(body.bodyFatPercent);
  return fat !== null && fat < 100 ? weightKg * (1 - fat / 100) : null;
}

/** Each macro on its own: the day's figure, else the profile's, else a split of the day's TDEE. */
function macroTargets(body: Body, day: DayRecord | undefined, tdee: number, weightKg: number) {
  const protein = weightKg * DEFAULT_PROTEIN_PER_KG;
  const fat = (tdee * DEFAULT_FAT_SHARE) / 9;
  const carbs = Math.max(0, tdee - protein * 4 - fat * 9) / 4;

  return {
    proteinG: day?.targetProteinG ?? body.targetProteinG ?? protein,
    carbsG: day?.targetCarbsG ?? body.targetCarbsG ?? carbs,
    fatG: day?.targetFatG ?? body.targetFatG ?? fat,
  };
}

function percent(part: number, whole: number): number {
  return whole <= 0 ? 0 : round((part / whole) * 100, 1);
}

function positive(value: number | null | undefined): number | null {
  return typeof value === 'number' && value > 0 ? value : null;
}
