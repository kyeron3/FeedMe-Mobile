import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { forGrams, scaleNutrients, sumNutrients, ZERO_NUTRIENTS } from '../../shared/nutrition';
import { calculateTargets } from '../domain/nutrition-targets';
import { recipePerServing, recipeTotal, recipeWeight } from '../domain/recipe-nutrition';
import { roundNutrients } from '../domain/rounding';
import { conflict, invalid, notFound, requireRange } from '../store/local-error';
import { LocalStore, newId } from '../store/local-store';
import { DayRecord, EntryRecord } from '../store/records';
import { entriesBetween, toEntry } from './diary-entries';
import { MEAL_ORDER } from './labels';
import {
  CreateDiaryEntryRequest,
  DailySummary,
  DailyWeight,
  DiaryEntry,
  Nutrients,
  SaveDailyNeedsRequest,
} from './models';

/** What an entry was made of: which food or dish, how much, and what that comes to. */
type EntrySource = Pick<
  EntryRecord,
  | 'foodItemId'
  | 'recipeId'
  | 'quantityGrams'
  | 'servingSizeId'
  | 'servingCount'
  | 'servings'
  | 'name'
  | 'nutrients'
>;

/** One day of the diary at a time. Reading across days is OverviewApi's job. */
@Service()
export class DiaryApi {
  private readonly store = inject(LocalStore);

  /** Targets, totals, remaining and the entries grouped by meal - everything the day view needs. */
  getDay(date: string): Observable<DailySummary> {
    return this.store.run(() => this.readDay(date));
  }

  create(request: CreateDiaryEntryRequest): Observable<DiaryEntry> {
    return this.store.run(async () => {
      const now = this.store.now();

      const entry: EntryRecord = {
        id: newId(),
        date: request.date,
        mealType: request.mealType,
        ...this.sourceOf(request),
        isPlanned: request.isPlanned ?? false,
        created: now,
        modified: now,
      };

      await this.store.commit({ entries: [entry], days: this.stampedDay(request.date, now) });
      return toEntry(this.store, entry);
    });
  }

  /** Returns the whole day: the targets and what is left of them move with it. */
  saveNeeds(request: SaveDailyNeedsRequest): Observable<DailySummary> {
    return this.store.run(async () => {
      requireRange('BMR', request.bmrKcal, 500, 10000);
      requireRange('NEAT', request.neatKcal, 0, 20000);
      requireRange('HIT', request.hitKcal, 0, 20000);
      requireRange('Testsúly', request.weightKg, 20, 500);
      requireRange('Fehérjecél', request.targetProteinG, 0, 1000);
      requireRange('Szénhidrátcél', request.targetCarbsG, 0, 2000);
      requireRange('Zsírcél', request.targetFatG, 0, 1000);

      const modified = this.store.now();
      const before = this.dayOrNew(request.date);
      const weightChanged = before.weightKg !== request.weightKg;

      const day = this.stamp({ ...before, ...request, modified });

      await this.store.commit({
        days: [day],
        profile: weightChanged ? this.profileFollowing(day) : [],
      });

      return this.readDay(request.date);
    });
  }

  /**
   * Repeats a day's food on another day, entries only. The figures are copied as they stand, so
   * the repeat comes to the same total even if a food was edited since. Refuses a day in use.
   */
  copyDay(from: string, to: string): Observable<DailySummary> {
    return this.store.run(async () => {
      if (from === to) throw invalid('Egy nap nem másolható saját magára.');

      if (entriesBetween(this.store, to, to).length > 0)
        throw conflict('Erre a napra már van rögzített étel.');

      const source = entriesBetween(this.store, from, from);
      if (source.length === 0) throw notFound('A kiválasztott napon nincs rögzített étel.');

      const now = this.store.now();
      const copies = source.map((entry) => ({
        ...entry,
        id: newId(),
        date: to,
        created: this.store.now(),
        modified: now,
      }));

      await this.store.commit({ entries: copies, days: this.stampedDay(to, now) });
      return this.readDay(to);
    });
  }

