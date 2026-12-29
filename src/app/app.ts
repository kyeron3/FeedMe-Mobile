import { Component, effect, inject, untracked } from '@angular/core';
import { Account } from './core/account/account';
import { SignIn } from './core/account/sign-in/sign-in';
import { ContentWrapper } from './core/layout/content-wrapper/content-wrapper';
import { Header } from './core/layout/header/header';
import { NavBar } from './core/layout/nav-bar/nav-bar';
import { onMac } from './core/mac/mac-program';
import { MacSync } from './core/sync/mac-sync';
import { MacLink } from './core/sync/mac-link';
import { restartOnNewDay } from './core/update/restart-on-new-day';
import { UpdateBar } from './core/update/update-bar';
import { NotificationBar } from './core/notifications/notification-bar/notification-bar';

/// The application shell: a fixed header and menu bar, with the routed page below them. Before the
/// sign-in there is only the form.
@Component({
  imports: [Header, NavBar, ContentWrapper, NotificationBar, SignIn, UpdateBar],
  selector: 'fm-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly account = inject(Account);

  constructor() {
    restartOnNewDay();

    const sync = inject<MacSync | MacLink>(onMac() ? MacSync : MacLink);
    effect(() => {
      if (this.account.state() === 'signed-in') untracked(() => sync.start());
    });
  }
}
