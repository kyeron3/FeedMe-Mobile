import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { Recipe } from '../../core/api/models';
import { ConfirmDialog, ConfirmDialogData } from '../../shared/confirm-dialog/confirm-dialog';
import { remembered } from '../../shared/remembered';
import { sumNutrients } from '../../shared/nutrition';
import { IngredientLine } from '../../shared/ingredient-line';
import { IngredientBar } from '../../shared/ingredient-bar/ingredient-bar';
import { IngredientTable } from '../../shared/ingredient-table/ingredient-table';
import { SaveRecipeDialog, SaveRecipeDialogData } from './save-recipe-dialog/save-recipe-dialog';

/**
 * Building a dish: add the ingredients one by one, then save the pot as a recipe divided into
 * portions. From then on the diary can log a share of it without re-entering anything.
 *
 * The list is held here and saved in one piece at the end - there is never a half-saved recipe,
 * so abandoning a dish costs nothing and leaves nothing behind.
 */
@Component({
  imports: [
    DecimalPipe,
    MatButtonModule,
    MatIconModule,
    IngredientBar,
    IngredientTable,
    RouterLink,
  ],
  selector: 'fm-cooking',
  styleUrl: './cooking.scss',
  templateUrl: './cooking.html',
})
export class Cooking {
  private readonly dialog = inject(MatDialog);

  /** Remembered on the device, so the pot is still there after the phone was put down. */
  protected readonly ingredients = remembered<IngredientLine[]>('pot', []);

  /** Names the recipe that was just saved, so the page can confirm where it went. */
  protected readonly saved = signal<Recipe | null>(null);

  /** Only ever increments, so a removed row's key is never handed to a later one. */
  private nextKey = Math.max(0, ...this.ingredients().map((line) => line.key)) + 1;

  protected readonly totals = computed(() =>
    sumNutrients(this.ingredients().map((i) => i.nutrients)),
  );

  protected readonly totalGrams = computed(() =>
    this.ingredients().reduce((sum, i) => sum + i.grams, 0),
  );

  protected readonly isEmpty = computed(() => this.ingredients().length === 0);

  protected add(line: Omit<IngredientLine, 'key'>): void {
    this.saved.set(null);
    this.ingredients.update((list) => [...list, { ...line, key: this.nextKey++ }]);
  }

  protected remove(key: number): void {
    this.ingredients.update((list) => list.filter((line) => line.key !== key));
  }

  protected openSave(): void {
    if (this.isEmpty()) return;

    const data: SaveRecipeDialogData = {
      ingredients: this.ingredients(),
      totals: this.totals(),
      totalGrams: this.totalGrams(),
    };

    this.dialog
      .open(SaveRecipeDialog, { data, width: '620px', maxWidth: '95vw' })
      .afterClosed()
      .subscribe((recipe: Recipe | undefined) => {
        if (!recipe) return;

        // Clearing is the point: the pot is done, and the next dish starts from an empty table.
        this.ingredients.set([]);
        this.saved.set(recipe);
      });
  }

  /** Asks first: the list is not a saved recipe yet, so discarding it cannot be undone. */
  protected confirmClear(): void {
    const data: ConfirmDialogData = {
      title: 'Eldobod a hozzávalókat?',
      message: `${this.ingredients().length} tétel törlődik. Ez nem visszavonható.`,
      confirmLabel: 'Eldobás',
      destructive: true,
    };

    this.dialog
      .open(ConfirmDialog, { data, width: '420px' })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed === true) this.ingredients.set([]);
      });
  }
}
