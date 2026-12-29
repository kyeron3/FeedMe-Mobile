import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import {
  ingredientNutrients,
  recipePerServing,
  recipeTotal,
  recipeWeight,
} from '../domain/recipe-nutrition';
import { roundNutrients } from '../domain/rounding';
import { byName, fold } from '../domain/text';
import { conflict, invalid, notFound, requireName, requireRange } from '../store/local-error';
import { LocalStore, newId } from '../store/local-store';
import { RecipeRecord } from '../store/records';
import { PagedResult, Recipe, SaveRecipeRequest } from './models';
import { paginate } from './paging';

/** Everything the recipe search understands. All of it is optional. */
export interface RecipeSearchOptions {
  search?: string;
  page?: number;
  pageSize?: number;
  /** Cooking order instead of alphabetical. What the log wants; a picker wants the alphabet. */
  newestFirst?: boolean;
}

@Service()
export class RecipesApi {
  private readonly store = inject(LocalStore);

  /** Recipes with their ingredients and the nutrients worked out from them. */
  search(options: RecipeSearchOptions = {}): Observable<PagedResult<Recipe>> {
    return this.store.run(() => {
      const term = fold(options.search?.trim() ?? '');

      const matches = this.store
        .all('recipes')
        .filter((recipe) => !term || fold(recipe.name).includes(term))
        .sort(
          options.newestFirst
            ? (a, b) => b.created - a.created || b.id - a.id
            : (a, b) => byName(a, b) || a.id - b.id,
        );

      const logged = this.loggedIds();
      return paginate(matches, options.page, options.pageSize, (recipe) =>
        this.toRecipe(recipe, logged),
      );
    });
  }

  create(request: SaveRecipeRequest): Observable<Recipe> {
    return this.store.run(() => this.save(newId(), this.store.now(), request));
  }

  /**
   * Replaces the recipe wholesale, ingredient list included. Refused with a 409 once the diary
   * has logged the dish: those entries hold their own copy of the nutrients, so rewriting the
   * ingredients would not correct them, only make the dish disagree with them.
   */
  update(id: number, request: SaveRecipeRequest): Observable<Recipe> {
    return this.store.run(() => {
      const recipe = this.store.live('recipes', id);
      if (!recipe) throw notFound('Ez a recept már nincs meg.');

      if (this.loggedIds().has(id))
        throw conflict('Ez a főzés már szerepel a naplóban, ezért a hozzávalói nem módosíthatók.');

      return this.save(id, recipe.created, request);
    });
  }

  delete(id: number): Observable<void> {
    return this.store.run(async () => {
      const recipe = this.store.live('recipes', id);
      if (!recipe) throw notFound('Ez a recept már nincs meg.');

      await this.store.commit({
        recipes: [{ ...recipe, modified: this.store.now(), deleted: true }],
      });
    });
  }

  private async save(id: number, created: number, request: SaveRecipeRequest): Promise<Recipe> {
    requireRange('Adagok száma', request.servings, 1, 100);
    requireRange('Előkészítés', request.prepMinutes, 0, 10000);
    requireRange('Főzési idő', request.cookMinutes, 0, 10000);

    const recipe: RecipeRecord = {
      id,
      name: requireName('Recept neve', request.name),
      description: request.description?.trim() || null,
      instructions: request.instructions || null,
      servings: request.servings,
      prepMinutes: request.prepMinutes ?? null,
      cookMinutes: request.cookMinutes ?? null,
      created,
      ingredients: request.ingredients.map((line) => {
        requireRange('Mennyiség', line.quantityGrams, 0.01, 100000);
        if (!this.store.live('foods', line.foodItemId))
          throw invalid('Az egyik hozzávaló már nincs meg az ételek között.');

        return {
          id: newId(),
          foodItemId: line.foodItemId,
          quantityGrams: line.quantityGrams,
          note: line.note?.trim() || null,
          sortOrder: line.sortOrder,
        };
      }),
      modified: this.store.now(),
    };

    await this.store.commit({ recipes: [recipe] });
    return this.toRecipe(recipe, this.loggedIds());
  }

  private loggedIds(): Set<number | null> {
    return new Set(this.store.all('entries').map((entry) => entry.recipeId));
  }

  private toRecipe(record: RecipeRecord, logged: ReadonlySet<number | null>): Recipe {
    const foods = (id: number) => this.store.find('foods', id);

    return {
      id: record.id,
      name: record.name,
      description: record.description,
      instructions: record.instructions,
      servings: record.servings,
      prepMinutes: record.prepMinutes,
      cookMinutes: record.cookMinutes,
      totalWeightGrams: recipeWeight(record),
      totalNutrients: roundNutrients(recipeTotal(record, foods)),
      nutrientsPerServing: roundNutrients(recipePerServing(record, foods)),
      created: new Date(record.created).toISOString(),
      loggedInDiary: logged.has(record.id),
      ingredients: [...record.ingredients]
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((line) => ({
          ...line,
          foodItemName: foods(line.foodItemId)?.name ?? '(törölt étel)',
          nutrients: roundNutrients(ingredientNutrients(line, foods)),
        })),
    };
  }
}
