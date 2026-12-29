import { DatePipe, DecimalPipe, formatDate } from '@angular/common';
import {
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  LOCALE_ID,
  signal,
  untracked,
  viewChild,
  WritableSignal,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerInputEvent, MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { DiaryApi } from '../../core/api/diary-api';
import { DailySummary } from '../../core/api/models';
import { Notifications } from '../../core/notifications/notifications';
import { injectCompact } from '../../shared/compact';
import { onArrivals } from '../../core/store/on-arrivals';
import { fromIsoDate, toIsoDate } from '../../shared/dates';
import { AddEntryBar } from './add-entry-bar/add-entry-bar';
import { CopyDayDialog, CopyDayDialogData } from './copy-day-dialog/copy-day-dialog';
import { DiaryTable, EatenChange } from './diary-table/diary-table';

/** What a ?nap= has to look like to be believed. Anything else is ignored in favour of today. */
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

@Component({
  imports: [
    DatePipe,
    DecimalPipe,
    MatButtonModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressBarModule,
    MatTooltipModule,
    AddEntryBar,
    DiaryTable,
    RouterLink,
  ],
  selector: 'fm-diary',
  styleUrl: './diary.scss',
  templateUrl: './diary.html',
})
export class Diary {
  private readonly diaryApi = inject(DiaryApi);
  private readonly route = inject(ActivatedRoute);
  private readonly dialog = inject(MatDialog);
  private readonly notifications = inject(Notifications);
  private readonly locale = inject(LOCALE_ID);

  protected readonly date = signal(requestedDate(this.route) ?? toIsoDate(new Date()));
  protected readonly summary = signal<DailySummary | null>(null);

  /**
   * What the day is running at. NEAT and HIT accumulate - a walk and a training session are both
   * added to the day rather than replacing it - so the boxes show a total and the inputs beside
   * them add to it. The BMR box is a level, not a tally, so it is typed directly.
   */
  protected readonly neat = signal(0);
  protected readonly hit = signal(0);

  /** Null follows the profile's BMR; a number pins this day to that figure. */
  protected readonly dayBmr = signal<number | null>(null);

  /**
   * Macro targets for this day. Null on any of them follows the profile's standing figure -
   * a training day wants more carbs without that becoming the new normal.
   */
  protected readonly dayProtein = signal<number | null>(null);
  protected readonly dayCarbs = signal<number | null>(null);
  protected readonly dayFat = signal<number | null>(null);

  /**
   * This morning's weight, in kg. Kept with the day's other figures rather than on the profile:
   * the profile's weight is who you are, this is what the scale said on one particular morning.
   */
  protected readonly dayWeight = signal<number | null>(null);

  /** Which macro target is open for editing, if any. Only one at a time. */
  protected readonly editingMacro = signal<MacroKey | null>(null);

  private readonly macroBox = viewChild<ElementRef<HTMLInputElement>>('macroBox');

  /**
   * On a phone the needs and the macro boxes would push the food list two screens down, so they
   * are folded behind a button there. A wide screen always shows them.
   */
  protected readonly compact = injectCompact();
  protected readonly unfolded = signal(false);
  protected readonly showDetails = computed(() => !this.compact() || this.unfolded());

  protected readonly savingNeeds = signal(false);
  protected readonly loading = signal(false);
  protected readonly copying = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly dateAsDate = computed(() => fromIsoDate(this.date()));
  protected readonly isToday = computed(() => this.date() === toIsoDate(new Date()));

  /**
   * Nothing logged yet. Not read off the totals - a zero-calorie entry is still an entry, and a
   * day holding one is not empty.
   *
   * This is also when the day copy is offered. A day that already holds a meal is not: the copy
   * has no way to tell an intended repeat from an accidental second one afterwards.
   */
  protected readonly isDayEmpty = computed(() => {
    const summary = this.summary();
    return summary !== null && countEntries(summary) === 0;
  });

  /**
   * Where the copy picker opens. The day before is still the most common source, so it starts
   * there, but any other day is one click away.
   */
  protected readonly copyStartAt = computed(() => fromIsoDate(this.dayFrom(-1)));

  /** The day on screen cannot be its own source - the copy would be refused anyway. */
  protected readonly isOtherDay = (day: Date | null): boolean =>
    day !== null && toIsoDate(day) !== this.date();

  /**
   * What the day actually did: burned minus eaten. This is the headline rather than the target,
   * because the target is a plan and the strip below already reports against it - showing both
   * up here would be the same comparison twice, wearing two different numbers.
   */
  protected readonly balance = computed<DayBalance | null>(() => {
    const summary = this.summary();
    if (!summary?.targets) return null;

    const amount = Math.round(summary.targets.tdee - summary.consumed.calories);

    if (amount > 0) return { amount, label: 'deficit' };
    if (amount < 0) return { amount: -amount, label: 'többlet' };
    return { amount: 0, label: 'egyensúlyban' };
  });

  /**
   * The scale box: the morning before, this morning, and the move between them. Sits first in
   * the strip and wears the same three lines as the macro boxes beside it, so the row reads the
   * same way across - only the words change, because a weight has no target to miss.
   *
   * Null until the day has loaded. Unlike the macros it does not wait for a profile: a weight is
   * a measurement, and it stands on its own without anything to compare it to.
   */
  protected readonly weight = computed<WeightProgress | null>(() => {
    const summary = this.summary();
    if (!summary) return null;

    const previous = summary.previousWeight;
    const today = this.dayWeight();

    return {
      previous: previous?.kg ?? null,
      // Yesterday most mornings, but not always - a missed day makes the one before it the
      // reference, and then saying "tegnap" would be a lie.
      previousLabel: previousLabel(previous?.date ?? null, this.date()),
      today,
      difference: previous && today !== null ? today - previous.kg : null,
    };
  });

  /**
   * Where the day stands against each target. Null until there is a profile to have targets at
   * all, which is what keeps the strip off the screen rather than showing four empty boxes.
   */
  protected readonly progress = computed<MacroProgress[] | null>(() => {
    const summary = this.summary();
    const targets = summary?.targets;
    if (!summary || !targets) return null;

    const eaten = summary.consumed;
    const planned = summary.planned;

    // Off a count of rows rather than the sums, for the same reason as isDayEmpty: a planned
    // zero-calorie line is still a plan.
    const hasPlan = summary.meals.some((meal) => meal.entries.some((entry) => entry.isPlanned));

    /** Where the day lands if everything still planned is eaten. Null on a day with no plan. */
    const withPlan = (eatenSoFar: number, stillPlanned: number) =>
      hasPlan ? eatenSoFar + stillPlanned : null;

    return [
      track('protein', 'Fehérje', 'g', targets.proteinG, eaten.proteinG, PROTEIN_RULE, {
        editable: true,
        forThisDay: summary.targetProteinG !== null,
        withPlan: withPlan(eaten.proteinG, planned.proteinG),
      }),
      track('carbs', 'Szénhidrát', 'g', targets.carbsG, eaten.carbsG, CARBS_RULE, {
        editable: true,
        forThisDay: summary.targetCarbsG !== null,
        withPlan: withPlan(eaten.carbsG, planned.carbsG),
      }),
      track('fat', 'Zsír', 'g', targets.fatG, eaten.fatG, FAT_RULE, {
        editable: true,
        forThisDay: summary.targetFatG !== null,
        withPlan: withPlan(eaten.fatG, planned.fatG),
      }),
      // Not editable: it is the three above added up, so the way to change it is to change them.
      track('calories', 'Össz kcal', 'kcal', targets.targetCalories, eaten.calories, CALORIE_RULE, {
        editable: false,
        forThisDay: false,
        withPlan: withPlan(eaten.calories, planned.calories),
      }),
    ];
  });

  constructor() {
    effect(() => {
      const date = this.date();
      untracked(() => this.load(date));
    });

    onArrivals(() => this.reload());

    // The box only exists once a target has been opened, so the focus has to wait for it to be
    // rendered rather than happening in the click handler.
    effect(() => {
      if (!this.editingMacro()) return;

      const box = this.macroBox()?.nativeElement;
      if (!box) return;

      box.focus();
      box.select();
    });
  }

  /**
   * Always re-reads the whole day rather than patching the list in place. The totals - and the
   * targets that sit on top of them - then come from the same place as the rows, so they cannot
   * drift apart.
   */
  protected load(date: string): void {
    this.loading.set(true);
    this.error.set(null);

    this.diaryApi.getDay(date).subscribe({
      next: (summary) => {
        this.applySummary(summary);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('A nap betöltése nem sikerült.');
        this.loading.set(false);
      },
    });
  }

  protected reload(): void {
    this.load(this.date());
  }

  protected shiftDay(days: number): void {
    this.date.set(this.dayFrom(days));
  }

  /**
   * A day was picked in the copy calendar. Nothing is written yet: the day is read first and
   * shown in a dialog, and only a confirmation there copies it.
   *
   * The picker is cleared once it has closed (see the template), so picking the same day again
   * after a cancel still counts as a pick rather than as no change. Not here: clearing it inside
   * the change event leaves the picker without a selection, and then it never closes.
   */
  protected copyFrom(event: MatDatepickerInputEvent<Date>): void {
    const picked = event.value;

    if (!picked || this.copying() || !this.isDayEmpty()) return;

    const from = toIsoDate(picked);
    const to = this.date();
    if (from === to) return;

    this.copying.set(true);
    this.error.set(null);

    this.diaryApi.getDay(from).subscribe({
      next: (source) => {
        this.copying.set(false);
        this.confirmCopy(source, to);
      },
      error: () => {
        this.copying.set(false);
        this.error.set('A kiválasztott nap betöltése nem sikerült.');
      },
    });
  }

  protected goToToday(): void {
    this.date.set(toIsoDate(new Date()));
  }

  protected onDatePicked(value: Date | null): void {
    if (value) this.date.set(toIsoDate(value));
  }

  /**
   * Ticks a planned row off, or puts it back. The whole day is read again afterwards rather than
   * patched here: the row moving in or out of the totals moves the targets' boxes with it.
   */
  protected setEaten(change: EatenChange): void {
    this.diaryApi.setPlanned(change.id, !change.eaten).subscribe({
      next: () => this.reload(),
      error: () => {
        // The tick box has already flipped on screen; re-reading puts it back where it stands.
        this.reload();
        this.error.set('A bejegyzés állapotának mentése nem sikerült.');
      },
    });
  }

  protected deleteEntry(id: number): void {
    this.diaryApi.delete(id).subscribe({
      next: () => this.reload(),
      error: () => this.error.set('A törlés nem sikerült.'),
    });
  }

  /**
   * Several rows at once, from the table's clear button. One re-read at the end rather than one
   * per row: the day is loaded whole anyway, and a dozen of those in a row would only flicker.
   */
  protected deleteEntries(ids: number[]): void {
    if (ids.length === 0) return;

    forkJoin(ids.map((id) => this.diaryApi.delete(id))).subscribe({
      next: () => this.reload(),
      error: () => {
        // Some may well have gone through, so the day is read again either way. The reload runs
        // first because it clears the error as it starts, which would take this message with it.
        this.reload();
        this.error.set('Nem sikerült minden bejegyzést törölni. A nap újratöltve.');
      },
    });
  }

  /**
   * Adds to the running NEAT for the day: a walk at lunch and another after dinner are two
   * entries, not one number to keep recomputing. Negative works too, which is the way to take
   * back something entered by mistake.
   */
  protected addNeat(input: HTMLInputElement): void {
    this.addTo(this.neat, input);
  }

  protected addHit(input: HTMLInputElement): void {
    this.addTo(this.hit, input);
  }

  /** The BMR box is typed over rather than added to. Emptying it hands the day back to the profile. */
  protected onBmrInput(event: Event): void {
    this.dayBmr.set(positiveOrNull(event));
  }

  /**
   * A target is read far more often than it is changed, so it sits there as plain text and the
   * box only appears when asked for. An input that is always open reads as something waiting to
   * be filled in, which this is not.
   */
  protected editMacro(key: MacroKey): void {
    this.editingMacro.set(key);
  }

  /** The value the open box starts on: this day's own figure, or empty to fall back. */
  protected macroValue(key: MacroKey): number | null {
    return this.macroSignal(key)?.() ?? null;
  }

  /**
   * Enter and blur both land here, and Enter is followed by a blur - closing first means the
   * second one finds nothing left to do rather than saving twice.
   */
  protected commitMacro(key: MacroKey, input: HTMLInputElement): void {
    if (this.editingMacro() !== key) return;
    this.editingMacro.set(null);

    const target = this.macroSignal(key);
    if (!target) return;

    // Emptying the box hands a macro back to the profile's standing figure; on the scale box it
    // says this morning was not measured.
    const next = typedValue(key, parseNumber(input.value));

    if (next === target()) return;

    target.set(next);
    this.saveNeeds();
  }

  protected cancelMacro(): void {
    this.editingMacro.set(null);
  }

  /**
   * Sent as totals rather than as the increment, so a saved day means the same thing however it
   * was reached. The response carries the whole recalculated day.
   */
  protected saveNeeds(): void {
    if (this.savingNeeds()) return;

    this.savingNeeds.set(true);

    this.diaryApi
      .saveNeeds({
        date: this.date(),
        bmrKcal: this.dayBmr(),
        neatKcal: this.neat(),
        hitKcal: this.hit(),
        targetProteinG: this.dayProtein(),
        targetCarbsG: this.dayCarbs(),
        targetFatG: this.dayFat(),
        weightKg: this.dayWeight(),
      })
      .subscribe({
        next: (summary) => {
          this.applySummary(summary);
          this.savingNeeds.set(false);
        },
        error: () => {
          this.error.set('A napi szükséglet mentése nem sikerült.');
          this.savingNeeds.set(false);
        },
      });
  }

  /** Lists what the copy would bring, and copies it only on a yes. */
  private confirmCopy(source: DailySummary, to: string): void {
    const data: CopyDayDialogData = { source, to };

    this.dialog
      .open(CopyDayDialog, { data, width: '560px', maxWidth: '95vw' })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed === true) this.copy(source.date, to, countEntries(source));
      });
  }

  /**
   * The copy itself - the food only, since what a day was expected to burn belongs to that day
   * rather than to what was eaten on it. Says so when it is done: the rows appear below the fold
   * on a small screen, and a whole day arriving at once deserves more than a silent redraw.
   */
  private copy(from: string, to: string, count: number): void {
    if (this.copying()) return;

    this.copying.set(true);
    this.error.set(null);

    this.diaryApi.copyDay(from, to).subscribe({
      next: (summary) => {
        if (this.date() === to) this.applySummary(summary);
        this.copying.set(false);
        this.notifications.success(
          `${count} tétel átmásolva: ${formatDate(from, 'y. MMMM d.', this.locale)} → ` +
            `${formatDate(to, 'y. MMMM d.', this.locale)}`,
        );
      },
      error: (err) => {
        this.copying.set(false);
        this.error.set(copyError(err?.status, from));
      },
    });
  }

  /** The day `days` away from the one on screen, as the diary stores days. */
  private dayFrom(days: number): string {
    const shifted = fromIsoDate(this.date());
    shifted.setDate(shifted.getDate() + days);
    return toIsoDate(shifted);
  }

  /** One place where a freshly read day lands, so the boxes and the totals cannot disagree. */
  private applySummary(summary: DailySummary): void {
    this.summary.set(summary);

    this.neat.set(summary.neatKcal);
    this.hit.set(summary.hitKcal);
    this.dayBmr.set(summary.bmrKcal);
    this.dayProtein.set(summary.targetProteinG);
    this.dayCarbs.set(summary.targetCarbsG);
    this.dayFat.set(summary.targetFatG);
    this.dayWeight.set(summary.weightKg);
  }

  /** The calorie box has no signal of its own - it is the other three added up. */
  private macroSignal(key: MacroKey): WritableSignal<number | null> | null {
    if (key === 'protein') return this.dayProtein;
    if (key === 'carbs') return this.dayCarbs;
    if (key === 'fat') return this.dayFat;
    if (key === 'weight') return this.dayWeight;
    return null;
  }

  /** Empties the box after adding, so the next entry starts from nothing rather than a leftover. */
  private addTo(total: WritableSignal<number>, input: HTMLInputElement): void {
    const amount = parseNumber(input.value);
    if (amount === null || amount === 0) return;

    total.update((current) => Math.max(0, current + amount));
    input.value = '';

    this.saveNeeds();
  }
}

