import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Notifications } from '../../notifications/notifications';
import { MacLink } from '../../sync/mac-link';
import { Account } from '../account';
import { longEnough, sameAsPassword } from '../password-rules';

/** Changes the password on this device. The Mac takes it over when the two next meet. */
@Component({
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  selector: 'fm-password-dialog',
  styles: `
    form {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .error {
      margin: 4px 0 0;
      color: var(--mat-sys-error);
    }
  `,
  templateUrl: './password-dialog.html',
})
export class PasswordDialog {
  private readonly account = inject(Account);
  private readonly link = inject(MacLink);
  private readonly notifications = inject(Notifications);
  private readonly dialogRef = inject(MatDialogRef<PasswordDialog>);

  protected readonly username = this.account.username() ?? '';
  protected readonly submitting = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    current: ['', [Validators.required, Validators.maxLength(256)]],
    password: ['', [Validators.required, Validators.maxLength(256), longEnough]],
    again: ['', [sameAsPassword]],
  });

  protected async submit(): Promise<void> {
    // The second box depends on the first, and may have been filled in before it.
    this.form.controls.again.updateValueAndValidity();
    this.form.markAllAsTouched();
    if (this.form.invalid || this.submitting()) return;

    const { current, password } = this.form.getRawValue();
    this.submitting.set(true);
    this.error.set(null);

    try {
      if (!(await this.account.changePassword(current, password))) {
        this.error.set('A mostani jelszó nem jó.');
        return;
      }
      if (this.link.mac()) this.link.reconnect();
      this.notifications.success(
        this.link.mac()
          ? 'Megváltozott a jelszó. A Macre a következő kapcsolódáskor ér át.'
          : 'Megváltozott a jelszó.',
      );
      this.dialogRef.close();
    } catch {
      this.error.set('Nem sikerült. Próbáld újra.');
    } finally {
      this.submitting.set(false);
    }
  }
}
