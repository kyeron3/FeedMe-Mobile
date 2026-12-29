import { Routes } from '@angular/router';

/// Pages are lazily loaded, so each feature stays its own bundle as the app grows.
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'naplo' },
  {
    path: 'naplo',
    title: 'Napló | FeedMe',
    loadComponent: () => import('./features/diary/diary').then((m) => m.Diary),
  },
  {
    // Flat rather than under /naplo: a child path would keep the Napló tab lit up as well, since
    // routerLinkActive matches on the prefix.
    path: 'osszesito-naplo',
    title: 'Összesítő napló | FeedMe',
    loadComponent: () => import('./features/overview/overview').then((m) => m.Overview),
  },
  {
    path: 'etelek',
    title: 'Ételek | FeedMe',
    loadComponent: () => import('./features/foods/foods').then((m) => m.Foods),
  },
  {
    path: 'fozes',
    title: 'Főzés | FeedMe',
    loadComponent: () => import('./features/cooking/cooking').then((m) => m.Cooking),
  },
  {
    path: 'bevasarlas',
    title: 'Bevásárlólista | FeedMe',
    loadComponent: () => import('./features/shopping/shopping').then((m) => m.Shopping),
  },
  {
    // Not in the nav bar: it is reached from the header, and rarely.
    path: 'beallitasok',
    title: 'Beállítások | FeedMe',
    loadComponent: () => import('./features/profile/profile').then((m) => m.Profile),
  },
  {
    path: 'szinkron',
    title: 'Szinkron | FeedMe',
    loadComponent: () => import('./features/sync/sync').then((m) => m.Sync),
  },
  {
    // Spelled out rather than "/fozesek": one letter apart from the page above it is a typo
    // waiting to happen, in the URL bar and in every link that points here.
    path: 'korabbi-fozesek',
    title: 'Korábbi főzések | FeedMe',
    loadComponent: () => import('./features/cooking-log/cooking-log').then((m) => m.CookingLog),
  },
  { path: '**', redirectTo: 'naplo' },
];
