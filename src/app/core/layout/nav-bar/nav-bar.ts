import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

interface NavItem {
  label: string;
  path: string;
}

/// The menu bar. Adding a page means adding an entry here and a route in app.routes.ts.
@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'fm-nav-bar',
  styleUrl: './nav-bar.scss',
  templateUrl: './nav-bar.html',
})
export class NavBar {
  protected readonly items: readonly NavItem[] = [
    { label: 'Napló', path: '/naplo' },
    { label: 'Összesítő napló', path: '/osszesito-naplo' },
    // Beside the diary pages rather than the cooking ones: it is the plan in the diary, read as
    // a list - the dishes on it are only broken down, never cooked here.
    { label: 'Bevásárlás', path: '/bevasarlas' },
    { label: 'Ételek', path: '/etelek' },
    { label: 'Főzés', path: '/fozes' },
    { label: 'Korábbi főzések', path: '/korabbi-fozesek' },
  ];
}
