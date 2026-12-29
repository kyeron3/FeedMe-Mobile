import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { DailyBalance } from '../../core/api/models';
import { OverviewApi } from '../../core/api/overview-api';
import { onArrivals } from '../../core/store/on-arrivals';
import {
  addDays,
  addMonths,
  daysInMonth,
  fromIsoDate,
  isoWeek,
  startOfMonth,
  startOfWeek,
  toIsoDate,
} from '../../shared/dates';

/** Column headings. Short in the cell, spelled out for anything reading the table aloud. */
const WEEKDAYS: readonly { short: string; full: string }[] = [
  { short: 'H', full: 'hétfő' },
  { short: 'K', full: 'kedd' },
  { short: 'Sze', full: 'szerda' },
  { short: 'Cs', full: 'csütörtök' },
  { short: 'P', full: 'péntek' },
  { short: 'Szo', full: 'szombat' },
  { short: 'V', full: 'vasárnap' },
];

/**
 * A month at a glance: every day showing what it was expected to burn beside what was actually
 * eaten, so a week or a month of deficit adds up on screen rather than in your head.
 *
 * The day view answers "how am I doing today". This one answers the question that only makes
 * sense across days - which is why the arithmetic here is deliberately additive and nothing on
 * this page can be edited: a day is changed where it is kept, in the napló.
 */
@Component({
  imports: [
    DatePipe,
    DecimalPipe,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatTooltipModule,
    RouterLink,
  ],
  selector: 'fm-overview',
  styleUrl: './overview.scss',
  templateUrl: './overview.html',
})
export class Overview {
  private readonly overviewApi = inject(OverviewApi);

  protected readonly weekdays = WEEKDAYS;

  /** The first of the month on screen. Every date on the page is worked out from this one. */
  protected readonly month = signal(startOfMonth(new Date()));

  /** What came back for the grid, by date. A map because the grid looks days up, not scans them. */
  private readonly byDate = signal(new Map<string, DailyBalance>());

  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  /**
   * Days whose skip mark is being saved. A set rather than one flag: the marks are
   * independent, and one slow request should not freeze the other thirty cells.
   */
  private readonly pending = signal(new Set<string>());

  protected readonly isThisMonth = computed(
    () => startOfMonth(new Date()).getTime() === this.month().getTime(),
  );

  /**
   * Whole weeks covering the month, Monday to Sunday. Five rows most months, six when the first
   * lands late enough - counted rather than fixed at six, so a month that fits does not carry an
   * empty row of the next one.
   */
  private readonly grid = computed(() => {
    const first = this.month();
    const start = startOfWeek(first);
    // Days of the previous month the first row has to make room for.
    const lead = Math.round((first.getTime() - start.getTime()) / 86_400_000);
    const weeks = Math.ceil((lead + daysInMonth(first)) / 7);

    return { start, weeks };
  });

  /**
   * The table itself: a row per week, each carrying its own totals so the week breakdown is read
   * off the same numbers as the days beside it.
   */
  protected readonly weeks = computed<CalendarWeek[]>(() => {
    const { start, weeks } = this.grid();
    const month = this.month().getMonth();
    const balances = this.byDate();
    const pending = this.pending();
    const todayIso = toIsoDate(new Date());

    return Array.from({ length: weeks }, (_, row) => {
      const days = Array.from({ length: 7 }, (_, column) =>
        buildDay(addDays(start, row * 7 + column), month, balances, pending, todayIso),
      );

      return {
        key: toIsoDate(days[0].dateValue),
        number: isoWeek(days[0].dateValue),
        days,
        // Over the whole row, spill-over days included: a week is a week, and cutting it at the
        // month boundary would report a part-week as if it were a full one.
        totals: sumDays(days),
      };
    });
  });

  /** The month's own figures. Days from the neighbouring months in the grid are left out of these. */
  protected readonly monthTotals = computed(() =>
    sumDays(this.weeks().flatMap((week) => week.days.filter((day) => day.inMonth))),
  );

