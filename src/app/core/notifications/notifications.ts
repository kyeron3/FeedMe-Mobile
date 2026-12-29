import { Service, signal } from '@angular/core';

/** How long a bar stays fully visible before it starts to go. */
const VISIBLE_MS = 5000;

/** Matches the CSS transition: the row is dropped once it has finished fading. */
const FADE_MS = 400;

/**
 * Past three the bars stop being a message and start being a wall - and a page that fires one
 * request per row can produce a dozen at once.
 */
const MAX_VISIBLE = 3;

/** A failure the user should know about, or a confirmation that something they asked for happened. */
export type NoticeKind = 'error' | 'success';

export interface Notice {
  id: number;
  kind: NoticeKind;
  message: string;
  /** True once the fade has begun. The template turns this into the transition. */
  leaving: boolean;
}

/**
 * What the app has to say that does not belong to any one page: a bar at the top of the screen,
 * gone five seconds later. Mostly failures; a success only where the change would otherwise go
 * unnoticed - a whole day filled in at once, say.
 *
 * The bar is deliberately not the only place an error can appear - a page that knows what the
 * user was trying to do still says so in its own words, and keeps saying it. This is for the
 * reason a change was refused, which would otherwise never reach the screen at all.
 */
@Service()
export class Notifications {
  private readonly items = signal<Notice[]>([]);

  readonly notices = this.items.asReadonly();

  private nextId = 1;

  error(message: string): void {
    this.show('error', message);
  }

  success(message: string): void {
    this.show('success', message);
  }

  private show(kind: NoticeKind, message: string): void {
    const text = message.trim();
    if (!text) return;

    // Twelve rows deleted at once, twelve identical failures: say it once. Only a notice still
    // on its way out is allowed to be repeated, since by then it has been read.
    const alreadyUp = this.items().some((n) => !n.leaving && n.kind === kind && n.message === text);
    if (alreadyUp) return;

    const id = this.nextId++;

    this.items.update((list) =>
      [...list, { id, kind, message: text, leaving: false }].slice(-MAX_VISIBLE),
    );

    setTimeout(() => this.startLeaving(id), VISIBLE_MS);
  }

  /** Clicking the close button. Fades out the same way rather than blinking off. */
  dismiss(id: number): void {
    this.startLeaving(id);
  }

  private startLeaving(id: number): void {
    // A notice pushed out by MAX_VISIBLE is already gone, and both updates below simply miss it.
    this.items.update((list) => list.map((n) => (n.id === id ? { ...n, leaving: true } : n)));

    setTimeout(() => this.items.update((list) => list.filter((n) => n.id !== id)), FADE_MS);
  }
}
