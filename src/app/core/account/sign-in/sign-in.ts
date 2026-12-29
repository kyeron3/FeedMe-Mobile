import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Router } from '@angular/router';
import { QrScanner } from '../../../features/sync/qr-scanner/qr-scanner';
import { fromText } from '../../sync/address';
import { deviceName } from '../../sync/device-name';
import { MacLink } from '../../sync/mac-link';
import { reasonOf } from '../../sync/sync-texts';
import { Account } from '../account';
import { longEnough, sameAsPassword } from '../password-rules';

/**
 * What the app shows until somebody has signed in. The first time on a device it is where the
 * name and the password are chosen, or the account is brought over from the Mac; after that it asks
 * for them.
 */
@Component({
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressBarModule,
    QrScanner,
  ],
  selector: 'fm-sign-in',
  styleUrl: './sign-in.scss',
  templateUrl: './sign-in.html',
})
export class SignIn {
  private readonly fb = inject(FormBuilder);
  private readonly account = inject(Account);
  private readonly link = inject(MacLink);
  private readonly router = inject(Router);

  protected readonly isNew = computed(() => this.account.state() === 'none');

  /** Bringing the account over from the Mac, instead of choosing one here. */
  protected readonly joining = signal(false);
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

  protected join(open: boolean): void {
    this.joining.set(open);
    this.error.set(null);
  }

  protected async read(text: string): Promise<void> {
    this.joining.set(false);
    const invitation = fromText(text);
    if (!invitation) {
      this.error.set('Ez nem a FeedMe QR-kódja. Azt olvasd be, amit a Mac mutat.');
      return;
    }

    this.submitting.set(true);
    this.error.set(null);
    try {
      await this.link.pair(invitation, deviceName());
      // The diary itself comes with the first sync, and that page says so.
      await this.router.navigateByUrl('/szinkron');
    } catch (error) {
      this.error.set(reasonOf(error));
    } finally {
      this.submitting.set(false);
    }
  }

  /** A rule for choosing a password only. One that was chosen already is not judged again. */
  private whenNew(rule: ValidatorFn): ValidatorFn {
    return (control) => (this.isNew() ? rule(control) : null);
  }
}
