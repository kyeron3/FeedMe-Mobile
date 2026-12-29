import { DecimalPipe } from '@angular/common';
import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { Recipe, SaveRecipeRequest } from '../../core/api/models';
import { RecipesApi } from '../../core/api/recipes-api';
import { onArrivals } from '../../core/store/on-arrivals';
import { ConfirmDialog, ConfirmDialogData } from '../../shared/confirm-dialog/confirm-dialog';
import { IngredientBar } from '../../shared/ingredient-bar/ingredient-bar';
import { IngredientLine, linesOf } from '../../shared/ingredient-line';
import { IngredientTable } from '../../shared/ingredient-table/ingredient-table';
import { sumNutrients, ZERO_NUTRIENTS } from '../../shared/nutrition';

/**
 * The API's ceiling on page size. The picker holds the most recent cookings up to this many -
 * a dropdown longer than that would need searching rather than scrolling anyway.
 */
const PICKER_LIMIT = 100;

/**
 * One past cooking at a time: pick it from the list and it comes back the way it was assembled,
 * so the question this page answers is "what went in, and how much".
 *
 * A cooking can also be corrected here - an ingredient forgotten in the rush, or an amount
 * guessed at - but only until a diary entry has been logged from it. From that moment the diary
 * holds its own copy of the figures, so a change would not fix those days, only contradict them.
 *
 * Deliberately not a list of every cooking with its totals - that view already exists under
 * Ételek, where the dishes sit alongside the foods they compare against.
 */
@Component({
  imports: [
    DecimalPipe,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatProgressBarModule,
    MatSelectModule,
    IngredientBar,
    IngredientTable,
  ],
  selector: 'fm-cooking-log',
  styleUrl: './cooking-log.scss',
  templateUrl: './cooking-log.html',
})
export class CookingLog {
  private readonly recipesApi = inject(RecipesApi);
  private readonly dialog = inject(MatDialog);

