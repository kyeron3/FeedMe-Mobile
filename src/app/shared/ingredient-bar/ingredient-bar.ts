import { Component, computed, ElementRef, inject, output, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  MatAutocompleteModule,
  MatAutocompleteSelectedEvent,
} from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  map,
  of,
  startWith,
  switchMap,
} from 'rxjs';
import { FoodItemsApi } from '../../core/api/food-items-api';
import { SERVING_UNIT_LABELS } from '../../core/api/labels';
import { FoodItem } from '../../core/api/models';
import { forGrams } from '../nutrition';
import { IngredientLine } from '../ingredient-line';

/**
 * Sentinel for the grams option, which is always offered and is not a serving row. Zero rather
 * than null: mat-select reads a null value as "nothing selected" and shows an empty box.
 */
const GRAMS = 0;

/**
 * Picks one ingredient and hands it to the page. Deliberately does not save anything: the
 * recipe is posted in one piece when the cook is finished, so this only builds a line.
 *
 * Shared, because the same bar adds to a dish being cooked and to one being corrected in the
 * log - an ingredient is entered the same way whether the pot is on the stove or not.
 */
@Component({
  imports: [
    ReactiveFormsModule,
    MatAutocompleteModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
  ],
  selector: 'fm-ingredient-bar',
  styleUrl: './ingredient-bar.scss',
  templateUrl: './ingredient-bar.html',
})
export class IngredientBar {
  private readonly foodItemsApi = inject(FoodItemsApi);

  /** Raised with a finished line. The page owns the list; this component keeps none of it. */
  readonly added = output<Omit<IngredientLine, 'key'>>();

  private readonly foodInput = viewChild<ElementRef<HTMLInputElement>>('foodInput');

  protected readonly unitLabels = SERVING_UNIT_LABELS;

  protected readonly searchControl = new FormControl<string | FoodItem>('', { nonNullable: true });

  protected readonly food = signal<FoodItem | null>(null);
  /** GRAMS means grams; otherwise the id of the picked serving. */
  protected readonly servingId = signal<number>(GRAMS);
  protected readonly amount = signal<number | null>(null);

  /** Debounced search: the list is never loaded whole. */
  protected readonly options = toSignal(
    this.searchControl.valueChanges.pipe(
      startWith(''),
      map((value) => (typeof value === 'string' ? value : '')),
      debounceTime(250),
      distinctUntilChanged(),
      switchMap((term) =>
        this.foodItemsApi.search({ search: term }).pipe(
          map((page) => page.items),
          catchError(() => of([] as FoodItem[])),
        ),
      ),
    ),
    { initialValue: [] as FoodItem[] },
  );

  protected readonly servings = computed(() => this.food()?.servingSizes ?? []);

  /** Grams the line comes to. Servings are only a way of entering this. */
  protected readonly grams = computed(() => {
    const amount = this.amount();
    const food = this.food();
    if (!food || !amount || amount <= 0) return null;

    const servingId = this.servingId();
    if (servingId === GRAMS) return amount;

    const serving = food.servingSizes.find((s) => s.id === servingId);
    return serving ? serving.grams * amount : null;
  });

  protected readonly preview = computed(() => {
    const grams = this.grams();
    const food = this.food();
    if (!grams || !food) return null;

    const n = forGrams(food.nutrientsPer100g, grams);
    return {
      grams: Math.round(grams * 10) / 10,
      calories: Math.round(n.calories),
      proteinG: Math.round(n.proteinG * 10) / 10,
      carbsG: Math.round(n.carbsG * 10) / 10,
      fatG: Math.round(n.fatG * 10) / 10,
    };
  });

  /** Unit shown next to the amount box: grams, or what the chosen serving counts in. */
  protected readonly amountUnit = computed(() => {
    const servingId = this.servingId();
    if (servingId === GRAMS) return 'g';

    const serving = this.servings().find((s) => s.id === servingId);
    return serving ? this.unitLabels[serving.unit] : 'g';
  });

  protected readonly canAdd = computed(() => this.food() !== null && (this.grams() ?? 0) > 0);

  protected displayFood(value: FoodItem | string | null): string {
    return typeof value === 'string' ? value : (value?.name ?? '');
  }

  protected onFoodSelected(event: MatAutocompleteSelectedEvent): void {
    const food = event.option.value as FoodItem;
    this.food.set(food);

    // Start on the food's usual serving when it has one, so "3 közepes hagyma" is two clicks.
    const preferred = food.servingSizes.find((s) => s.isDefault) ?? food.servingSizes[0];
    this.servingId.set(preferred?.id ?? GRAMS);
    this.amount.set(preferred ? 1 : null);
  }

  protected onAmountInput(event: Event): void {
    const raw = (event.target as HTMLInputElement).value;
    const parsed = Number.parseFloat(raw.replace(',', '.'));
    this.amount.set(Number.isFinite(parsed) ? parsed : null);
  }

  protected add(): void {
    const food = this.food();
    const grams = this.grams();
    if (!food || !grams || grams <= 0) return;

    this.added.emit({
      foodItemId: food.id,
      name: food.name,
      amountLabel: this.buildAmountLabel(grams),
      grams,
      nutrients: forGrams(food.nutrientsPer100g, grams),
    });

    this.reset();
  }

  /**
   * "3 × közepes (540 g)" when a serving was picked, plain grams when it was typed. The unit is
   * left out next to a serving's own name, where it reads as noise ("3 × M db").
   */
  private buildAmountLabel(grams: number): string {
    const rounded = Math.round(grams * 10) / 10;
    const servingId = this.servingId();
    if (servingId === GRAMS) return `${rounded} g`;

    const serving = this.servings().find((s) => s.id === servingId);
    if (!serving) return `${rounded} g`;

    return `${this.amount()} × ${serving.name} (${rounded} g)`;
  }

  /** Clears the bar and puts the cursor back in the search box, ready for the next ingredient. */
  private reset(): void {
    this.food.set(null);
    this.servingId.set(GRAMS);
    this.amount.set(null);
    this.searchControl.setValue('');
    this.foodInput()?.nativeElement.focus();
  }
}
