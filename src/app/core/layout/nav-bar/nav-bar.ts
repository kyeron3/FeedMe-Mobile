import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink, RouterLinkActive } from '@angular/router';

interface NavItem {
  label: string;
  /** Shown under the icon on a phone, where five tabs share the width. */
  shortLabel: string;
  icon: string;
  path: string;
  /** Left out of the phone's tab bar: a sixth tab would not fit, and Főzés links to it. */
  wideOnly?: boolean;
}

/**
 * The menu bar: a row of links under the header, or a tab bar at the thumb on a phone.
 * Adding a page means adding an entry here and a route in app.routes.ts.
 */
@Component({
  imports: [MatIconModule, RouterLink, RouterLinkActive],
  selector: 'fm-nav-bar',
  styleUrl: './nav-bar.scss',
  templateUrl: './nav-bar.html',
})
export class NavBar {
  protected readonly items: readonly NavItem[] = [
    { label: 'Napló', shortLabel: 'Napló', icon: 'menu_book', path: '/naplo' },
    {
      label: 'Összesítő napló',
      shortLabel: 'Összesítő',
      icon: 'calendar_month',
      path: '/osszesito-naplo',
    },
    // Beside the diary pages rather than the cooking ones: it is the plan in the diary, read as
    // a list - the dishes on it are only broken down, never cooked here.
    { label: 'Bevásárlás', shortLabel: 'Bevásárlás', icon: 'shopping_cart', path: '/bevasarlas' },
    { label: 'Ételek', shortLabel: 'Ételek', icon: 'restaurant', path: '/etelek' },
    { label: 'Főzés', shortLabel: 'Főzés', icon: 'soup_kitchen', path: '/fozes' },
    {
      label: 'Korábbi főzések',
      shortLabel: 'Korábbiak',
      icon: 'history',
      path: '/korabbi-fozesek',
      wideOnly: true,
    },
  ];
}