/**
 * The day asked for in the URL, as the összesítő napló links to it: /naplo?nap=2026-09-12.
 * Null for anything missing or malformed, which lands the page on today.
 *
 * Read off the snapshot rather than followed: this page is only ever entered from another route,
 * and once it is open the date belongs to the boxes on it rather than to the address bar.
 */
function requestedDate(route: ActivatedRoute): string | null {
  const value = route.snapshot.queryParamMap.get('nap');
  return value && ISO_DATE.test(value) ? value : null;
}

/**
 * How many rows a day holds. Every meal group comes back even when it is empty, so the count
 * has to go through the entries rather than the groups.
 */
function countEntries(summary: DailySummary): number {
  return summary.meals.reduce((total, meal) => total + meal.entries.length, 0);
}

/** What went wrong with a day copy, in words that say what to do about it. */
function copyError(status: number | undefined, from: string): string {
  // The button is only offered on an empty day, so a 409 means the day stopped being empty
  // while it was on screen - a sync can do that.
  if (status === 409)
    return 'Időközben került bejegyzés erre a napra, ezért nem másoltam rá. Töltsd újra a napot.';

  // The preview already said whether the day holds anything, so this is it being emptied in
  // between - a sync can do that.
  if (status === 404)
    return `A kiválasztott napon (${from}) nincs rögzített étel, nincs mit átmásolni.`;

  return 'A nap másolása nem sikerült.';
}

