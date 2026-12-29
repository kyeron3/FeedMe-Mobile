import { Component } from '@angular/core';
import { ContentWrapper } from './core/layout/content-wrapper/content-wrapper';
import { Header } from './core/layout/header/header';
import { NavBar } from './core/layout/nav-bar/nav-bar';
import { restartOnNewDay } from './core/update/restart-on-new-day';
import { UpdateBar } from './core/update/update-bar';
import { NotificationBar } from './core/notifications/notification-bar/notification-bar';

/// The application shell: a fixed header and menu bar, with the routed page below them.
@Component({
  imports: [Header, NavBar, ContentWrapper, NotificationBar, UpdateBar],
  selector: 'fm-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  constructor() {
    restartOnNewDay();
  }
}
