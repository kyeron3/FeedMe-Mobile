import { effect, signal, WritableSignal } from '@angular/core';

/**
 * A signal whose value outlives the page. A phone throws a background app away whenever it wants
 * the memory, and a half-built dish or the ticks on a shopping list must not go with it.
 *
 * For unfinished work only: what belongs to the diary goes through LocalStore. Has to be called
 * where inject() works.
 */
export function remembered<T>(key: string, initial: T): WritableSignal<T> {
  const storageKey = `feedme.${key}`;
  const value = signal(read(storageKey, initial));

  effect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(value()));
    } catch {
      /* it still works for as long as the app stays open */
    }
  });

  return value;
}

function read<T>(storageKey: string, initial: T): T {
  try {
    const stored = localStorage.getItem(storageKey);
    return stored === null ? initial : (JSON.parse(stored) as T);
  } catch {
    return initial;
  }
}
