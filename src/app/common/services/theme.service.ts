import {Injectable} from '@angular/core';

const THEME_STORAGE_KEY = 'app-theme';

export function applySavedTheme(): void {
  if(localStorage.getItem(THEME_STORAGE_KEY) === 'dark') {
    document.documentElement.classList.add('dark-theme');
  }
}

@Injectable()
export class ThemeService {

  public isDark = false;

  constructor() {
    this.isDark = document.documentElement.classList.contains('dark-theme');
  }

  public toggle(): void {
    this.isDark = !this.isDark;
    document.documentElement.classList.toggle('dark-theme', this.isDark);
    localStorage.setItem(THEME_STORAGE_KEY, this.isDark ? 'dark' : 'light');
  }
}