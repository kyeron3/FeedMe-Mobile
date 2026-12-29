import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { Account } from '../../../core/account/account';
import { Notifications } from '../../../core/notifications/notifications';
import { ConfirmDialog, ConfirmDialogData } from '../../../shared/confirm-dialog/confirm-dialog';

/** Who is signed in here, and the way out. */
@Component({
  imports: [MatButtonModule, MatIconModule],
  selector: 'fm-account-card',
  template: `
    <section class="card">
      <mat-icon aria-hidden="true">account_circle</mat-icon>
      <span class="name">{{ account.username() }}</span>
      <button matButton type="button" (click)="signOut()">Kilépés</button>
    </section>
  `,
  styles: `
    .card {
      display: flex;
      align-items: center;
      gap: 12px;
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
  private readonly notifications = inject(Notifications);

  protected readonly account = inject(Account);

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
        if (confirmed !== true) return;
        this.account.signOut().catch((error: Error) => this.notifications.error(error.message));
      });
  }
}