  protected readonly recipes = signal<Recipe[]>([]);
  protected readonly selectedId = signal<number | null>(null);
  protected readonly loading = signal(false);
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);

  /** On while the ingredients are being corrected. Off is the normal, read-only state. */
  protected readonly editing = signal(false);

  /**
   * The list being edited. Held apart from the recipe so that abandoning a correction costs
   * nothing: nothing is saved until Mentés.
   */
  private readonly draft = signal<IngredientLine[]>([]);

  /**
   * Keys for lines added during a correction. Counts down through the negatives, where a
   * RecipeIngredient id - which is what an existing line's key is - can never land.
   */
  private nextKey = -1;

  protected readonly selected = computed(
    () => this.recipes().find((r) => r.id === this.selectedId()) ?? null,
  );

  protected readonly isEmpty = computed(() => !this.loading() && this.recipes().length === 0);

  /** The ingredient lines on screen: the draft while correcting, the saved dish otherwise. */
  protected readonly lines = computed(() => {
    if (this.editing()) return this.draft();

    const recipe = this.selected();
    return recipe ? linesOf(recipe) : [];
  });

  protected readonly draftIsEmpty = computed(() => this.editing() && this.draft().length === 0);

  /**
   * Totals for what is on screen. RecipesApi works these out for a saved dish; a draft has to
   * add them up here, so the figures move as ingredients come and go.
   */
  protected readonly totals = computed(() => {
    if (this.editing()) return sumNutrients(this.draft().map((line) => line.nutrients));

    return this.selected()?.totalNutrients ?? ZERO_NUTRIENTS;
  });

  protected readonly totalGrams = computed(() => {
    if (this.editing()) return this.draft().reduce((sum, line) => sum + line.grams, 0);

    return this.selected()?.totalWeightGrams ?? 0;
  });

  /** Zero portions cannot happen, but dividing by it would. */
  private readonly servings = computed(() => {
    const servings = this.selected()?.servings ?? 0;
    return servings > 0 ? servings : 1;
  });

  protected readonly caloriesPerServing = computed(() => this.totals().calories / this.servings());

  protected readonly gramsPerServing = computed(() => this.totalGrams() / this.servings());

  /** Whether the draft still says what the saved dish says. Nothing to lose if it does. */
  private readonly dirty = computed(() => {
    const recipe = this.selected();
    if (!recipe || !this.editing()) return false;

    const original = linesOf(recipe);
    const draft = this.draft();
    if (original.length !== draft.length) return true;

    return draft.some(
      (line, index) => line.key !== original[index].key || line.grams !== original[index].grams,
    );
  });

  constructor() {
    effect(() => {
      const recipes = this.recipes();

      untracked(() => {
        // Keep the current choice across a reload; otherwise open on the latest cooking, so the
        // page has something to show without a click.
        const stillThere = recipes.some((r) => r.id === this.selectedId());
        if (!stillThere) this.selectedId.set(recipes[0]?.id ?? null);
      });
    });

    this.load();
    onArrivals(() => this.load());
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(null);

    this.recipesApi.search({ newestFirst: true, pageSize: PICKER_LIMIT }).subscribe({
      next: (result) => {
        this.recipes.set(result.items);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('A korábbi főzések betöltése nem sikerült.');
        this.loading.set(false);
      },
    });
  }

  /** "2026-09-07 · Bolognai ragu" - sortable at a glance, which is why the date leads. */
  protected optionLabel(recipe: Recipe): string {
    return `${recipe.created.slice(0, 10)} · ${recipe.name}`;
  }

  protected startEdit(): void {
    const recipe = this.selected();
    if (!recipe || recipe.loggedInDiary) return;

    this.error.set(null);
    this.draft.set(linesOf(recipe));
    this.editing.set(true);
  }

  protected addLine(line: Omit<IngredientLine, 'key'>): void {
    this.draft.update((list) => [...list, { ...line, key: this.nextKey-- }]);
  }

  protected removeLine(key: number): void {
    this.draft.update((list) => list.filter((line) => line.key !== key));
  }

  /** Asks first when there is something to lose - the draft only exists in the browser. */
  protected cancelEdit(): void {
    if (!this.dirty()) {
      this.discardDraft();
      return;
    }

    const data: ConfirmDialogData = {
      title: 'Eldobod a módosítást?',
      message: 'A hozzávalókon végzett változtatások elvesznek, a főzés marad, ahogy volt.',
      confirmLabel: 'Eldobás',
      destructive: true,
    };

    this.dialog
      .open(ConfirmDialog, { data, width: '420px' })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed === true) this.discardDraft();
      });
  }

  /**
   * Sends the corrected list. The recipe's own fields go back unchanged - this page edits what
   * went into the pot, not what the dish is called or how many portions it made.
   */
  protected save(): void {
    const recipe = this.selected();
    const lines = this.draft();
    if (!recipe || this.saving() || lines.length === 0) return;

    const request: SaveRecipeRequest = {
      name: recipe.name,
      description: recipe.description,
      instructions: recipe.instructions,
      servings: recipe.servings,
      prepMinutes: recipe.prepMinutes,
      cookMinutes: recipe.cookMinutes,
      // Order is the order on screen, so a line added last stays last on the way back.
      ingredients: lines.map((line, index) => ({
        foodItemId: line.foodItemId,
        quantityGrams: line.grams,
        note: this.noteOf(recipe, line.key),
        sortOrder: index,
      })),
    };

    this.saving.set(true);
    this.error.set(null);

    this.recipesApi.update(recipe.id, request).subscribe({
      next: (updated) => {
        this.recipes.update((list) => list.map((r) => (r.id === updated.id ? updated : r)));
        this.saving.set(false);
        this.discardDraft();
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(
          // The button is hidden for a logged dish, so a 409 means the diary gained an entry
          // while this correction was open. Reloading puts the page back in step.
          err?.status === 409
            ? 'Időközben naplóba került ez a főzés, ezért a hozzávalói már nem módosíthatók.'
            : (err?.error?.detail ?? 'A módosítás mentése nem sikerült.'),
        );
      },
    });
  }

  /**
   * Deleting a cooking takes the dish out of the catalogue and the diary's picker too. Says so,
   * because this is the only place it can be done from - and it cannot be undone.
   */
  protected confirmDelete(): void {
    const recipe = this.selected();
    if (!recipe) return;

    const data: ConfirmDialogData = {
      title: 'Törlöd ezt a főzést?',
      message: `${recipe.name} — eltűnik az Ételek közül és a napló választójából is. A korábbi naplóbejegyzések megmaradnak, azok saját másolatot őriznek a tápértékekről.`,
      confirmLabel: 'Törlés',
      destructive: true,
    };

    this.dialog
      .open(ConfirmDialog, { data, width: '480px' })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed === true) this.deleteRecipe(recipe.id);
      });
  }

  private discardDraft(): void {
    this.editing.set(false);
    this.draft.set([]);
  }

  /**
   * A line's note, which this page has no field for. Carried across rather than dropped, so a
   * correction does not quietly lose something written elsewhere. A new line has none.
   */
  private noteOf(recipe: Recipe, key: number): string | null {
    return recipe.ingredients.find((ingredient) => ingredient.id === key)?.note ?? null;
  }

  private deleteRecipe(id: number): void {
    this.recipesApi.delete(id).subscribe({
      next: () => {
        // Dropped first, so the effect above moves the selection on rather than holding a row
        // that no longer exists while the reload is in flight.
        this.recipes.update((list) => list.filter((r) => r.id !== id));
        this.load();
      },
      error: (err) => this.error.set(err?.error?.detail ?? 'A törlés nem sikerült.'),
    });
  }
}
