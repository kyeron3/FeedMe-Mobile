import { BreakpointObserver } from '@angular/cdk/layout';
import { inject, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';

/** The width the stylesheets switch to the phone layout at. */
const PHONE = '(max-width: 640px)';

/**
 * Whether the screen is phone-sized. For what a stylesheet cannot do alone, such as a table
 * showing fewer columns. Follows the screen, so turning the phone sideways switches it.
 */
export function injectCompact(): Signal<boolean> {
  return toSignal(
    inject(BreakpointObserver)
      .observe(PHONE)
      .pipe(map((state) => state.matches)),
    { requireSync: true },
  );
}
