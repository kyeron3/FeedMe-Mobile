import { registerLocaleData } from '@angular/common';
import localeHu from '@angular/common/locales/hu';
import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { MAT_DATE_LOCALE, provideNativeDateAdapter } from '@angular/material/core';
import { provideRouter, withHashLocation } from '@angular/router';
import { routes } from './app.routes';

// Drives the number and date pipes: decimal comma, Hungarian month and day names.
registerLocaleData(localeHu);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Pages live behind a #: the app is a handful of plain files that any web host can serve, from
    // any folder, without having to know its routes.
    provideRouter(routes, withHashLocation()),
    provideNativeDateAdapter(),
    { provide: LOCALE_ID, useValue: 'hu' },
    { provide: MAT_DATE_LOCALE, useValue: 'hu-HU' },
  ],
};
