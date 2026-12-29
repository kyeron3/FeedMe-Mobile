import { effect, inject, untracked } from '@angular/core';
import { LocalStore } from './local-store';

/**
 * Reads the page's data again when another device's changes came in while it is open. Only the
 * data: whatever is being typed on the page stays. Has to be called where inject() works.
 */
export function onArrivals(reload: () => void): void {
  const store = inject(LocalStore);
  let seen = store.arrivals();

  effect(() => {
    const now = store.arrivals();
    if (now === seen) return;
    seen = now;
    untracked(reload);
  });
}