  /**
   * True once the range has been read and not one day in it had anything logged. Asked of the
   * days rather than of the totals: a month whose every logged day was skipped totals zero too,
   * and telling someone there is nothing recorded would be wrong there.
   */
  protected readonly isEmpty = computed(
    () =>
      !this.loading() &&
      this.byDate().size > 0 &&
      !this.weeks().some((week) => week.days.some((day) => day.inMonth && day.logged)),
  );

  /** Null until the profile has been filled in, which is what the notice on the page reacts to. */
  protected readonly hasTargets = computed(() =>
    this.weeks().some((week) => week.days.some((day) => day.tdee !== null)),
  );

  constructor() {
    const load = () => {
      const { start, weeks } = this.grid();
      untracked(() => this.load(start, addDays(start, weeks * 7 - 1)));
    };

    effect(load);
    onArrivals(load);
  }

  protected shiftMonth(months: number): void {
    this.month.set(startOfMonth(addMonths(this.month(), months)));
  }

  protected goToThisMonth(): void {
    this.month.set(startOfMonth(new Date()));
  }

  /**
   * Takes a day out of the totals, or puts it back. Nothing recorded on the day is touched - a
   * day nobody managed to log properly is left out of the average rather than deleted, which
   * would claim nothing was eaten on it.
   *
   * Only the one day comes back, so the month around it is left as it is.
   */
  protected toggleExcluded(day: CalendarDay): void {
    if (this.pending().has(day.date)) return;

    this.markPending(day.date, true);
    this.error.set(null);

    this.overviewApi.setDayExcluded(day.date, !day.excluded).subscribe({
      next: (updated) => {
        this.byDate.update((days) => new Map(days).set(updated.date, updated));
        this.markPending(day.date, false);
      },
      error: () => {
        this.markPending(day.date, false);
        this.error.set('A nap ki-/behagyása nem sikerült.');
      },
    });
  }

  /** Copied rather than mutated: a Set changed in place is the same object, so nothing re-renders. */
  private markPending(date: string, busy: boolean): void {
    this.pending.update((dates) => {
      const next = new Set(dates);

      if (busy) next.add(date);
      else next.delete(date);

      return next;
    });
  }

  /**
   * The whole grid in one request rather than a request per day. The response covers days with
   * nothing on them as well, so a month that is mostly empty costs exactly as much as a full one.
   */
  private load(from: Date, to: Date): void {
    this.loading.set(true);
    this.error.set(null);

    const asked = toIsoDate(from);

    this.overviewApi.getBalanceRange(asked, toIsoDate(to)).subscribe({
      next: (days) => {
        // Paging through months quickly leaves earlier requests in flight; only the grid still
        // on screen may answer for itself.
        if (toIsoDate(this.grid().start) !== asked) return;

        this.byDate.set(new Map(days.map((day) => [day.date, day])));
        this.loading.set(false);
      },
      error: () => {
        this.error.set('A hónap betöltése nem sikerült.');
        this.loading.set(false);
      },
    });
  }
}

/** One cell of the calendar. Exported because the click handler takes one. */
export interface CalendarDay {
  date: string;
  /** The same day as a Date, for the pipes in the template that want one. */
  dateValue: Date;
  dayOfMonth: number;
  /** False for the neighbouring month's days that fill out the first and last rows. */
  inMonth: boolean;
  isToday: boolean;
  isFuture: boolean;
  /** Something was logged on it. An unlogged day is not a day of total deficit, only an unknown one. */
  logged: boolean;
  /** Marked as not counting towards the week and month. Still shown, still logged, just not averaged in. */
  excluded: boolean;
  /** The mark is being saved, so the button stays put rather than being clicked twice. */
  pending: boolean;
  entryCount: number;
  /** What the day was expected to burn. Null until the profile has been filled in. */
  tdee: number | null;
  consumed: number;
  /** Eaten minus burned: negative is a deficit, positive a surplus. Null when there is nothing to compare. */
  difference: number | null;
  label: BalanceLabel | null;
  tooltip: string;
}

interface CalendarWeek {
  key: string;
  /** ISO week number, so a week can be named rather than only pointed at. */
  number: number;
  days: CalendarDay[];
  totals: RangeTotals;
}

