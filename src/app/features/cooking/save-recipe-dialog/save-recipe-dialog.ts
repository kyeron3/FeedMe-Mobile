import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { RecipesApi } from '../../../core/api/recipes-api';
import { Nutrients, Recipe, SaveRecipeRequest } from '../../../core/api/models';
import { scaleNutrients } from '../../../shared/nutrition';
import { IngredientLine } from '../../../shared/ingredient-line';

export interface SaveRecipeDialogData {
  ingredients: readonly IngredientLine[];
  totals: Nutrients;
  totalGrams: number;
}

/**
 * Names the dish and asks how many equal portions it was divided into. That count is the whole
 * point of saving: it turns one pot of food into a unit the diary can log a share of.
 *
 * Saves itself and closes with the created recipe, so the page only has to report it.
 */
@Component({
  imports: [
    DecimalPipe,
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
  ],
  selector: 'fm-save-recipe-dialog',
  styleUrl: './save-recipe-dialog.scss',
  templateUrl: './save-recipe-dialog.html',
})
export class SaveRecipeDialog {
  private readonly fb = inject(FormBuilder);
  private readonly recipesApi = inject(RecipesApi);
  private readonly dialogRef = inject(MatDialogRef<SaveRecipeDialog, Recipe>);

  protected readonly data = inject<SaveRecipeDialogData>(MAT_DIALOG_DATA);

  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(200)]],
    servings: [4, [Validators.required, Validators.min(1), Validators.max(100)]],
  });

  private readonly servings = toSignal(this.form.controls.servings.valueChanges, {
    initialValue: this.form.controls.servings.value,
  });

  /** What one portion comes to. This is the figure the diary will log a multiple of. */
  protected readonly perServing = computed(() => {
    const servings = this.servings();
    if (!servings || servings < 1) return null;

    const n = scaleNutrients(this.data.totals, 1 / servings);
    return {
      grams: Math.round(this.data.totalGrams / servings),
      calories: Math.round(n.calories),
      proteinG: Math.round(n.proteinG * 10) / 10,
      carbsG: Math.round(n.carbsG * 10) / 10,
      fatG: Math.round(n.fatG * 10) / 10,
    };
  });

  protected save(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.saving()) return;

    const value = this.form.getRawValue();

    const request: SaveRecipeRequest = {
      name: value.name.trim(),
      servings: value.servings,
      // Only the grams are saved: a serving was a way of typing them, and the amount is settled
      // by the time a line reaches the table.
      ingredients: this.data.ingredients.map((line, index) => ({
        foodItemId: line.foodItemId,
        quantityGrams: line.grams,
        sortOrder: index,
      })),
    };

    this.saving.set(true);
    this.error.set(null);

    this.recipesApi.create(request).subscribe({
      next: (recipe) => this.dialogRef.close(recipe),
      error: (err) => {
        this.saving.set(false);
        this.error.set(err?.error?.detail ?? 'A recept mentése nem sikerült.');
      },
    });
  }
}
