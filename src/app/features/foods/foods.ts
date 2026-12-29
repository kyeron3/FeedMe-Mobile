import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorIntl, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { FoodItemsApi } from '../../core/api/food-items-api';
import { RecipesApi } from '../../core/api/recipes-api';
import { FoodCategory, FoodItem, PagedResult, Recipe } from '../../core/api/models';
import { onArrivals } from '../../core/store/on-arrivals';
import { ConfirmDialog, ConfirmDialogData } from '../../shared/confirm-dialog/confirm-dialog';
import { huPaginatorIntl } from '../../core/layout/hu-paginator-intl';
import {
  CatalogueRow,
  PREPARED_CATEGORY,
  PREPARED_FILTER,
  foodRow,
  recipeRow,
} from './catalogue-row';
import { CatalogueTable } from './catalogue-table/catalogue-table';
import {
  CategoryFormDialog,
  CategoryFormDialogData,
} from './category-form-dialog/category-form-dialog';
import { FoodFormDialog, FoodFormDialogData } from './food-form-dialog/food-form-dialog';

/** Wait after the last keystroke before searching, so typing does not fire a request per letter. */
const SEARCH_DEBOUNCE_MS = 250;

/** The API's ceiling on page size. Dishes are read in one go up to this many. */
const RECIPE_LIMIT = 100;

/**
 * The catalogue: everything that can be logged in the diary. Foods are defined here per 100 g;
 * dishes arrive from the Főzés lap and are shown alongside them under "Készétel", converted to
 * the same per-100 g basis so the two can actually be compared.
 */
@Component({
  imports: [
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
    MatProgressBarModule,
    MatSelectModule,
    CatalogueTable,
  ],
  providers: [{ provide: MatPaginatorIntl, useFactory: huPaginatorIntl }],
  selector: 'fm-foods',
  styleUrl: './foods.scss',
  templateUrl: './foods.html',
})
export class Foods {
  private readonly foodItemsApi = inject(FoodItemsApi);
  private readonly recipesApi = inject(RecipesApi);
  private readonly dialog = inject(MatDialog);

  protected readonly preparedCategory = PREPARED_CATEGORY;
  protected readonly preparedFilter = PREPARED_FILTER;

  /** The term the search actually runs on - the box writes to it after a pause. */
  protected readonly search = signal('');
  protected readonly category = signal('');
  protected readonly page = signal(1);
  protected readonly pageSize = signal(25);

  protected readonly result = signal<PagedResult<FoodItem> | null>(null);
  protected readonly recipes = signal<Recipe[]>([]);
  protected readonly categories = signal<readonly FoodCategory[]>([]);

  /** Which category the manage bar is pointed at. Empty until one is picked. */
  protected readonly managed = signal('');
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  /** Just the names, which is all the filter options and the food editor need. */
  protected readonly categoryNames = computed(() => this.categories().map((c) => c.name));

  /** The category the manage bar has selected, with its count - null when nothing is picked. */
  protected readonly managedCategory = computed(
    () => this.categories().find((c) => c.name === this.managed()) ?? null,
  );

  /** True while the list is narrowed to saved dishes, which are paged in the browser. */
  protected readonly onlyPrepared = computed(() => this.category() === PREPARED_FILTER);

  private readonly foods = computed(() => this.result()?.items ?? []);

  /** Dishes are hidden as soon as a real food category is picked - they have none. */
  private readonly showRecipes = computed(() => this.category() === '' || this.onlyPrepared());

  protected readonly rows = computed<CatalogueRow[]>(() => {
    const dishes = this.showRecipes() ? this.recipes().map(recipeRow) : [];

    if (this.onlyPrepared()) {
      const start = (this.page() - 1) * this.pageSize();
      return dishes.slice(start, start + this.pageSize());
    }

    // Pinned above the foods rather than sorted in among them: the two are paged by different
    // things, and a dish interleaved alphabetically would move as you turned the pages.
    const pinned = this.page() === 1 ? dishes : [];
    return [...pinned, ...this.foods().map(foodRow)];
  });

  protected readonly total = computed(() =>
    this.onlyPrepared() ? this.recipes().length : (this.result()?.totalCount ?? 0),
  );

  protected readonly recipeCount = computed(() => (this.showRecipes() ? this.recipes().length : 0));

  protected readonly isEmpty = computed(() => !this.loading() && this.rows().length === 0);

  private searchTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    effect(() => {
      // Named so it is obvious which signals re-run the load, and only those.
      const query = {
        search: this.search(),
        category: this.category(),
        page: this.page(),
        pageSize: this.pageSize(),
      };

      untracked(() => this.load(query));
    });

    effect(() => {
      const search = this.search();
      untracked(() => this.loadRecipes(search));
    });

    this.loadCategories();

