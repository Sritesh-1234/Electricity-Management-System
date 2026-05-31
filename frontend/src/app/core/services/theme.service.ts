import { Injectable, signal } from '@angular/core';

import { STORAGE_KEYS } from '../constants/storage.constants';

/**
 * Global light/dark theme toggle.
 * Adds `.dark` class on <html> and persists user preference.
 */
@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  readonly isDark = signal(false);

  /** Call once on app startup */
  init(): void {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME);
    if (saved === 'dark') {
      this.setDark(true);
    } else if (saved === 'light') {
      this.setDark(false);
    }
    // else: keep light default
  }

  toggle(): void {
    this.setDark(!this.isDark());
  }

  setDark(enabled: boolean): void {
    document.documentElement.classList.toggle('dark', enabled);
    document.documentElement.setAttribute('data-theme', enabled ? 'dark' : 'light');
    localStorage.setItem(STORAGE_KEYS.THEME, enabled ? 'dark' : 'light');
    this.isDark.set(enabled);
  }
}