/**
 * How the day came out against what it burned. The amount is always positive - which side of
 * zero it fell on is the label's job, so the template never has to negate anything.
 */
interface DayBalance {
  amount: number;
  label: string;
}

/**
 * Which box in the strip a figure belongs to. The calorie one is derived, the rest are typed in.
 * The weight is in here so it shares the editing gesture with the targets beside it - one box
 * open at a time, the same tune button, the same Enter to commit.
 */
export type MacroKey = 'weight' | 'protein' | 'carbs' | 'fat' | 'calories';

/**
 * The scale box. Deliberately not a MacroProgress: there is no target to reach and no rule to
 * satisfy, so three of that shape's six fields would have had to be filled with something untrue.
 */
interface WeightProgress {
  /** The last measurement before today. Null before there has ever been one. */
  previous: number | null;
  /** Which morning that was: "tegnap" when it was, the date when it was not. */
  previousLabel: string;
  today: number | null;
  /** Today minus that morning. Null while either half is missing. */
  difference: number | null;
}

/**
 * What a typed box settles to. Null means empty - no figure for this day.
 *
 * Zero is a real macro target, since a no-carb day is a thing somebody might aim at. It is not a
 * real weight, so on the scale box it clears the figure rather than being sent and rejected.
 */
function typedValue(key: MacroKey, parsed: number | null): number | null {
  if (parsed === null) return null;
  if (key === 'weight') return parsed > 0 ? parsed : null;
  return parsed >= 0 ? parsed : null;
}

