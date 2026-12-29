import { DecimalPipe } from '@angular/common';
import {
  Component,
  computed,
  ElementRef,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  MatAutocompleteModule,
  MatAutocompleteSelectedEvent,
} from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import {
  catchError,
  combineLatest,
  debounceTime,
  distinctUntilChanged,
  map,
  of,
  startWith,
  switchMap,
} from 'rxjs';
import { DiaryApi } from '../../../core/api/diary-api';
import { FoodItemsApi } from '../../../core/api/food-items-api';
import { RecipesApi } from '../../../core/api/recipes-api';
import {
  MEAL_LABELS,
  MEAL_ORDER,
  SERVING_UNIT_LABELS,
  mealForHour,
} from '../../../core/api/labels';
import { CreateDiaryEntryRequest, FoodItem, MealType, Recipe } from '../../../core/api/models';
import { toIsoDate } from '../../../shared/dates';
import { forGrams, scaleNutrients } from '../../../shared/nutrition';

/** What the picker can select. Foods and cooked dishes share one box, grouped in the list. */
interface FoodPick {
  kind: 'food';
  name: string;
  food: FoodItem;
}

interface RecipePick {
  kind: 'recipe';
  name: string;
  recipe: Recipe;
}

type Pick = FoodPick | RecipePick;

/**
 * How the amount is being expressed. Encoded as a string so the select binds by value and does
 * not depend on object identity: 'g' for grams, 'p' for portions of a recipe, 's:<id>' for one
 * of a food's servings.
 */
type AmountMode = string;

const GRAMS: AmountMode = 'g';
const PORTION: AmountMode = 'p';

interface AmountOption {
  mode: AmountMode;
  label: string;
}

@Component({
  imports: [
    DecimalPipe,
    ReactiveFormsModule,
    MatAutocompleteModule,
    MatButtonModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    MatTooltipModule,
  ],
  selector: 'fm-add-entry-bar',
  styleUrl: './add-entry-bar.scss',
  templateUrl: './add-entry-bar.html',
})
export class AddEntryBar {
  private readonly foodItemsApi = inject(FoodItemsApi);
  private readonly recipesApi = inject(RecipesApi);
  private readonly diaryApi = inject(DiaryApi);

  /** The day the entry is saved to - whichever day the page is showing. */
  readonly date = input.required<string>();

  /** Raised after a successful save, so the page can reload the day. */
  readonly saved = output<void>();

  private readonly foodInput = viewChild<ElementRef<HTMLInputElement>>('foodInput');

  protected readonly mealLabels = MEAL_LABELS;
  protected readonly mealOrder = MEAL_ORDER;
  protected readonly unitLabels = SERVING_UNIT_LABELS;

  protected readonly searchControl = new FormControl<string | Pick>('', { nonNullable: true });

  protected readonly picked = signal<Pick | null>(null);
  protected readonly mode = signal<AmountMode>(GRAMS);
  protected readonly amount = signal<number | null>(null);
  protected readonly mealType = signal<MealType>(mealForHour(new Date().getHours()));