/**
 * A stretch of days added up. Only days with something logged on them are counted: an untouched
 * day would otherwise contribute its whole burn as deficit and quietly flatter the month.
 */
export interface RangeTotals {
  /** How many days went into these figures. The rest of the stretch was unlogged or skipped. */
  days: number;
  /** Logged days deliberately left out. Reported, so the totals never quietly drop a day. */
  excluded: number;
  tdee: number;
  consumed: number;
  /** Eaten minus burned over the counted days. */
  difference: number;
  label: BalanceLabel;
  /** The average day of the stretch, so a five-day week and a seven-day one can be compared. */
  perDay: number;
}

type BalanceLabel = 'deficit' | 'többlet' | 'egyensúlyban';

function buildDay(
  value: Date,
  month: number,
  balances: Map<string, DailyBalance>,
  pending: Set<string>,
  todayIso: string,
): CalendarDay {
  const date = toIsoDate(value);
  const balance = balances.get(date);

  const tdee = balance?.tdee ?? null;
  const consumed = balance?.consumedCalories ?? 0;
  const logged = (balance?.entryCount ?? 0) > 0;
  const excluded = balance?.excludedFromTotals ?? false;

  // No comparison without both halves of it: a day nobody logged has no intake to weigh against
  // the burn, and a missing profile has no burn to weigh the intake against.
  const difference = logged && tdee !== null ? Math.round(consumed - tdee) : null;

  return {
    date,
    dateValue: value,
    dayOfMonth: value.getDate(),
    inMonth: value.getMonth() === month,
    isToday: date === todayIso,
    isFuture: date > todayIso,
    logged,
    excluded,
    pending: pending.has(date),
    entryCount: balance?.entryCount ?? 0,
    tdee,
    consumed,
    difference,
    label: difference === null ? null : labelFor(difference),
    tooltip: tooltipFor(date, balance, difference, excluded),
  };
}

function sumDays(days: CalendarDay[]): RangeTotals {
  const logged = days.filter((day) => day.logged && day.tdee !== null);
  const counted = logged.filter((day) => !day.excluded);

  const tdee = Math.round(counted.reduce((total, day) => total + (day.tdee ?? 0), 0));
  const consumed = Math.round(counted.reduce((total, day) => total + day.consumed, 0));
  const difference = consumed - tdee;

  return {
    days: counted.length,
    excluded: logged.length - counted.length,
    tdee,
    consumed,
    difference,
    label: labelFor(difference),
    perDay: counted.length > 0 ? Math.round(difference / counted.length) : 0,
  };
}

function labelFor(difference: number): BalanceLabel {
  if (difference < 0) return 'deficit';
  if (difference > 0) return 'többlet';
  return 'egyensúlyban';
}

/**
 * The long form of a cell, for the pointer that stops on it. The cell itself only has room for
 * two numbers, and the rest of the day is worth having without a trip to the napló.
 */
function tooltipFor(
  date: string,
  balance: DailyBalance | undefined,
  difference: number | null,
  excluded: boolean,
): string {
  const day = fromIsoDate(date).toLocaleDateString('hu-HU');

  if (!balance || balance.entryCount === 0) return `${day} — nincs rögzített étel`;

  const parts = [
    `TDEE ${format(balance.tdee)} kcal`,
    `bevitt ${format(balance.consumedCalories)} kcal`,
    `cél ${format(balance.targetCalories)} kcal`,
    `${balance.entryCount} tétel`,
  ];

  if (difference !== null) {
    parts.push(`${format(Math.abs(difference))} kcal ${labelFor(difference)}`);
  }

  if (excluded) parts.push('kihagyva az összesítésből');

  return `${day} — ${parts.join(' · ')}`;
}

/**
 * Rounded and grouped, since these strings never reach a pipe. Grouping is forced: Hungarian
 * leaves four-digit numbers ungrouped by default, which would print "2795" in the tooltip beside
 * the cell's own "2 795".
 */
function format(value: number | null): string {
  return value === null ? '—' : Math.round(value).toLocaleString('hu-HU', { useGrouping: true });
}