/** Names the morning a weight came from, relative to the day on screen. */
function previousLabel(previous: string | null, today: string): string {
  if (!previous) return 'előző mérés';

  const yesterday = fromIsoDate(today);
  yesterday.setDate(yesterday.getDate() - 1);

  return previous === toIsoDate(yesterday) ? 'tegnap' : previous;
}

/** One target and how the day is doing against it. */
interface MacroProgress {
  key: MacroKey;
  label: string;
  unit: string;
  target: number;
  consumed: number;
  /** Eaten minus target: negative is short of it, positive is over. */
  difference: number;
  /** Whether the rule for this one is satisfied - what the colour says. */
  onTrack: boolean;
  /** False for the calorie box, which follows the other three. */
  editable: boolean;
  /** True when this day states its own target rather than following the profile. */
  forThisDay: boolean;
  /**
   * What the day comes to with its plan: eaten so far plus everything still planned. Set beside
   * the target because that is the comparison planning is for - does the day fit. Null on a day
   * with nothing planned, where it would only repeat the eaten figure.
   */
  withPlan: number | null;
}

/**
 * When each target counts as met, as a share of it. They differ because the macros do: protein
 * is a floor worth reaching, carbs are a ceiling worth staying under, and fat is a band - too
 * little is as much a problem as too much.
 */
