import { Moon, Sun } from 'lucide-react';
import type { SiteThemeId } from '../utils/themes';

interface ThemeSwitcherProps {
  themeId: SiteThemeId;
  resolvedScheme: 'dark' | 'light';
  onChangeTheme: (next: SiteThemeId) => void;
  compact?: boolean;
}

/**
 * Minimalist accessible 2-theme switcher (Near-Black Dark / Crisp Light).
 */
export function ThemeSwitcher({
  resolvedScheme,
  onChangeTheme,
  compact = false,
}: ThemeSwitcherProps) {
  const isDark = resolvedScheme === 'dark';

  return (
    <div
      role="group"
      aria-label="Color theme"
      className={`inline-flex items-stretch ${compact ? 'border border-[var(--hairline)]' : 'h-full border-l border-[var(--hairline)]'}`}
    >
      <button
        type="button"
        aria-pressed={isDark}
        aria-label="Switch to Dark theme"
        onClick={() => onChangeTheme('dark')}
        className={`inline-flex items-center gap-1.5 px-3 font-mono text-[11px] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)] ${
          compact ? 'py-2.5' : 'h-full'
        } ${
          isDark
            ? 'bg-[var(--surface-elevated)] text-[var(--ink-strong)] font-semibold'
            : 'text-[var(--ink-muted)] hover:text-[var(--ink-strong)]'
        }`}
      >
        <Moon className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
        <span>Dark</span>
      </button>
      <button
        type="button"
        aria-pressed={!isDark}
        aria-label="Switch to Light theme"
        onClick={() => onChangeTheme('light')}
        className={`inline-flex items-center gap-1.5 border-l border-[var(--hairline)] px-3 font-mono text-[11px] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)] ${
          compact ? 'py-2.5' : 'h-full'
        } ${
          !isDark
            ? 'bg-[var(--surface-elevated)] text-[var(--ink-strong)] font-semibold'
            : 'text-[var(--ink-muted)] hover:text-[var(--ink-strong)]'
        }`}
      >
        <Sun className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
        <span>Light</span>
      </button>
    </div>
  );
}
