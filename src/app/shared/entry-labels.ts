import { formatNumber } from '@angular/common';
import { DiaryEntry } from '../core/api/models';

/**
 * How much of something a diary line stands for, the way it was entered: "2 × közepes (360 g)"
 * when a serving was picked, "1,5 adag" for a share of a cooked dish, plain grams when typed.
 *
 * The serving's unit is left out on purpose: next to its own name it reads as noise
 * ("1 × M db"), and the food name already says what is being counted. Numbers go through the
 * locale by hand, since this is assembled as a string - otherwise "1,5 adag" would come out as
 * "1.5 adag" beside columns that use a comma.
 */
export function entryAmountLabel(entry: DiaryEntry, locale: string): string {
  const num = (value: number) => formatNumber(value, locale, '1.0-2');

  // A recipe logged by portion has no grams of its own - only the dish knows what it weighs.
  if (entry.servings) return `${num(entry.servings)} adag`;

  const grams = num(entry.quantityGrams ?? 0);

  return entry.servingName && entry.servingCount
    ? `${num(entry.servingCount)} × ${entry.servingName} (${grams} g)`
    : `${grams} g`;
}
