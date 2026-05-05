import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';

type ThemePreference = 'light' | 'dark' | 'system';
type ResolvedTheme = 'light' | 'dark';

const THEME_STORAGE_KEY = 'theme-preference';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly mediaQuery =
    isPlatformBrowser(this.platformId) &&
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)')
      : null;

  readonly preference = signal<ThemePreference>(this.getInitialPreference());
  readonly resolvedTheme = computed<ResolvedTheme>(() => {
    const preference = this.preference();

    if (preference === 'system') {
      return this.mediaQuery?.matches ? 'dark' : 'light';
    }

    return preference;
  });

  constructor() {
    this.applyTheme(this.resolvedTheme());

    this.mediaQuery?.addEventListener('change', () => {
      if (this.preference() === 'system') {
        this.applyTheme(this.resolvedTheme());
      }
    });
  }

  toggle(): void {
    this.setTheme(this.resolvedTheme() === 'dark' ? 'light' : 'dark');
  }

  setTheme(preference: ThemePreference): void {
    this.preference.set(preference);
    this.persistPreference(preference);
    this.applyTheme(this.resolvedTheme());
  }

  private getInitialPreference(): ThemePreference {
    if (!isPlatformBrowser(this.platformId)) {
      return 'system';
    }

    const rootPreference = this.document.documentElement.dataset['themePreference'];

    if (this.isThemePreference(rootPreference)) {
      return rootPreference;
    }

    const storedPreference = this.readStoredPreference();

    if (this.isThemePreference(storedPreference)) {
      return storedPreference;
    }

    return 'system';
  }

  private persistPreference(preference: ThemePreference): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    try {
      if (typeof window.localStorage?.setItem === 'function') {
        window.localStorage.setItem(THEME_STORAGE_KEY, preference);
      }
    } catch {
      // Ignore storage failures and keep the in-memory signal authoritative.
    }
  }

  private applyTheme(theme: ResolvedTheme): void {
    const root = this.document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;
    root.dataset['themePreference'] = this.preference();
  }

  private isThemePreference(value: string | null | undefined): value is ThemePreference {
    return value === 'light' || value === 'dark' || value === 'system';
  }

  private readStoredPreference(): string | null {
    try {
      return typeof window.localStorage?.getItem === 'function'
        ? window.localStorage.getItem(THEME_STORAGE_KEY)
        : null;
    } catch {
      return null;
    }
  }
}
