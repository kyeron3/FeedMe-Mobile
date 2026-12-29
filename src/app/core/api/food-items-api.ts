import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { byName, fold, nameKey } from '../domain/text';
import { roundNutrients } from '../domain/rounding';
import { conflict, invalid, notFound, requireName, requireRange } from '../store/local-error';
import { LocalStore, newId } from '../store/local-store';
import { FoodRecord } from '../store/records';
import {
  FoodCategory,
  FoodItem,
  PagedResult,
  SaveFoodItemRequest,
  SaveServingSizeRequest,
  ServingSize,
} from './models';
import { paginate } from './paging';

/** Everything the food search understands. All of it is optional. */
export interface FoodItemSearchOptions {
  search?: string;
  category?: string;
  page?: number;
  pageSize?: number;
}

@Service()
export class FoodItemsApi {
  private readonly store = inject(LocalStore);

  /** Foods with their nutrients and serving sizes, by name, a page at a time. */
  search(options: FoodItemSearchOptions = {}): Observable<PagedResult<FoodItem>> {
    return this.store.run(() => {
      const term = fold(options.search?.trim() ?? '');
      const category = options.category ? nameKey(options.category) : null;

      const matches = this.store
        .all('foods')
        .filter((food) => !term || fold(`${food.name}\n${food.brand ?? ''}`).includes(term))
        .filter((food) => !category || (food.category && nameKey(food.category) === category))
        .sort((a, b) => byName(a, b) || a.id - b.id);

      return paginate(matches, options.page, options.pageSize, toFood);
    });
  }

  /**
   * Every category, with how many foods each holds. The ones made by hand and the ones foods are
   * already filed under, together: neither list alone has them all.
   */
  getCategories(): Observable<FoodCategory[]> {
    return this.store.run(() => this.categories());
  }

  createCategory(name: string): Observable<FoodCategory> {
    return this.store.run(async () => {
      const trimmed = requireName('Kategória neve', name, 80);
      const key = nameKey(trimmed);

      if (this.categories().some((category) => nameKey(category.name) === key))
        throw conflict(`Már van „${trimmed}” nevű kategória.`);

      await this.store.commit({ categories: [{ key, name: trimmed, modified: this.store.now() }] });
      return { name: trimmed, foodCount: 0 };
    });
  }

  /** The foods filed under it are kept; they simply lose the category. */
  deleteCategory(name: string): Observable<void> {
    return this.store.run(async () => {
      const key = nameKey(name);
      const modified = this.store.now();

      const category = this.store.live('categories', key);
      const foods = this.store
        .all('foods')
        .filter((food) => food.category && nameKey(food.category) === key);

      if (!category && foods.length === 0) throw notFound('Nincs ilyen kategória.');

      await this.store.commit({
        categories: category ? [{ ...category, modified, deleted: true }] : [],
        foods: foods.map((food) => ({ ...food, category: null, modified })),
      });
    });
  }

  create(request: SaveFoodItemRequest): Observable<FoodItem> {
    return this.store.run(() => this.save(newId(), request, []));
  }

  update(id: number, request: SaveFoodItemRequest): Observable<FoodItem> {
    return this.store.run(() => {
      const food = this.store.live('foods', id);
      if (!food) throw notFound('Ez az étel már nincs meg.');

      return this.save(id, request, food.servingSizes);
    });
  }

  /** Diary entries keep their name and figures; a recipe would lose an ingredient, so it blocks. */
  delete(id: number): Observable<void> {
    return this.store.run(async () => {
      const food = this.store.live('foods', id);
      if (!food) throw notFound('Ez az étel már nincs meg.');

      const usedBy = this.store
        .all('recipes')
        .find((recipe) => recipe.ingredients.some((line) => line.foodItemId === id));

      if (usedBy)
        throw conflict(`Nem törölhető, mert szerepel ebben a receptben: ${usedBy.name}.`);

      await this.store.commit({ foods: [{ ...food, modified: this.store.now(), deleted: true }] });
    });
  }

  private async save(
    id: number,
    request: SaveFoodItemRequest,
    existing: readonly ServingSize[],
  ): Promise<FoodItem> {
    for (const value of Object.values(request.nutrientsPer100g))
      requireRange('Tápérték', value, 0, 100000);

    const food: FoodRecord = {
      id,
      name: requireName('Étel neve', request.name),
      brand: blankToNull(request.brand),
      barcode: blankToNull(request.barcode),
      category: blankToNull(request.category),
      nutrientsPer100g: { ...request.nutrientsPer100g },
      servingSizes: toServings(request.servingSizes, existing),
      modified: this.store.now(),
    };

    await this.store.commit({ foods: [food] });
    return toFood(food);
  }

  private categories(): FoodCategory[] {
    const byKey = new Map<string, FoodCategory>();

    for (const { key, name } of this.store.all('categories')) byKey.set(key, { name, foodCount: 0 });

    for (const { category } of this.store.all('foods')) {
      if (!category) continue;

      const key = nameKey(category);
      const known = byKey.get(key);
      byKey.set(key, { name: known?.name ?? category, foodCount: (known?.foodCount ?? 0) + 1 });
    }

    return [...byKey.values()].sort(byName);
  }
}

export function toFood(record: FoodRecord): FoodItem {
  return {
    id: record.id,
    name: record.name,
    brand: record.brand,
    barcode: record.barcode,
    category: record.category,
    nutrientsPer100g: roundNutrients(record.nutrientsPer100g),
    servingSizes: record.servingSizes.map((serving) => ({ ...serving })),
  };
}

/** The list replaces the old one whole; a serving that was already there keeps its id. */
function toServings(
  lines: readonly SaveServingSizeRequest[],
  existing: readonly ServingSize[],
): ServingSize[] {
  if (lines.filter((line) => line.isDefault).length > 1)
    throw invalid('Csak egy adag lehet az alapértelmezett.');

  const known = new Set(existing.map((serving) => serving.id));
  const names = new Set<string>();

  return lines.map((line, sortOrder) => {
    const name = requireName('Adag neve', line.name);
    requireRange('Adag súlya', line.grams, 0.01, 100000);

    if (names.has(nameKey(name))) throw invalid(`Két adagnak is ez a neve: „${name}”.`);
    names.add(nameKey(name));

    // An id that is not on this food is a mistake in the app, not a new row: silently adding it
    // would hide the mistake and lose whichever serving was meant.
    if (line.id !== null && !known.has(line.id))
      throw invalid(`Ez az adag nem ehhez az ételhez tartozik: „${name}”.`);

    return {
      id: line.id ?? newId(),
      name,
      unit: line.unit,
      grams: line.grams,
      isDefault: line.isDefault,
      sortOrder,
    };
  });
}

function blankToNull(value: string | null): string | null {
  return value?.trim() || null;
}
