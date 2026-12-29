import { DOCUMENT } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { SwUpdate } from '@angular/service-worker';
import { filter } from 'rxjs';

/**
 * Offers the new version once it is fully downloaded. Asked rather than done: a reload in the
 * middle of typing would throw the half-entered meal away. The diary itself is not touched by it.
 */
@Component({
  imports: [MatButtonModule],
  selector: 'fm-update-bar',
  template: `
    @if (ready()) {
      <div class="bar" role="status">
        <span>Elkészült az app új verziója.</span>
        <button matButton="filled" type="button" (click)="reload()">Frissítés</button>
      </div>
    }
  `,
  styles: `
    /* Stays in view: on a phone the app usually comes back scrolled half way down. */
    :host {
      position: sticky;
      top: env(safe-area-inset-top);
      z-index: 800;
    }

    .bar {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 16px;
      padding: 10px var(--fm-gap);
      background: var(--mat-sys-primary-container);
      color: var(--mat-sys-on-primary-container);
    }
  `,
})
export class UpdateBar {
  private readonly updates = inject(SwUpdate);
  private readonly document = inject(DOCUMENT);

  protected readonly ready = signal(false);

  constructor() {
    if (!this.updates.isEnabled) return;

    this.updates.versionUpdates
      .pipe(
        filter((event) => event.type === 'VERSION_READY'),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.ready.set(true));

    // The kept copy is damaged and cannot start the next page: only a fresh load helps.
    this.updates.unrecoverable.pipe(takeUntilDestroyed()).subscribe(() => this.reload());

    // On a phone the app is rarely started, mostly brought back, and that alone checks nothing.
    const onReturn = () => {
      if (this.document.visibilityState !== 'visible') return;
      // Fails without a network, which is a normal way to use this app.
      this.updates.checkForUpdate().catch(() => undefined);
    };

    this.document.addEventListener('visibilitychange', onReturn);
    inject(DestroyRef).onDestroy(() =>
      this.document.removeEventListener('visibilitychange', onReturn),
    );
  }

  protected reload(): void {
    this.document.location.reload();
  }
}