  /**
   * Whether the entry goes in as eaten or as a plan. Starts from the day on screen: a day still
   * to come cannot have been eaten yet, so it defaults to a plan; today and earlier to eaten.
   * Moving to another day starts it over, but saving does not - planning a whole day is several
   * entries in a row, and the box should not have to be cleared before each one.
   */
  protected readonly eaten = linkedSignal(() => this.date() <= toIsoDate(new Date()));

  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);

  /**
   * Debounced search across both catalogues at once. They are asked in parallel and a failure on
   * either side degrades to an empty group rather than emptying the whole list.
   */
  private readonly results = toSignal(
    this.searchControl.valueChanges.pipe(
      startWith(''),
      map((value) => (typeof value === 'string' ? value : '')),
      debounceTime(250),
      distinctUntilChanged(),
      switchMap((term) =>
        combineLatest({
          foods: this.foodItemsApi.search({ search: term }).pipe(
            map((page) => page.items),
            catchError(() => of([] as FoodItem[])),
          ),
          recipes: this.recipesApi.search({ search: term }).pipe(
            map((page) => page.items),
            catchError(() => of([] as Recipe[])),
          ),
        }),
      ),
    ),
    { initialValue: { foods: [] as FoodItem[], recipes: [] as Recipe[] } },
  );

  protected readonly foodOptions = computed<FoodPick[]>(() =>
    this.results().foods.map((food) => ({ kind: 'food', name: food.name, food })),
  );

  protected readonly recipeOptions = computed<RecipePick[]>(() =>
    this.results().recipes.map((recipe) => ({ kind: 'recipe', name: recipe.name, recipe })),
  );

  protected readonly hasOptions = computed(
    () => this.foodOptions().length + this.recipeOptions().length > 0,
  );

  /**
   * The ways this selection can be measured. Grams is always there - for a food it is the unit
   * everything is derived from, for a dish it is the weighed plate.
   */
  protected readonly amountOptions = computed<AmountOption[]>(() => {
    const pick = this.picked();
    if (!pick) return [{ mode: GRAMS, label: 'Gramm' }];

    if (pick.kind === 'recipe') {
      return [
        { mode: PORTION, label: 'Adag' },
        { mode: GRAMS, label: 'Gramm' },
      ];
    }

    return [
      { mode: GRAMS, label: 'Gramm' },
      ...pick.food.servingSizes.map((serving) => ({
        mode: `s:${serving.id}`,
        label: `${serving.name} (${serving.grams} g)`,
      })),
    ];
  });

  /** Unit shown next to the amount box. */
  protected readonly amountUnit = computed(() => {
    const mode = this.mode();
    if (mode === GRAMS) return 'g';
    if (mode === PORTION) return 'adag';

    const serving = this.servingFor(mode);
    return serving ? this.unitLabels[serving.unit] : 'g';
  });

  /**
   * Live preview only. Nothing computed here is ever stored - DiaryApi derives every saved
   * figure itself, the same way this does.
   */
  protected readonly preview = computed(() => {
    const pick = this.picked();
    const amount = this.amount();
    if (!pick || !amount || amount <= 0) return null;

    const mode = this.mode();

    if (pick.kind === 'recipe') {
      const recipe = pick.recipe;

      if (mode === PORTION) {
        return this.format(scaleNutrients(recipe.nutrientsPerServing, amount), amount, 'adag');
      }

      // By weight, the whole dish scaled by the share of its raw ingredient weight.
      if (recipe.totalWeightGrams <= 0) return null;
      const factor = amount / recipe.totalWeightGrams;
      return this.format(scaleNutrients(recipe.totalNutrients, factor), amount, 'g');
    }

    const grams = this.gramsForFood(pick.food, mode, amount);
    if (grams === null) return null;

    return this.format(forGrams(pick.food.nutrientsPer100g, grams), grams, 'g');
  });

  protected readonly canSave = computed(
    () => !this.saving() && this.picked() !== null && (this.amount() ?? 0) > 0,
  );

  protected displayPick(value: Pick | string | null): string {
    return typeof value === 'string' ? value : (value?.name ?? '');
  }

  protected onPicked(event: MatAutocompleteSelectedEvent): void {
    const pick = event.option.value as Pick;
    this.picked.set(pick);
    this.error.set(null);

    if (pick.kind === 'recipe') {
      // A dish is normally eaten by the portion - that is what it was divided into.
      this.mode.set(PORTION);
      this.amount.set(1);
      return;
    }

    // Start on the food's usual serving when it has one, so "1 közepes alma" is two clicks.
    const preferred = pick.food.servingSizes.find((s) => s.isDefault) ?? pick.food.servingSizes[0];
    this.mode.set(preferred ? `s:${preferred.id}` : GRAMS);
    this.amount.set(preferred ? 1 : null);
  }

  protected onAmountInput(event: Event): void {
    const raw = (event.target as HTMLInputElement).value;
    const parsed = Number.parseFloat(raw.replace(',', '.'));
    this.amount.set(Number.isFinite(parsed) ? parsed : null);
  }

  protected save(): void {
    const pick = this.picked();
    const amount = this.amount();
    if (!pick || !amount || amount <= 0) return;

    const mode = this.mode();

    const request: CreateDiaryEntryRequest = {
      date: this.date(),
      mealType: this.mealType(),
      isPlanned: !this.eaten(),
    };

    // Exactly one source and exactly one amount form, which is what the API insists on.
    if (pick.kind === 'recipe') {
      request.recipeId = pick.recipe.id;
      if (mode === PORTION) request.servings = amount;
      else request.quantityGrams = amount;
    } else {
      request.foodItemId = pick.food.id;

      const serving = this.servingFor(mode);
      if (serving) {
        request.servingSizeId = serving.id;
        request.servingCount = amount;
      } else {
        request.quantityGrams = amount;
      }
    }

    this.saving.set(true);
    this.error.set(null);

    this.diaryApi.create(request).subscribe({
      next: () => {
        this.saving.set(false);
        this.reset();
        this.saved.emit();
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(err?.error?.detail ?? 'A mentés nem sikerült.');
      },
    });
  }

  /** The serving behind an 's:<id>' mode, or null for grams and portions. */
  private servingFor(mode: AmountMode) {
    const pick = this.picked();
    if (!mode.startsWith('s:') || pick?.kind !== 'food') return null;

    const id = Number(mode.slice(2));
    return pick.food.servingSizes.find((s) => s.id === id) ?? null;
  }

  private gramsForFood(food: FoodItem, mode: AmountMode, amount: number): number | null {
    if (mode === GRAMS) return amount;

    const serving = this.servingFor(mode);
    return serving ? serving.grams * amount : null;
  }

  private format(nutrients: ReturnType<typeof forGrams>, amount: number, unit: string) {
    return {
      amount: Math.round(amount * 10) / 10,
      unit,
      calories: Math.round(nutrients.calories),
      proteinG: Math.round(nutrients.proteinG * 10) / 10,
      carbsG: Math.round(nutrients.carbsG * 10) / 10,
      fatG: Math.round(nutrients.fatG * 10) / 10,
    };
  }

  /** Clears the bar and puts the cursor back in the search box, ready for the next item. */
  private reset(): void {
    this.picked.set(null);
    this.mode.set(GRAMS);
    this.amount.set(null);
    this.searchControl.setValue('');
    this.foodInput()?.nativeElement.focus();
  }
}
