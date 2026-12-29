import { Clipboard } from '@angular/cdk/clipboard';
import { DecimalPipe, formatDate, formatNumber } from '@angular/common';
import { Component, computed, effect, inject, LOCALE_ID, signal, untracked } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { MEAL_LABELS, SERVING_UNIT_LABELS } from '../../core/api/labels';
import { ShoppingDay, ShoppingItem, ShoppingList } from '../../core/api/models';
import { ShoppingApi } from '../../core/api/shopping-api';
import { onArrivals } from '../../core/store/on-arrivals';
import { addDays, fromIsoDate, toIsoDate, today } from '../../shared/dates';
import { remembered } from '../../shared/remembered';
import { entryAmountLabel } from '../../shared/entry-labels';

/** How many days are on screen at once. Five fit side by side without the cards getting cramped. */
const VISIBLE_DAYS = 5;

/** Where a food with no category is filed. Last in the list, after every named category. */
const NO_CATEGORY = 'Egyéb';

/** One line on a day card: what the diary row says, in short. */
interface CardLine {
  mealClass: string;
  meal: string;
  name: string;
  amount: string;
  planned: boolean;
}

interface DayCard {
  date: string;
  weekday: string;
  dateLabel: string;
  isToday: boolean;
  selected: boolean;
  lines: CardLine[];
  plannedCount: number;
  plannedCalories: number;
}

/** One line of the finished list, with its amounts already worded. */
interface ListLine {
  id: number;
  name: string;
  amount: string;
  /** "≈ 5 db (közepes)" - null for a food that is only ever weighed. */
  count: string | null;
  usedFor: string;
  ticked: boolean;
}

interface ListGroup {
  category: string;
  lines: ListLine[];
}

/** What was crossed off, and the days whose list it was crossed off on. */
interface CrossedOff {
  days: string;
  foods: number[];
}

/** The list without the item if it was there, with it if it was not. */
function toggled<T>(items: readonly T[], item: T): T[] {
  return items.includes(item) ? items.filter((other) => other !== item) : [...items, item];
}

@Component({
  imports: [
    DecimalPipe,
    MatButtonModule,
    MatCheckboxModule,
    MatIconModule,
    MatProgressBarModule,
    MatTooltipModule,
    RouterLink,
  ],
  selector: 'fm-shopping',
  styleUrl: './shopping.scss',
  templateUrl: './shopping.html',
})
export class Shopping {
  private readonly api = inject(ShoppingApi);
  private readonly clipboard = inject(Clipboard);
  private readonly locale = inject(LOCALE_ID);

  /** The first day on screen. Starts on today - shopping is for what is still to come. */
  protected readonly start = signal(today());

  protected readonly days = signal<ShoppingDay[] | null>(null);

  /**
   * The days picked for the list. Kept apart from what is on screen, so paging the cards on to
   * the weekend does not drop the weekdays already picked. Remembered, like the ticks below: the
   * phone goes in and out of the pocket all the way round the shop.
   */
  private readonly picked = remembered<string[]>('shopping.days', []);

  protected readonly selected = computed<ReadonlySet<string>>(() => new Set(this.picked()));

  protected readonly list = signal<ShoppingList | null>(null);

  /**
   * Foods crossed off while walking the aisles, with the days they were crossed off for. A
   * different set of days is a different list, so ticks made for another one do not count.
   */
  private readonly crossedOff = remembered<CrossedOff>('shopping.ticked', { days: '', foods: [] });

  protected readonly ticked = computed<ReadonlySet<number>>(() => {
    const { days, foods } = this.crossedOff();
    return new Set(days === this.selectionKey() ? foods : []);
  });

  protected readonly loadingDays = signal(false);
  protected readonly loadingList = signal(false);
  protected readonly copied = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly isAtToday = computed(() => this.start() === today());

  /** "nov. 23. – nov. 27." - the span the arrows are moving. */
  protected readonly rangeLabel = computed(() => {
    const first = fromIsoDate(this.start());
    return `${this.shortDate(first)} – ${this.shortDate(addDays(first, VISIBLE_DAYS - 1))}`;
  });

