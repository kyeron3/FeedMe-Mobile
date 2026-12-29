import { DecimalPipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FoodItem } from '../../../core/api/models';
import { injectCompact } from '../../../shared/compact';
import { CatalogueRow } from '../catalogue-row';

/**
 * The catalogue as a table: raw foods and saved dishes side by side, both stated per 100 g.
 * Purely a view - the page above it owns the data, builds the rows and does the loading, so
 * searching and paging stay in one place.
 */
@Component({
  imports: [DecimalPipe, MatButtonModule, MatIconModule, MatTableModule, MatTooltipModule],
  selector: 'fm-catalogue-table',
  styleUrl: './catalogue-table.scss',
  templateUrl: './catalogue-table.html',
})
export class CatalogueTable {
  readonly rows = input.required<CatalogueRow[]>();

  readonly edit = output<FoodItem>();
  readonly remove = output<FoodItem>();

  protected readonly compact = injectCompact();

  /** On a phone the category and the macros move under the name instead. */
  protected readonly columns = computed(() =>
    this.compact()
      ? ['name', 'calories', 'actions']
      : ['name', 'category', 'calories', 'protein', 'carbs', 'fat', 'servings', 'actions'],
  );
}
