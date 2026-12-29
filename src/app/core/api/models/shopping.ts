/** The planned meals read as a shopping list. Nothing here is written - plans live in the diary. */

import { DiaryEntry } from './diary';
import { ServingUnit } from './food';

/**
 * One day as the shopping cards show it: what is on it, eaten and planned alike. Every day of the
 * asked-for range comes back, empty ones included.
 */
export interface ShoppingDay {
  date: string;
  entries: DiaryEntry[];
}

/** One food to buy, added up over every selected day and every dish that uses it. */
export interface ShoppingItem {
  foodItemId: number;
  name: string;
  category: string | null;
  grams: number;
  /**
   * The food's usual serving, so the list can say "≈ 5 db" next to the grams. Null for a food
   * that is only ever weighed.
   */
  servingName: string | null;
  servingUnit: ServingUnit | null;
  servingGrams: number | null;
  /** The dishes it goes into. Empty when it was only planned on its own. */
  dishes: string[];
  /** Also planned by itself, not only as an ingredient. */
  onItsOwn: boolean;
}

export interface ShoppingList {
  days: string[];
  /** Unsorted - grouping by category and Hungarian ordering are the page's job. */
  items: ShoppingItem[];
  /**
   * Planned entries whose food or dish was deleted since. Named, but not broken down: what they
   * were made of went with them.
   */
  unresolved: string[];
}