  protected readonly cards = computed<DayCard[]>(() => {
    const days = this.days() ?? [];
    const selected = this.selected();
    const now = today();

    return days.map((day) => {
      const planned = day.entries.filter((entry) => entry.isPlanned);

      return {
        date: day.date,
        weekday: formatDate(fromIsoDate(day.date), 'EEEE', this.locale),
        dateLabel: this.shortDate(fromIsoDate(day.date)),
        isToday: day.date === now,
        selected: selected.has(day.date),
        lines: day.entries.map((entry) => ({
          mealClass: `meal-${entry.mealType.toLowerCase()}`,
          meal: MEAL_LABELS[entry.mealType],
          name: entry.name,
          amount: entryAmountLabel(entry, this.locale),
          planned: entry.isPlanned,
        })),
        plannedCount: planned.length,
        plannedCalories: planned.reduce((total, entry) => total + entry.nutrients.calories, 0),
      };
    });
  });

  /** The picked days in order, worded for the list's heading. */
  protected readonly selectedLabel = computed(() =>
    [...this.selected()]
      .sort()
      .map((date) => this.shortDate(fromIsoDate(date)))
      .join(', '),
  );

  /**
   * The list grouped the way a shop is walked: by category, in Hungarian alphabetical order, with
   * the uncategorised leftovers last.
   */
  protected readonly groups = computed<ListGroup[]>(() => {
    const list = this.list();
    if (!list) return [];

    const ticked = this.ticked();
    const byCategory = new Map<string, ListLine[]>();

    for (const item of list.items) {
      const category = item.category?.trim() || NO_CATEGORY;
      const lines = byCategory.get(category) ?? [];

      lines.push({
        id: item.foodItemId,
        name: item.name,
        amount: this.gramsLabel(item.grams),
        count: this.countLabel(item),
        usedFor: usedForLabel(item),
        ticked: ticked.has(item.foodItemId),
      });

      byCategory.set(category, lines);
    }

    return [...byCategory.entries()]
      .sort(([a], [b]) =>
        a === NO_CATEGORY ? 1 : b === NO_CATEGORY ? -1 : a.localeCompare(b, 'hu'),
      )
      .map(([category, lines]) => ({
        category,
        lines: lines.sort((a, b) => a.name.localeCompare(b.name, 'hu')),
      }));
  });

  protected readonly itemCount = computed(() => this.list()?.items.length ?? 0);
  protected readonly tickedCount = computed(
    () => this.list()?.items.filter((item) => this.ticked().has(item.foodItemId)).length ?? 0,
  );

  /** The picked days as one value, to tell one list from another. */
  private readonly selectionKey = computed(() => [...this.selected()].sort().join(','));

  constructor() {
    // Days remembered from last time that have since passed: nothing is bought for those.
    this.picked.update((dates) => dates.filter((date) => date >= today()));

    // The cards follow the arrows.
    effect(() => {
      const start = this.start();
      untracked(() => this.loadDays(start));
    });

    // The list follows the picked days. Re-asked on every change rather than patched, because a
    // dish spread over two days adds up differently from either day on its own.
    const loadPicked = () => {
      const dates = [...this.selected()].sort();

      untracked(() => {
        if (dates.length === 0) {
          this.list.set(null);
          return;
        }

        this.loadList(dates);
      });
    };

    effect(loadPicked);
    onArrivals(() => {
      this.loadDays(this.start());
      loadPicked();
    });
  }

  protected shift(days: number): void {
    this.start.set(toIsoDate(addDays(fromIsoDate(this.start()), days)));
  }

  protected goToToday(): void {
    this.start.set(today());
  }

  protected toggleDay(date: string): void {
    this.picked.update((dates) => toggled(dates, date));
  }

