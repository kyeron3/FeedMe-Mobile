import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { datesBetween } from '../../shared/dates';
import { portionsOf, recipeWeight } from '../domain/recipe-nutrition';
import { round } from '../domain/rounding';
import { LocalStore } from '../store/local-store';
import { EntryRecord, RecipeRecord } from '../store/records';
import { entriesBetween, toEntry } from './diary-entries';
import { ShoppingDay, ShoppingItem, ShoppingList } from './models';

/** How much of one food the picked days need, and what for. */
interface Need {
  grams: number;
  dishes: Set<string>;
  onItsOwn: boolean;
}

/** The planned meals read as a shopping list. Read-only: plans are made and ticked in the diary. */
@Service()
export class ShoppingApi {
  private readonly store = inject(LocalStore);

  /** A short stretch of days with what is on each - the cards the days are picked from. */
  getDays(from: string, to: string): Observable<ShoppingDay[]> {
    return this.store.run(() => {
      const entries = entriesBetween(this.store, from, to);

      return datesBetween(from, to).map((date) => ({
        date,
        entries: entries
          .filter((entry) => entry.date === date)
          .map((entry) => toEntry(this.store, entry)),
      }));
    });
  }

  /**
   * What the planned entries of these days add up to, dishes broken down into their ingredients.
   * Only planned entries count - what was ticked off as eaten has been bought already.
   */
  getList(dates: readonly string[]): Observable<ShoppingList> {
    return this.store.run(() => {
      const days = [...new Set(dates)].sort();
      const planned = this.store
        .all('entries')
        .filter((entry) => entry.isPlanned && days.includes(entry.date));

      const needs = new Map<number, Need>();
      const unresolved = new Set<string>();

      for (const entry of planned) {
        const recipe = this.store.live('recipes', entry.recipeId);

        if (this.store.live('foods', entry.foodItemId)) {
          const need = needFor(needs, entry.foodItemId!);
          need.grams += entry.quantityGrams ?? 0;
          need.onItsOwn = true;
        } else if (recipe) {
          const share = plannedShare(recipe, entry);

          for (const line of recipe.ingredients) {
            const need = needFor(needs, line.foodItemId);
            need.grams += line.quantityGrams * share;
            need.dishes.add(recipe.name);
          }
        } else {
          // Deleted after it was planned. The entry kept its name, but not what it is made of.
          unresolved.add(entry.name);
        }
      }

      return {
        days,
        items: [...needs].flatMap(([id, need]) => this.describe(id, need)),
        unresolved: [...unresolved].sort((a, b) => a.localeCompare(b, 'hu')),
      };
    });
  }

  private describe(id: number, need: Need): ShoppingItem[] {
    const food = this.store.find('foods', id);
    if (!food) return [];

    // The default serving, else the first: the list says "≈ 5 db" with it.
    const serving = food.servingSizes.find((size) => size.isDefault) ?? food.servingSizes[0];

    return [
      {
        foodItemId: id,
        name: food.name,
        category: food.category,
        grams: round(need.grams, 1),
        servingName: serving?.name ?? null,
        servingUnit: serving?.unit ?? null,
        servingGrams: serving?.grams ?? null,
        dishes: [...need.dishes].sort((a, b) => a.localeCompare(b, 'hu')),
        onItsOwn: need.onItsOwn,
      },
    ];
  }
}

function needFor(needs: Map<number, Need>, foodId: number): Need {
  let need = needs.get(foodId);
  if (!need) needs.set(foodId, (need = { grams: 0, dishes: new Set(), onItsOwn: false }));
  return need;
}

/** How much of the pot the entry takes: 2 of 4 portions is a half. */
function plannedShare(recipe: RecipeRecord, entry: EntryRecord): number {
  if (entry.servings) return entry.servings / portionsOf(recipe);

  const weight = recipeWeight(recipe);
  return entry.quantityGrams && weight > 0 ? entry.quantityGrams / weight : 0;
}
