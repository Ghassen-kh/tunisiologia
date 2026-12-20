import { Injectable, effect, signal } from '@angular/core';

const STORAGE_KEY = 'tunisiologia.theme';

/** Toggles PrimeNG dark mode via the `.app-dark` class (see darkModeSelector in app.config). */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly dark = signal(
    localStorage.getItem(STORAGE_KEY)
      ? localStorage.getItem(STORAGE_KEY) === 'dark'
      : window.matchMedia('(prefers-color-scheme: dark)').matches,
  );

  constructor() {
    effect(() => {
      document.documentElement.classList.toggle('app-dark', this.dark());
      localStorage.setItem(STORAGE_KEY, this.dark() ? 'dark' : 'light');
    });
  }

  toggle(): void {
    this.dark.update((d) => !d);
  }
}
