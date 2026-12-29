import { registerLocaleData } from '@angular/common';
import localeHu from '@angular/common/locales/hu';
import {
  ApplicationConfig,
  isDevMode,
  LOCALE_ID,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { MAT_DATE_LOCALE, provideNativeDateAdapter } from '@angular/material/core';
import { provideRouter, withHashLocation, withInMemoryScrolling } from '@angular/router';
import { provideServiceWorker } from '@angular/service-worker';
import { routes } from './app.routes';
import { Account } from './core/account/account';
import { DeviceAccount } from './core/account/device-account';
import { MacAccount } from './core/account/mac-account';
import { onMac } from './core/mac/mac-program';
import { LocalDatabase } from './core/store/local-database';
import { MacDatabase } from './core/store/mac-database';

// Drives the number and date pipes: decimal comma, Hungarian month and day names.
registerLocaleData(localeHu);

// The Mac's own page keeps its diary and its account in the Mac program (mac/), not in the browser.
const atMac = onMac();

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Pages live behind a #: the app is a handful of plain files that any web host can serve, from
    // any folder, without having to know its routes.
    provideRouter(
      routes,
      withHashLocation(),
      withInMemoryScrolling({ scrollPositionRestoration: 'top' }),
    ),
    // Keeps a copy of the app's own files on the device, which is what lets it start offline.
    provideServiceWorker('ngsw-worker.js', { enabled: !isDevMode() && !atMac }),
    { provide: Account, useClass: atMac ? MacAccount : DeviceAccount },
    { provide: LocalDatabase, useClass: atMac ? MacDatabase : LocalDatabase },
    provideNativeDateAdapter(),
    { provide: LOCALE_ID, useValue: 'hu' },
    { provide: MAT_DATE_LOCALE, useValue: 'hu-HU' },
  ],
};
