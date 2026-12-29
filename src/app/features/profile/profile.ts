import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { debounceTime, of, switchMap } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ProfileApi } from '../../core/api/profile-api';
import { NutritionTargets, SaveProfileRequest, Sex } from '../../core/api/models';
import { onArrivals } from '../../core/store/on-arrivals';
import { toIsoDate } from '../../shared/dates';
import { AccountCard } from './account-card/account-card';

/** Wait after the last keystroke before recalculating. */
const PREVIEW_DEBOUNCE_MS = 300;

/**
 * Settings: the body data the daily need is worked out from, and the targets the diary
 * counts down from.
 *
 * The figures under the form come from ProfileApi on every edit rather than being recomputed here.
 * One implementation of the formula, and what is previewed is what will be saved.
 */
@Component({
  imports: [
    AccountCard,
    DecimalPipe,
    ReactiveFormsModule,
    MatButtonModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressBarModule,
    MatSelectModule,
  ],
  selector: 'fm-profile',
  styleUrl: './profile.scss',
  templateUrl: './profile.html',
})
export class Profile {
  private readonly profileApi = inject(ProfileApi);
  private readonly fb = inject(FormBuilder);

  protected readonly loading = signal(false);
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly savedAt = signal<number | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    sex: ['Male' as Sex, Validators.required],
    birthDate: [new Date(1990, 0, 1), Validators.required],
    heightCm: [180, [Validators.required, Validators.min(50), Validators.max(260)]],
    weightKg: [80, [Validators.required, Validators.min(20), Validators.max(400)]],

    // Blank is normal on every one of these. An empty body fat leaves BMR to the predictive
    // equation, an empty BMR leaves it calculated, an empty target follows TDEE, and an empty
    // macro follows the calculated split. Only a value that is there has to be in range.
    bodyFatPercent: this.fb.control<number | null>(null, [Validators.min(1), Validators.max(70)]),
    bmrOverride: this.fb.control<number | null>(null, [Validators.min(500), Validators.max(5000)]),
    targetProteinG: this.fb.control<number | null>(null, [Validators.min(0), Validators.max(1000)]),
    targetCarbsG: this.fb.control<number | null>(null, [Validators.min(0), Validators.max(2000)]),
    targetFatG: this.fb.control<number | null>(null, [Validators.min(0), Validators.max(1000)]),
  });

  /**
   * Recalculated as the form changes. A failed preview leaves the last good figures
   * on screen rather than blanking them - it says nothing about whether the values are valid.
   */
  protected readonly targets = toSignal<NutritionTargets | null>(
    this.form.valueChanges.pipe(
      debounceTime(PREVIEW_DEBOUNCE_MS),
      switchMap(() =>
        this.form.invalid
          ? of(null)
          : this.profileApi.preview(this.toRequest()).pipe(catchError(() => of(null))),
      ),
    ),
    { initialValue: null },
  );

  /** Held separately from the preview so the page has figures before the first edit. */
  protected readonly savedTargets = signal<NutritionTargets | null>(null);

  protected readonly shownTargets = computed(() => this.targets() ?? this.savedTargets());

  constructor() {
    this.load();
    // The form is the page here, so what has been typed into it is not replaced.
    onArrivals(() => {
      if (this.form.pristine) this.load();
    });
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(null);

    this.profileApi.get().subscribe({
      next: (profile) => {
        this.form.patchValue({
          sex: profile.sex,
          birthDate: new Date(`${profile.birthDate}T00:00:00`),
          heightCm: profile.heightCm,
          weightKg: profile.weightKg,
          bodyFatPercent: profile.bodyFatPercent,
          bmrOverride: profile.bmrOverride,
          targetProteinG: profile.targetProteinG,
          targetCarbsG: profile.targetCarbsG,
          targetFatG: profile.targetFatG,
        });

        this.savedTargets.set(profile.targets);
        this.loading.set(false);
      },
      error: (err) => {
        // 404 is the normal answer before the profile has been filled in for the first time;
        // the form then simply starts on its defaults.
        if (err?.status !== 404) this.error.set('A profil betöltése nem sikerült.');
        this.loading.set(false);
      },
    });
  }

  protected save(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.saving()) return;

    this.saving.set(true);
    this.error.set(null);

    this.profileApi.save(this.toRequest()).subscribe({
      next: (profile) => {
        this.savedTargets.set(profile.targets);
        this.saving.set(false);
        this.savedAt.set(Date.now());
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(err?.error?.detail ?? 'A mentés nem sikerült.');
      },
    });
  }

  private toRequest(): SaveProfileRequest {
    const value = this.form.getRawValue();

    return {
      displayName: null,
      sex: value.sex,
      birthDate: toIsoDate(value.birthDate),
      heightCm: value.heightCm,
      weightKg: value.weightKg,
      bodyFatPercent: value.bodyFatPercent,
      bmrOverride: value.bmrOverride,
      targetProteinG: value.targetProteinG,
      targetCarbsG: value.targetCarbsG,
      targetFatG: value.targetFatG,
    };
  }
}
