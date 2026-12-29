import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, inject, LOCALE_ID } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MEAL_LABELS, MEAL_ORDER } from '../../../core/api/labels';
import { DailySummary, MealType } from '../../../core/api/models';
import { fromIsoDate } from '../../../shared/dates';
import { entryAmountLabel } from '../../../shared/entry-labels';

export interface CopyDayDialogData {
  /** The day being copied from, as it stands right now. */
  source: DailySummary;
  /** The day it would land on. */
  to: string;
}

/**
 * Shows what a day copy is about to put on the day before anything is written, so the wrong day
 * picked in the calendar is caught here rather than found in the table afterwards.
 *
 * Closes with true when the copy is confirmed; anything else is a cancel. A source day with
 * nothing on it still opens the dialog, only to say so - the picker cannot tell which days are
 * empty, and a silent nothing would look like the button had not worked.
 */
@Component({
  imports: [DatePipe, DecimalPipe, MatButtonModule, MatDialogModule, MatIconModule],
  selector: 'fm-copy-day-dialog',
  styleUrl: './copy-day-dialog.scss',
  templateUrl: './copy-day-dialog.html',
})
export class CopyDayDialog {
  private readonly data = inject<CopyDayDialogData>(MAT_DIALOG_DATA);
  private readonly locale = inject(LOCALE_ID);

  protected readonly fromDate = fromIsoDate(this.data.source.date);
  protected readonly toDate = fromIsoDate(this.data.to);

  /** In the order the day is eaten, skipping the meals with nothing in them. */
  protected readonly groups: CopyGroup[] = MEAL_ORDER.flatMap((mealType) => {
    const meal = this.data.source.meals.find((m) => m.mealType === mealType);
    if (!meal?.entries.length) return [];

    return [
      {
        mealType,
        label: MEAL_LABELS[mealType],
        rows: meal.entries.map((entry) => ({
          name: entry.name,
          amount: entryAmountLabel(entry, this.locale),
          kcal: entry.nutrients.calories,
          planned: entry.isPlanned,
        })),
      },
    ];
  });

  protected readonly count = this.groups.reduce((total, group) => total + group.rows.length, 0);

  /** Kept apart, as on the day itself: a plan is not counted until it is ticked off. */
  protected readonly eatenKcal = this.data.source.consumed.calories;
  protected readonly plannedKcal = this.data.source.planned.calories;
  protected readonly hasPlanned = this.groups.some((group) =>
    group.rows.some((row) => row.planned),
  );
}

interface CopyGroup {
  mealType: MealType;
  label: string;
  rows: CopyRow[];
}

interface CopyRow {
  name: string;
  amount: string;
  kcal: number;
  planned: boolean;
}