  /**
   * Ticks a planned entry off as eaten, or puts it back to planned. The entry's figures stay as
   * they were planned - only whether they count changes.
   */
  setPlanned(id: number, isPlanned: boolean): Observable<DiaryEntry> {
    return this.store.run(async () => {
      const entry = { ...this.requireEntry(id), isPlanned, modified: this.store.now() };

      await this.store.commit({ entries: [entry] });
      return toEntry(this.store, entry);
    });
  }

  delete(id: number): Observable<void> {
    return this.store.run(async () => {
      const entry = this.requireEntry(id);
      await this.store.commit({
        entries: [{ ...entry, modified: this.store.now(), deleted: true }],
      });
    });
  }

  private requireEntry(id: number): EntryRecord {
    const entry = this.store.live('entries', id);
    if (!entry) throw notFound('Ez a bejegyzés már nincs meg.');
    return entry;
  }

  private readDay(date: string): DailySummary {
    const entries = entriesBetween(this.store, date, date);
    const day = this.store.live('days', date);
    const profile = this.store.live('profile', 'profile');
    const targets = profile ? calculateTargets(profile, day, date) : null;

    const consumed = totalOf(entries, false);

    // Only the four macros have a target to count down from; the rest stay at zero.
    const remaining: Nutrients = targets
      ? {
          ...ZERO_NUTRIENTS,
          calories: targets.targetCalories - consumed.calories,
          proteinG: targets.proteinG - consumed.proteinG,
          carbsG: targets.carbsG - consumed.carbsG,
          fatG: targets.fatG - consumed.fatG,
        }
      : ZERO_NUTRIENTS;

    return {
      date,
      targets,
      bmrKcal: day?.bmrKcal ?? null,
      neatKcal: day?.neatKcal ?? 0,
      hitKcal: day?.hitKcal ?? 0,
      targetProteinG: day?.targetProteinG ?? null,
      targetCarbsG: day?.targetCarbsG ?? null,
      targetFatG: day?.targetFatG ?? null,
      weightKg: day?.weightKg ?? null,
      previousWeight: this.weightBefore(date),
      consumed: roundNutrients(consumed),
      remaining: roundNutrients(remaining),
      planned: roundNutrients(totalOf(entries, true)),
      meals: MEAL_ORDER.map((mealType) => {
        const ofMeal = entries.filter((entry) => entry.mealType === mealType);

        return {
          mealType,
          totals: roundNutrients(totalOf(ofMeal, false)),
          entries: ofMeal.map((entry) => toEntry(this.store, entry)),
        };
      }),
    };
  }

  private weightBefore(date: string): DailyWeight | null {
    const last = this.latestWeighed((day) => day.date < date);
    return last ? { date: last.date, kg: last.weightKg! } : null;
  }

  private latestWeighed(filter: (day: DayRecord) => boolean): DayRecord | undefined {
    return this.store
      .all('days')
      .filter((day) => day.weightKg !== null && filter(day))
      .sort((a, b) => b.date.localeCompare(a.date))[0];
  }

  private sourceOf(request: CreateDiaryEntryRequest): EntrySource {
    if (!request.foodItemId === !request.recipeId)
      throw invalid('Egy ételt vagy egy receptet kell kiválasztani.');

    return request.foodItemId ? this.fromFood(request) : this.fromRecipe(request);
  }