type MacroRule = (ratio: number) => boolean;

const PROTEIN_RULE: MacroRule = (ratio) => ratio >= 0.9;
const CARBS_RULE: MacroRule = (ratio) => ratio < 1;
const FAT_RULE: MacroRule = (ratio) => ratio >= 0.8 && ratio <= 1.1;

/** Same idea as carbs: fine until the day goes over. */
const CALORIE_RULE: MacroRule = (ratio) => ratio <= 1;

function track(
  key: MacroKey,
  label: string,
  unit: string,
  target: number,
  consumed: number,
  rule: MacroRule,
  options: { editable: boolean; forThisDay: boolean; withPlan: number | null },
): MacroProgress {
  return {
    key,
    label,
    unit,
    target,
    consumed,
    difference: consumed - target,
    // Without a target there is no rule to satisfy, and calling that "on track" would be a
    // green light for nothing.
    onTrack: target > 0 && rule(consumed / target),
    editable: options.editable,
    forThisDay: options.forThisDay,
    withPlan: options.withPlan,
  };
}

/** Null for a box that is empty or not a number, so it falls back instead of reading as zero. */
function positiveOrNull(event: Event): number | null {
  const parsed = parseNumber((event.target as HTMLInputElement).value);
  return parsed !== null && parsed > 0 ? parsed : null;
}

/** Null for anything that is not a number, so an empty box is left alone rather than read as zero. */
function parseNumber(raw: string): number | null {
  const parsed = Number.parseFloat(raw.replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : null;
}
