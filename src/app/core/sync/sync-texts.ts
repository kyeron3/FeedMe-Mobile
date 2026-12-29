import { formatDate } from '@angular/common';
import { Refused } from './wire';

const REASONS: Record<string, string> = {
  expired: 'Ez a QR-kód már nem érvényes. Kérj újat a Macen.',
  unreachable:
    'Nem találom a Macet. Ugyanazon a Wi-Fin van a két készülék, és be van kapcsolva a Mac?',
  unknown: 'Ezt a készüléket eltávolították a Macen. Kapcsold össze újra.',
  taken:
    'Ilyen nevű felhasználó már van a Macen. Lépj be ott a jelszavaddal, és a Szinkron oldalon kérj QR-kódot.',
  'other-user':
    'A Macen más felhasználó van belépve. Lépj ki ott, és a „Belépés telefonnal” QR-kódját olvasd be.',
  'no-user': 'A Macen még senki nincs belépve. Lépj be ott, és a Szinkron oldalon kérj QR-kódot.',
  timeout: 'A Mac nem válaszolt időben. Próbáld újra.',
  lost: 'Megszakadt a kapcsolat a Mackel. Próbáld újra.',
};

/** What went wrong, in words that say what to do about it. */
export function reasonOf(error: unknown): string {
  if (error instanceof Refused) return REASONS[error.reason] ?? 'Nem sikerült. Próbáld újra.';
  console.error(error);
  return 'Nem sikerült. Próbáld újra.';
}

/** "ma 18:20", "dec. 28. 18:20". */
export function when(time: number, locale: string): string {
  const isToday = new Date(time).toDateString() === new Date().toDateString();
  return isToday
    ? `ma ${formatDate(time, 'H:mm', locale)}`
    : formatDate(time, 'MMM d. H:mm', locale);
}
