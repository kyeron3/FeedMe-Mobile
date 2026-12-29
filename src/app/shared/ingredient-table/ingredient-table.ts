import { DecimalPipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Nutrients } from '../../core/api/models';
import { injectCompact } from '../compact';
import { IngredientLine } from '../ingredient-line';

const BASE_COLUMNS = ['name', 'amount', 'calories', 'protein', 'carbs', 'fat'];

/** On a phone the amount and the macros move under the name instead. */
const COMPACT_COLUMNS = ['name', 'calories'];

/**
 * What went into a dish, line by line, with the totals underneath. Used while the dish is being
 * assembled and again when one is read back from the log - the same table, so a saved cooking
 * looks exactly like it did on the way in.
 */
@Component({
  imports: [DecimalPipe, MatButtonModule, MatIconModule, MatTableModule, MatTooltipModule],
  selector: 'fm-ingredient-table',
  styleUrl: './ingredient-table.scss',
  templateUrl: './ingredient-table.html',
})
export class IngredientTable {
  readonly ingredients = input.required<IngredientLine[]>();
  readonly totals = input.required<Nutrients>();
  readonly totalGrams = input.required<number>();

  /** Off for a dish already cooked: its lines are history, not a list being edited. */
  readonly removable = input(true);

  readonly removed = output<number>();

  protected readonly compact = injectCompact();

  protected readonly columns = computed(() => {
    const columns = this.compact() ? COMPACT_COLUMNS : BASE_COLUMNS;
    return this.removable() ? [...columns, 'actions'] : columns;
  });
}