  /**
   * Picks every day on screen that has something planned on it. Days with nothing to buy are left
   * out, so the heading of the list does not name days that add nothing to it.
   */
  protected selectVisible(): void {
    const withPlans = this.cards()
      .filter((card) => card.plannedCount > 0)
      .map((card) => card.date);

    this.picked.update((dates) => [...new Set([...dates, ...withPlans])]);
  }

  protected clearSelection(): void {
    this.picked.set([]);
  }

  protected toggleTicked(id: number): void {
    this.crossedOff.set({ days: this.selectionKey(), foods: toggled([...this.ticked()], id) });
  }

  /**
   * The list as plain text, for a message to yourself or a notes app on the phone. Crossed-off
   * lines are left out - by then they are in the basket.
   */
  protected copyList(): void {
    const lines = [`Bevásárlólista – ${this.selectedLabel()}`];

    for (const group of this.groups()) {
      const open = group.lines.filter((line) => !line.ticked);
      if (open.length === 0) continue;

      lines.push('', group.category);
      for (const line of open) {
        lines.push(`• ${line.name}: ${line.amount}${line.count ? `, ${line.count}` : ''}`);
      }
    }

    if (!this.clipboard.copy(lines.join('\n'))) {
      this.error.set('A lista másolása nem sikerült.');
      return;
    }

    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 2000);
  }

  private loadDays(start: string): void {
    const end = toIsoDate(addDays(fromIsoDate(start), VISIBLE_DAYS - 1));

    this.loadingDays.set(true);
    this.error.set(null);

    this.api.getDays(start, end).subscribe({
      next: (days) => {
        // Clicking through quickly leaves earlier answers in flight; only the current one lands.
        if (this.start() !== start) return;
        this.days.set(days);
        this.loadingDays.set(false);
      },
      error: () => {
        if (this.start() !== start) return;
        this.loadingDays.set(false);
        this.error.set('A napok betöltése nem sikerült.');
      },
    });
  }

  private loadList(dates: string[]): void {
    const key = this.selectionKey();

    this.loadingList.set(true);
    this.error.set(null);

    this.api.getList(dates).subscribe({
      next: (list) => {
        if (this.selectionKey() !== key) return;
        this.list.set(list);
        this.loadingList.set(false);
      },
      error: () => {
        if (this.selectionKey() !== key) return;
        this.loadingList.set(false);
        this.error.set('A bevásárlólista összeállítása nem sikerült.');
      },
    });
  }

  private shortDate(value: Date): string {
    return formatDate(value, 'MMM d.', this.locale);
  }

  /**
   * Grams the way a shelf label reads them: whole grams for everyday amounts, kilograms once it
   * gets there, and a decimal only for the pinch of something that would otherwise round to 0.
   */
  private gramsLabel(grams: number): string {
    if (grams >= 1000) return `${formatNumber(grams / 1000, this.locale, '1.0-2')} kg`;
    if (grams < 10) return `${formatNumber(grams, this.locale, '1.0-1')} g`;
    return `${formatNumber(Math.round(grams), this.locale, '1.0-0')} g`;
  }

  /**
   * How many of the food's usual serving that comes to, rounded up - a recipe asking for 4.2
   * apples means buying 5. The small tolerance keeps 5.01 from turning into 6.
   */
  private countLabel(item: ShoppingItem): string | null {
    if (!item.servingGrams || !item.servingUnit || item.grams <= 0) return null;

    const count = Math.max(1, Math.ceil(item.grams / item.servingGrams - 0.05));
    const unit = SERVING_UNIT_LABELS[item.servingUnit];

    return item.servingName ? `≈ ${count} ${unit} (${item.servingName})` : `≈ ${count} ${unit}`;
  }
}

/** What a food is needed for: the dishes it goes into, and "önmagában" when also eaten by itself. */
function usedForLabel(item: ShoppingItem): string {
  const uses = [...item.dishes].sort((a, b) => a.localeCompare(b, 'hu'));
  if (item.onItsOwn) uses.push('önmagában');
  return uses.join(', ');
}
