import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Notifications } from '../notifications';

/**
 * The bars themselves: across the top of the window, above everything, and gone on their own.
 *
 * Lives in the app shell rather than on a page, so a failure is reported wherever the user
 * happens to be - including on a page that has not finished loading enough to say anything.
 */
@Component({
  imports: [MatButtonModule, MatIconModule],
  selector: 'fm-notification-bar',
  styleUrl: './notification-bar.scss',
  templateUrl: './notification-bar.html',
})
export class NotificationBar {
  private readonly notifications = inject(Notifications);

  protected readonly notices = this.notifications.notices;

  protected dismiss(id: number): void {
    this.notifications.dismiss(id);
  }
}
