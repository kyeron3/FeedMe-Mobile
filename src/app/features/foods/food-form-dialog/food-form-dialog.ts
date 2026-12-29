import { Component, computed, inject, signal } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FoodItemsApi } from '../../../core/api/food-items-api';
import { SERVING_UNIT_LABELS, SERVING_UNIT_ORDER } from '../../../core/api/labels';
import {
  FoodItem,
  SaveFoodItemRequest,
  SaveServingSizeRequest,
  ServingSize,
  ServingUnit,
} from '../../../core/api/models';

export interface FoodFormDialogData {
  /** The food being edited, or null to add a new one. */
  food: FoodItem | null;
  /** Categories already in use, offered as suggestions. Typing a new one is fine. */
  categories: readonly string[];
}

/** One row of the servings editor. The id is what tells an edited row from a new one. */
type ServingForm = FormGroup<{
  id: FormControl<number | null>;
  name: FormControl<string>;
  unit: FormControl<ServingUnit>;
  grams: FormControl<number>;
  isDefault: FormControl<boolean>;
}>;

/**
 * Add and edit a food. Everything is entered per 100 g, because that is what packaging and
 * nutrient tables state; the serving rows below it are conversions from that one truth, so a
 * food can later be logged as "1 rudi" without anyone having to remember what a rudi weighs.
 *
 * The dialog saves itself and closes with true, so the caller only has to reload its list.
 */
@Component({
  imports: [
    ReactiveFormsModule,
    MatAutocompleteModule,
    MatButtonModule,
    MatCheckboxModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    MatTooltipModule,
  ],
  selector: 'fm-food-form-dialog',
  styleUrl: './food-form-dialog.scss',
  templateUrl: './food-form-dialog.html',
})
export class FoodFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly foodItemsApi = inject(FoodItemsApi);
  private readonly dialogRef = inject(MatDialogRef<FoodFormDialog, boolean>);

  protected readonly data = inject<FoodFormDialogData>(MAT_DIALOG_DATA);

  protected readonly unitLabels = SERVING_UNIT_LABELS;
  protected readonly unitOrder = SERVING_UNIT_ORDER;

  protected readonly isEdit = this.data.food !== null;

  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(200)]],
    brand: ['', Validators.maxLength(120)],
    category: ['', Validators.maxLength(80)],
    barcode: ['', Validators.maxLength(64)],

    // Every value is per 100 g. Zero is a real answer, so these are required rather than optional.
    calories: [0, [Validators.required, Validators.min(0)]],
    proteinG: [0, [Validators.required, Validators.min(0)]],
    carbsG: [0, [Validators.required, Validators.min(0)]],
    sugarG: [0, [Validators.required, Validators.min(0)]],
    fatG: [0, [Validators.required, Validators.min(0)]],
    saturatedFatG: [0, [Validators.required, Validators.min(0)]],
    fiberG: [0, [Validators.required, Validators.min(0)]],
    sodiumMg: [0, [Validators.required, Validators.min(0)]],

    servings: this.fb.array<ServingForm>([]),
  });

  /** Mirrors the category box, so the suggestion list can filter as it is typed. */
  private readonly categoryTerm = signal('');

  protected readonly categoryOptions = computed(() => {
    const term = this.categoryTerm().trim().toLowerCase();
    if (!term) return [...this.data.categories];

    return this.data.categories.filter((category) => category.toLowerCase().includes(term));
  });

  constructor() {
    const food = this.data.food;

    if (food) {
      this.form.patchValue({
        name: food.name,
        brand: food.brand ?? '',
        category: food.category ?? '',
        barcode: food.barcode ?? '',
        ...food.nutrientsPer100g,
      });

      for (const serving of food.servingSizes) this.servings.push(this.servingGroup(serving));
    }

    this.categoryTerm.set(this.form.controls.category.value);
    this.form.controls.category.valueChanges.subscribe((value) => this.categoryTerm.set(value));
  }

  protected get servings(): FormArray<ServingForm> {
    return this.form.controls.servings;
  }

  protected addServing(): void {
    this.servings.push(this.servingGroup(null));
  }

  protected removeServing(index: number): void {
    this.servings.removeAt(index);
  }

  /**
   * At most one serving can be the default - saving rejects more. Ticking one here clears
   * the others, instead of letting an invalid form be submitted and bounced back.
   */
  protected onDefaultChange(index: number, checked: boolean): void {
    if (!checked) return;

    this.servings.controls.forEach((group, i) => {
      if (i !== index) group.controls.isDefault.setValue(false);
    });
  }

  /** What one of this serving comes to, so a wrong gram value shows up while it is typed. */
  protected servingCalories(index: number): number | null {
    const grams = this.servings.at(index).controls.grams.value;
    const per100 = this.form.controls.calories.value;
    if (!grams || grams <= 0) return null;

    return Math.round((per100 * grams) / 100);
  }

  protected save(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.saving()) return;

    const value = this.form.getRawValue();

    const request: SaveFoodItemRequest = {
      name: value.name.trim(),
      brand: blank(value.brand),
      barcode: blank(value.barcode),
      category: blank(value.category),
      nutrientsPer100g: {
        calories: value.calories,
        proteinG: value.proteinG,
        carbsG: value.carbsG,
        fatG: value.fatG,
        fiberG: value.fiberG,
        sugarG: value.sugarG,
        saturatedFatG: value.saturatedFatG,
        sodiumMg: value.sodiumMg,
      },
      // Sent in the order shown, which is the order they are stored in.
      servingSizes: value.servings.map((serving): SaveServingSizeRequest => ({
        id: serving.id,
        name: serving.name.trim(),
        unit: serving.unit,
        grams: serving.grams,
        isDefault: serving.isDefault,
      })),
    };

    const food = this.data.food;
    const saved = food
      ? this.foodItemsApi.update(food.id, request)
      : this.foodItemsApi.create(request);

    this.saving.set(true);
    this.error.set(null);

    saved.subscribe({
      next: () => this.dialogRef.close(true),
      error: (err) => {
        this.saving.set(false);
        this.error.set(err?.error?.detail ?? 'A mentés nem sikerült.');
      },
    });
  }

  private servingGroup(serving: ServingSize | null): ServingForm {
    return this.fb.nonNullable.group({
      id: this.fb.control<number | null>(serving?.id ?? null),
      name: [serving?.name ?? '', [Validators.required, Validators.maxLength(200)]],
      unit: [serving?.unit ?? ('Piece' as ServingUnit), Validators.required],
      grams: [serving?.grams ?? 0, [Validators.required, Validators.min(0.01)]],
      isDefault: [serving?.isDefault ?? false],
    });
  }
}

/** An untouched text box posts "", which the API should see as "not given". */
function blank(value: string): string | null {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}
