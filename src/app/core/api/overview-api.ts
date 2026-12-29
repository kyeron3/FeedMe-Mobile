import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { datesBetween } from '../../shared/dates';
import { sumNutrients } from '../../shared/nutrition';
import { calculateTargets } from '../domain/nutrition-targets';
import { round } from '../domain/rounding';
import { LocalStore } from '../store/local-store';
import { DayRecord, EntryRecord } from '../store/records';
import { entriesBetween } from './diary-entries';
import { DailyBalance } from './models';

/** The diary read across days - what the összesítő napló calendar draws a month from. */
@Service()
export class OverviewApi {
  private readonly store = inject(LocalStore);

  /**
   * A whole stretch of days at once, each with its TDEE beside what was eaten. Every day in the
   * range comes back, empty ones included.
   */
  getBalanceRange(from: string, to: string): Observable<DailyBalance[]> {
    return this.store.run(() => {
      const eaten = new Map<string, EntryRecord[]>();

      for (const entry of entriesBetween(this.store, from, to)) {
        if (entry.isPlanned) continue;
        eaten.set(entry.date, [...(eaten.get(entry.date) ?? []), entry]);
      }

      return datesBetween(from, to).map((date) => this.balance(date, eaten.get(date) ?? []));
    });
  }

  /** Leaves a day out of the week and month totals, or puts it back. Returns just that day. */
  setDayExcluded(date: string, excluded: boolean): Observable<DailyBalance> {
    return this.store.run(async () => {
      // A day nobody has touched has no record yet, and being skipped is reason enough for one.
      const day: DayRecord = {
        bmrKcal: null,
        neatKcal: 0,
        hitKcal: 0,
        targetProteinG: null,
        targetCarbsG: null,
        targetFatG: null,
        weightKg: null,
        referenceWeightKg: null,
        ...this.store.live('days', date),
        date,
        excludedFromTotals: excluded,
        modified: this.store.now(),
      };

      await this.store.commit({ days: [day] });

      const eaten = entriesBetween(this.store, date, date).filter((entry) => !entry.isPlanned);
      return this.balance(date, eaten);
    });
  }

  private balance(date: string, eaten: readonly EntryRecord[]): DailyBalance {
    const day = this.store.live('days', date);
    const profile = this.store.live('profile', 'profile');
    const targets = profile ? calculateTargets(profile, day, date) : null;
    const total = sumNutrients(eaten.map((entry) => entry.nutrients));

    return {
      date,
      tdee: targets?.tdee ?? null,
      targetCalories: targets?.targetCalories ?? null,
      consumedCalories: round(total.calories, 1),
      proteinG: round(total.proteinG, 1),
      carbsG: round(total.carbsG, 1),
      fatG: round(total.fatG, 1),
      entryCount: eaten.length,
      hasNeeds: day !== undefined,
      excludedFromTotals: day?.excludedFromTotals ?? false,
    };
  }
}
