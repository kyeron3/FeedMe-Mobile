import { Component, computed, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { Theme } from '../../theme/theme';

/// Top bar: brand on the left, the theme switch, the sync and the settings on the right.
@Component({
  imports: [MatIconModule, RouterLink],
  selector: 'fm-header',
  styleUrl: './header.scss',
  templateUrl: './header.html',
})
export class Header {
  private readonly theme = inject(Theme);

  protected readonly isDark = computed(() => this.theme.theme() === 'dark');

  protected toggleTheme(): void {
    this.theme.toggle();
  }
}
