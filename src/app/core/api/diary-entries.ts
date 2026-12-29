import { LocalStore } from '../store/local-store';
import { EntryRecord } from '../store/records';
import { roundNutrients } from '../domain/rounding';
import { MEAL_ORDER } from './labels';
import { DiaryEntry } from './models';

/** The entries of a stretch of days, both ends included, in the order they are shown in. */
export function entriesBetween(store: LocalStore, from: string, to: string): EntryRecord[] {
  return store
    .all('entries')
    .filter((entry) => entry.date >= from && entry.date <= to)
    .sort(
      (a, b) =>
        a.date.localeCompare(b.date) ||
        MEAL_ORDER.indexOf(a.mealType) - MEAL_ORDER.indexOf(b.mealType) ||
        a.created - b.created ||
        a.id - b.id,
    );
}

/** An entry as the pages see it. What it was logged from counts only while that still exists. */
export function toEntry(store: LocalStore, record: EntryRecord): DiaryEntry {
  const food = store.live('foods', record.foodItemId);
  const serving = food?.servingSizes.find((size) => size.id === record.servingSizeId);

  return {
    id: record.id,
    date: record.date,
    mealType: record.mealType,
    foodItemId: food?.id ?? null,
    recipeId: store.live('recipes', record.recipeId)?.id ?? null,
    quantityGrams: record.quantityGrams,
    servings: record.servings,
    name: record.name,
    nutrients: roundNutrients(record.nutrients),
    servingSizeId: serving?.id ?? null,
    servingCount: record.servingCount,
    servingName: serving?.name ?? null,
    servingUnit: serving?.unit ?? null,
    isPlanned: record.isPlanned,
  };
}
