import { Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FoodItemsApi } from '../../../core/api/food-items-api';
import { FoodCategory } from '../../../core/api/models';

export interface CategoryFormDialogData {
  /** What already exists, so a clash is caught before the request rather than by a 409. */
  existing: readonly FoodCategory[];
}

/**
 * Names a new category. Nothing else to fill in - a category is a name and the foods that end up
 * under it, and those are assigned from the food's own form.
 *
 * Closes with the created category, or with undefined when cancelled.
 */
@Component({
  imports: [MatButtonModule, MatDialogModule, MatFormFieldModule, MatInputModule],
  selector: 'fm-category-form-dialog',
  styleUrl: './category-form-dialog.scss',
  templateUrl: './category-form-dialog.html',
})
export class CategoryFormDialog {
  private readonly foodItemsApi = inject(FoodItemsApi);
  private readonly dialogRef = inject(MatDialogRef<CategoryFormDialog>);
  private readonly data = inject<CategoryFormDialogData>(MAT_DIALOG_DATA);

  protected readonly name = signal('');
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);

  /** Matched the way saving matches it, so the two never disagree about what is a duplicate. */
  protected readonly duplicate = computed(() => {
    const trimmed = this.name().trim().toLocaleLowerCase('hu');
    if (!trimmed) return false;

    return this.data.existing.some((c) => c.name.toLocaleLowerCase('hu') === trimmed);
  });

  protected readonly canSave = computed(
    () => this.name().trim().length > 0 && !this.duplicate() && !this.saving(),
  );

  protected onNameInput(event: Event): void {
    this.name.set((event.target as HTMLInputElement).value);
    this.error.set(null);
  }

  protected save(): void {
    if (!this.canSave()) return;

    this.saving.set(true);
    this.error.set(null);

    this.foodItemsApi.createCategory(this.name().trim()).subscribe({
      next: (category) => this.dialogRef.close(category),
      error: (err) => {
        this.saving.set(false);
        this.error.set(err?.error?.detail ?? 'A kategória mentése nem sikerült.');
      },
    });
  }
}
