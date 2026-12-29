import { Component, computed, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { onMac } from '../../mac/mac-program';
import { Account } from '../account';

const MIN_PASSWORD = 6;

/**
 * What the app shows until somebody has signed in. The first time on a device it is where the
 * name and the password are chosen, after that it asks for them.
 */
@Component({
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
  ],
  selector: 'fm-sign-in',
  styleUrl: './sign-in.scss',
  templateUrl: './sign-in.html',
})
export class SignIn {
  private readonly fb = inject(FormBuilder);
  private readonly account = inject(Account);

  protected readonly isNew = computed(() => this.account.state() === 'none');
  protected readonly place = onMac() ? 'ezen a Macen' : 'ezen a készüléken';

  protected readonly submitting = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly hidePassword = signal(true);

  protected readonly form = this.fb.nonNullable.group({
    username: [this.account.username() ?? '', [Validators.required, Validators.maxLength(64)]],
    password: ['', [Validators.required, Validators.maxLength(256), this.whenNew(longEnough)]],
    again: ['', [this.whenNew(sameAsPassword)]],
  });

  protected async submit(): Promise<void> {
    // The second box depends on the first, and may have been filled in before it.
    this.form.controls.again.updateValueAndValidity();
    this.form.markAllAsTouched();
    if (this.form.invalid || this.submitting()) return;

    const { username, password } = this.form.getRawValue();
    this.submitting.set(true);
    this.error.set(null);

    try {
      if (this.isNew()) await this.account.create(username, password);
      else if (!(await this.account.signIn(username, password)))
        this.error.set('Hibás felhasználónév vagy jelszó.');
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'A belépés nem sikerült.');
    } finally {
      this.submitting.set(false);
    }
  }

  /** A rule for choosing a password only. One that was chosen already is not judged again. */
  private whenNew(rule: (control: AbstractControl) => Record<string, true> | null) {
    return (control: AbstractControl) => (this.isNew() ? rule(control) : null);
  }
}

function longEnough({ value }: AbstractControl): Record<string, true> | null {
  return value && value.length < MIN_PASSWORD ? { short: true } : null;
}

function sameAsPassword(control: AbstractControl): Record<string, true> | null {
  return control.value === control.parent?.get('password')?.value ? null : { different: true };
}
