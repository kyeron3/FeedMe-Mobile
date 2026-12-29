import {
  Component,
  computed,
  effect,
  inject,
  input,
  LOCALE_ID,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { DecimalPipe, formatNumber, NgClass } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MEAL_LABELS, MEAL_ORDER } from '../../../core/api/labels';
import { MealGroup, Nutrients } from '../../../core/api/models';
import { ConfirmDialog, ConfirmDialogData } from '../../../shared/confirm-dialog/confirm-dialog';
import { injectCompact } from '../../../shared/compact';
import { entryAmountLabel } from '../../../shared/entry-labels';

/** One flattened diary line. Kept flat so sorting works without a custom accessor per column. */
interface DiaryRow {
  id: number;
  meal: string;
  /** Index in MEAL_ORDER, so sorting follows the order of the day rather than the alphabet. */
  mealIndex: number;
  name: string;
  /** Which meal tint the row gets. A class, not a colour: the palette stays in CSS. */
  mealClass: string;
  amountLabel: string;
  grams: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  /** Planned, not yet eaten - listed, but not in the footer totals. */
  planned: boolean;
}

/** A row ticked off as eaten, or put back to planned. */
export interface EatenChange {
  id: number;
  eaten: boolean;
}

@Component({
  imports: [
    DecimalPipe,
    FormsModule,
    NgClass,
    MatButtonModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSortModule,
    MatTableModule,
    MatTooltipModule,
  ],
  selector: 'fm-diary-table',
  styleUrl: './diary-table.scss',
  templateUrl: './diary-table.html',
})
export class DiaryTable {
  private readonly dialog = inject(MatDialog);
  private readonly locale = inject(LOCALE_ID);

  readonly meals = input.required<MealGroup[]>();
  readonly consumed = input.required<Nutrients>();

  /** Only raised once the user has confirmed - the page can delete without asking again. */
  readonly deleted = output<number>();

  /**
   * The same, for the clear button. Separate from `deleted` so the page can re-read the day
   * once at the end rather than after every row it removes.
   */
  readonly deletedMany = output<number[]>();

  /** The tick box was clicked. The page saves it and re-reads the day, totals and all. */
  readonly eatenChanged = output<EatenChange>();

  private readonly sort = viewChild(MatSort);

  protected readonly compact = injectCompact();

  /** On a phone the meal, the amount and the macros move under the name instead. */
  protected readonly columns = computed(() =>
    this.compact()
      ? ['eaten', 'name', 'calories', 'actions']
      : ['eaten', 'meal', 'name', 'amount', 'calories', 'protein', 'carbs', 'fat', 'actions'],
  );

  protected readonly filter = signal('');
  protected readonly dataSource = new MatTableDataSource<DiaryRow>([]);

  protected readonly rows = computed<DiaryRow[]>(() =>
    this.meals().flatMap((group) =>
      group.entries.map((entry) => ({
        id: entry.id,
        meal: MEAL_LABELS[group.mealType],
        mealIndex: MEAL_ORDER.indexOf(group.mealType),
        mealClass: `meal-${group.mealType.toLowerCase()}`,
        name: entry.name,
        amountLabel: entryAmountLabel(entry, this.locale),
        grams: entry.quantityGrams ?? 0,
        calories: entry.nutrients.calories,
        proteinG: entry.nutrients.proteinG,
        carbsG: entry.nutrients.carbsG,
        fatG: entry.nutrients.fatG,
        planned: entry.isPlanned,
      })),
    ),
  );

  protected readonly isEmpty = computed(() => this.rows().length === 0);

  /**
   * The footer sums what was eaten. With planned rows on screen above it, a bare "Összesen"
   * would read as the sum of every line, so it says which lines it means.
   */
  protected readonly totalsLabel = computed(() =>
    this.rows().some((row) => row.planned) ? 'Megevett összesen' : 'Összesen',
  );

  protected readonly isFiltered = computed(() => this.filter().trim().length > 0);

  /**
   * The rows the table is actually showing. What the clear button acts on: offering to delete
   * lines that a filter is hiding would be a trap, so only what is on screen goes.
   */
  protected readonly visibleRows = computed(() => {
    const term = this.filter().trim().toLowerCase();
    const rows = this.rows();

    return term ? rows.filter((row) => matchesFilter(row, term)) : rows;
  });

  /** Says which rows it means, so the button next to a narrowed table cannot mislead. */
  protected readonly clearLabel = computed(() =>
    this.isFiltered() ? `Szűrt sorok törlése (${this.visibleRows().length})` : 'Minden sor törlése',
  );

  constructor() {
    this.dataSource.filterPredicate = matchesFilter;

    this.dataSource.sortingDataAccessor = (row, column) =>
      column === 'meal' ? row.mealIndex : (row[column as keyof DiaryRow] as string | number);

    effect(() => {
      this.dataSource.data = this.rows();
    });

    effect(() => {
      this.dataSource.filter = this.filter().trim().toLowerCase();
    });

    effect(() => {
      const sort = this.sort();
      if (sort) this.dataSource.sort = sort;
    });
  }

  protected onFilterInput(event: Event): void {
    this.filter.set((event.target as HTMLInputElement).value);
  }

  /**
   * Names the row in the question, so it is obvious which line is about to go - the table can
   * hold several entries for the same food on one day.
   */
  protected confirmDelete(row: DiaryRow): void {
    const data: ConfirmDialogData = {
      title: 'Törlöd ezt a bejegyzést?',
      message: `${row.meal} · ${row.name} — ${row.amountLabel}`,
      confirmLabel: 'Törlés',
      destructive: true,
    };

    this.dialog
      .open(ConfirmDialog, { data, width: '420px' })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed === true) this.deleted.emit(row.id);
      });
  }

  /**
   * Empties the table in one go. Spells out how much is going and what it was worth: a day is
   * a dozen lines of typing, and nothing here brings it back.
   */
  protected confirmDeleteVisible(): void {
    const rows = this.visibleRows();
    if (rows.length === 0) return;

    const calories = rows.reduce((total, row) => total + row.calories, 0);

    const data: ConfirmDialogData = {
      title: this.isFiltered() ? 'Törlöd a szűrt sorokat?' : 'Törlöd a nap összes bejegyzését?',
      message:
        `${rows.length} bejegyzés törlődik, összesen ${formatNumber(calories, this.locale, '1.0-0')} kcal. ` +
        'Ez nem visszavonható.',
      confirmLabel: 'Törlés',
      destructive: true,
    };

    this.dialog
      .open(ConfirmDialog, { data, width: '440px' })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed === true) this.deletedMany.emit(rows.map((row) => row.id));
      });
  }
}

/**
 * What the filter box matches on. Only the name and the meal: the numeric columns would produce
 * surprising hits the moment someone types a digit.
 */
function matchesFilter(row: DiaryRow, term: string): boolean {
  return `${row.name} ${row.meal}`.toLowerCase().includes(term);
}
