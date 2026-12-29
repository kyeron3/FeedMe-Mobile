import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { Account } from '../../../core/account/account';
import { ConfirmDialog, ConfirmDialogData } from '../../../shared/confirm-dialog/confirm-dialog';

/** Who is signed in here, and the way out. */
@Component({
  imports: [MatButtonModule, MatIconModule],
  selector: 'fm-account-card',
  template: `
    <section class="card">
      <mat-icon aria-hidden="true">account_circle</mat-icon>
      <span class="name">{{ account.username() }}</span>
      <button matButton type="button" (click)="changePassword()">Jelszó módosítása</button>
      <button matButton type="button" (click)="signOut()">Kilépés</button>
    </section>
  `,
  styles: `
    .card {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 4px 12px;
    }

    .name {
      flex: 1;
      min-width: 0;
      overflow-wrap: anywhere;
    }
  `,
})
export class AccountCard {
  private readonly dialog = inject(MatDialog);

  protected readonly account = inject(Account);

  protected async changePassword(): Promise<void> {
    const { PasswordDialog } =
      await import('../../../core/account/password-dialog/password-dialog');
    this.dialog.open(PasswordDialog, { width: '380px', maxWidth: '92vw' });
  }

  protected signOut(): void {
    const data: ConfirmDialogData = {
      title: 'Kilépsz?',
      message:
        'A napló megmarad. Visszalépni csak a jelszavaddal tudsz, és elfelejtett jelszót nem lehet visszaállítani.',
      confirmLabel: 'Kilépés',
    };

    this.dialog
      .open(ConfirmDialog, { data, width: '420px' })
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed === true) this.account.signOut();
      });
  }
}
