import { DOCUMENT, inject, Service, signal } from '@angular/core';

export type ThemeName = 'light' | 'dark';

/** Where the chosen theme is remembered. index.html reads the same key before the first paint. */
const STORAGE_KEY = 'feedme.theme';

/** Matches the cross-fade in styles.scss. */
const SWITCH_MS = 300;

/**
 * Light or dark. The choice lives on the root element as data-theme, which is all the stylesheet
 * looks at; this service only keeps that attribute and the remembered choice in step.
 *
 * Dark is the default - it is the look the app is designed around.
 */
@Service()
export class Theme {
  private readonly document = inject(DOCUMENT);

  private readonly current = signal<ThemeName>(
    this.document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark',
  );

  readonly theme = this.current.asReadonly();

  toggle(): void {
    this.set(this.current() === 'dark' ? 'light' : 'dark');
  }

  set(theme: ThemeName): void {
    const root = this.document.documentElement;

    root.classList.add('fm-theme-switching');
    root.setAttribute('data-theme', theme);
    setTimeout(() => root.classList.remove('fm-theme-switching'), SWITCH_MS);

    this.current.set(theme);

    // Same reasoning as the signed-in user: a private window may refuse, and the theme still
    // applies for this visit.
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      /* remembering is a convenience, not a requirement */
    }
  }
}
