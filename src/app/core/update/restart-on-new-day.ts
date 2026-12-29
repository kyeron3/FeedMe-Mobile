import { DOCUMENT } from '@angular/common';
import { DestroyRef, inject } from '@angular/core';
import { today } from '../../shared/dates';

/**
 * Starts the app afresh when it is brought back on a later day than it was opened.
 *
 * On a phone it is left in the background rather than closed, so in the morning it would still
 * show yesterday, and breakfast would be logged there. The day named in the address is dropped
 * for the same reason; the page itself stays.
 */
export function restartOnNewDay(): void {
  const document = inject(DOCUMENT);
  const opened = today();

  const onReturn = () => {
    if (document.visibilityState !== 'visible' || today() === opened) return;

    document.location.hash = document.location.hash.split('?')[0];
    document.location.reload();
  };

  document.addEventListener('visibilitychange', onReturn);
  inject(DestroyRef).onDestroy(() => document.removeEventListener('visibilitychange', onReturn));
}