    onArrivals(() => {
      this.reload();
      this.loadRecipes(this.search());
      this.loadCategories();
    });
  }

  protected load(query: {
    search: string;
    category: string;
    page: number;
    pageSize: number;
  }): void {
    // Nothing to ask the food API for while the list is showing dishes only.
    if (query.category === PREPARED_FILTER) {
      this.result.set(null);
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.foodItemsApi.search(query).subscribe({
      next: (result) => {
        this.result.set(result);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Az ételek betöltése nem sikerült.');
        this.loading.set(false);
      },
    });
  }

  protected reload(): void {
    this.load({
      search: this.search(),
      category: this.category(),
      page: this.page(),
      pageSize: this.pageSize(),
    });
  }

  protected onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;

    if (this.searchTimer !== null) clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => {
      this.search.set(value);
      this.page.set(1);
    }, SEARCH_DEBOUNCE_MS);
  }

  protected onCategoryChange(value: string): void {
    this.category.set(value);
    this.page.set(1);
  }

  /** MatPaginator counts pages from zero; the API counts from one. */
  protected onPage(event: PageEvent): void {
    this.pageSize.set(event.pageSize);
    this.page.set(event.pageIndex + 1);
  }

  protected openCreate(): void {
    this.openForm(null);
  }

  protected openEdit(food: FoodItem): void {
    this.openForm(food);
  }

  /**
   * Names the food and says what goes with it, because a food that recipes still use cannot be
   * deleted at all - better to be reminded here than by a 409 afterwards.
   */
  protected confirmDelete(food: FoodItem): void {
    const data: ConfirmDialogData = {
      title: 'Törlöd ezt az ételt?',
      message: `${food.name} — a korábbi naplóbejegyzések megmaradnak, azok saját másolatot őriznek a tápértékekről.`,
      confirmLabel: 'Törlés',
      destructive: true,
    };

    this.dialog
      .open(ConfirmDialog, { data, width: '460px' })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed === true) this.deleteFood(food.id);
      });
  }

  protected openCreateCategory(): void {
    const data: CategoryFormDialogData = { existing: this.categories() };

    this.dialog
      .open(CategoryFormDialog, { data, width: '420px', maxWidth: '92vw' })
      .afterClosed()
      .subscribe((created: FoodCategory | undefined) => {
        if (!created) return;

        // Point the manage bar at what was just made, so it is obviously there.
        this.loadCategories();
        this.managed.set(created.name);
      });
  }

  /**
   * Says how many foods lose their category, because that is the part that is not obvious: the
   * foods themselves stay, and a category holding a dozen of them looks the same in the dropdown
   * as an empty one.
   */
  protected confirmDeleteCategory(): void {
    const category = this.managedCategory();
    if (!category) return;

    const message = category.foodCount
      ? `${category.name} — ${category.foodCount} étel megmarad, csak kategória nélkül.`
      : `${category.name} — nincs alatta étel, csak a kategória tűnik el.`;

    const data: ConfirmDialogData = {
      title: 'Törlöd ezt a kategóriát?',
      message,
      confirmLabel: 'Törlés',
      destructive: true,
    };

    this.dialog
      .open(ConfirmDialog, { data, width: '460px' })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed === true) this.deleteCategory(category.name);
      });
  }

  private deleteCategory(name: string): void {
    this.foodItemsApi.deleteCategory(name).subscribe({
      next: () => {
        this.managed.set('');

        // The filter may have been sitting on the category that just went; leaving it there
        // would show an empty list with no way to tell why.
        if (this.category() === name) this.onCategoryChange('');

        this.loadCategories();
        this.reload();
      },
      error: (err) => this.error.set(err?.error?.detail ?? 'A kategória törlése nem sikerült.'),
    });
  }

  private openForm(food: FoodItem | null): void {
    const data: FoodFormDialogData = { food, categories: this.categoryNames() };

    this.dialog
      .open(FoodFormDialog, { data, width: '860px', maxWidth: '95vw', autoFocus: 'first-tabbable' })
      .afterClosed()
      .subscribe((saved) => {
        if (saved !== true) return;

        // A new food may have brought a new category with it, so both lists are re-read.
        this.reload();
        this.loadCategories();
      });
  }

  private deleteFood(id: number): void {
    this.foodItemsApi.delete(id).subscribe({
      next: () => this.reload(),
      error: (err) => this.error.set(err?.error?.detail ?? 'A törlés nem sikerült.'),
    });
  }

  private loadCategories(): void {
    this.foodItemsApi.getCategories().subscribe({
      next: (categories) => this.categories.set(categories),
      // A missing category list only costs the filter's options, so it is not worth an error.
      error: () => this.categories.set([]),
    });
  }

  private loadRecipes(search: string): void {
    this.recipesApi.search({ search, pageSize: RECIPE_LIMIT }).subscribe({
      // Dishes are a short list, so they are read whole and paged in the browser.
      next: (page) => this.recipes.set(page.items),
      error: () => this.recipes.set([]),
    });
  }
}