  private fromFood(request: CreateDiaryEntryRequest): EntrySource {
    const food = this.store.live('foods', request.foodItemId!);
    if (!food) throw notFound('Ez az étel már nincs meg.');

    let grams = request.quantityGrams;
    const serving = request.servingSizeId
      ? food.servingSizes.find((size) => size.id === request.servingSizeId)
      : undefined;

    if (request.servingSizeId) {
      if (!serving) throw notFound('Ez az adag már nincs meg ennél az ételnél.');

      requireAmount('Darabszám', request.servingCount, 1000);
      grams = serving.grams * request.servingCount!;
    }

    requireAmount('Mennyiség', grams, 100000);

    return {
      foodItemId: food.id,
      recipeId: null,
      quantityGrams: grams!,
      servingSizeId: serving?.id ?? null,
      servingCount: serving ? request.servingCount! : null,
      servings: null,
      name: food.name,
      nutrients: forGrams(food.nutrientsPer100g, grams!),
    };
  }

  private fromRecipe(request: CreateDiaryEntryRequest): EntrySource {
    const recipe = this.store.live('recipes', request.recipeId!);
    if (!recipe) throw notFound('Ez a recept már nincs meg.');

    const foods = (id: number) => this.store.find('foods', id);
    const source = {
      foodItemId: null,
      recipeId: recipe.id,
      servingSizeId: null,
      servingCount: null,
      name: recipe.name,
    };

    if (request.servings) {
      requireAmount('Adag', request.servings, 100);

      return {
        ...source,
        quantityGrams: null,
        servings: request.servings,
        nutrients: scaleNutrients(recipePerServing(recipe, foods), request.servings),
      };
    }

    // Weighed instead. Measured against the raw weight, so a dish that cooked down is denser than
    // this assumes - portions are the more honest measure.
    const weight = recipeWeight(recipe);
    if (weight <= 0) throw conflict('Ennek a receptnek nincs súlya, csak adagban naplózható.');

    requireAmount('Mennyiség', request.quantityGrams, 100000);

    return {
      ...source,
      quantityGrams: request.quantityGrams!,
      servings: null,
      nutrients: scaleNutrients(recipeTotal(recipe, foods), request.quantityGrams! / weight),
    };
  }

  private dayOrNew(date: string): DayRecord {
    return (
      this.store.live('days', date) ?? {
        date,
        bmrKcal: null,
        neatKcal: 0,
        hitKcal: 0,
        targetProteinG: null,
        targetCarbsG: null,
        targetFatG: null,
        weightKg: null,
        referenceWeightKg: null,
        excludedFromTotals: false,
        modified: 0,
      }
    );
  }

  /**
   * The day with the weight it is calculated from written on it: this morning's if there is one,
   * else whatever it already had, else the profile's. Written down so that losing weight later
   * does not rewrite what an old day burned.
   */
  private stamp(day: DayRecord): DayRecord {
    const referenceWeightKg =
      day.weightKg ??
      day.referenceWeightKg ??
      this.store.live('profile', 'profile')?.weightKg ??
      null;

    return { ...day, referenceWeightKg };
  }

  /** The day to write along with its first meal. Nothing to write once it carries a weight. */
  private stampedDay(date: string, modified: number): DayRecord[] {
    const day = this.dayOrNew(date);
    return day.referenceWeightKg === null ? [this.stamp({ ...day, modified })] : [];
  }

  /**
   * The profile moved to the most recent weighing, `day` included. Empty when it already agrees or
   * nothing was ever measured: clearing a day never takes the standing weight away.
   */
  private profileFollowing(day: DayRecord) {
    const profile = this.store.live('profile', 'profile');
    if (!profile) return [];

    const other = this.latestWeighed((candidate) => candidate.date !== day.date);
    const latest = day.weightKg !== null && (!other || day.date > other.date) ? day : other;

    return latest && latest.weightKg !== profile.weightKg
      ? [{ ...profile, weightKg: latest.weightKg!, modified: day.modified }]
      : [];
  }
}

function totalOf(entries: readonly EntryRecord[], planned: boolean): Nutrients {
  return sumNutrients(
    entries.filter((entry) => entry.isPlanned === planned).map((entry) => entry.nutrients),
  );
}

function requireAmount(label: string, value: number | undefined, max: number): void {
  if (value === undefined) throw invalid(`${label}: hiányzik.`);
  requireRange(label, value, 0.01, max);
}
