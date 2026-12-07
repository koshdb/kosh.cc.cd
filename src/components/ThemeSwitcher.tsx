import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, Monitor, Moon, Sun } from 'lucide-react';
import {
  SITE_THEMES,
  getThemeOption,
  type SiteThemeId,
} from '../utils/themes';

interface ThemeSwitcherProps {
  themeId: SiteThemeId;
  resolvedScheme: 'dark' | 'light';
  onChangeTheme: (next: SiteThemeId) => void;
  compact?: boolean;
}

export function ThemeSwitcher({
  themeId,
  resolvedScheme,
  onChangeTheme,
  compact = false,
}: ThemeSwitcherProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const active = getThemeOption(themeId);
  const SchemeIcon =
    themeId === 'system'
      ? Monitor
      : resolvedScheme === 'dark'
        ? Moon
        : Sun;

  const systemOpt = SITE_THEMES.find((t) => t.id === 'system')!;
  const darkOpts = SITE_THEMES.filter((t) => t.scheme === 'dark');
  const lightOpts = SITE_THEMES.filter((t) => t.scheme === 'light');

  return (
    <div ref={rootRef} className="relative flex h-full items-stretch">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`Switch display theme (current: ${active.label})`}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex items-center gap-2 border-l border-[var(--hairline)] px-3.5 font-mono text-xs text-[var(--ink-muted)] hover:bg-[var(--surface-elevated)] hover:text-[var(--ink-strong)] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)] ${
          compact ? 'w-full justify-between border-l-0 border px-4 py-3' : 'h-full'
        }`}
      >
        <span className="inline-flex items-center gap-2 min-w-0">
          <SchemeIcon className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
          <span className="truncate text-[var(--ink-strong)]">
            {compact ? `Theme: ${active.label}` : active.label}
          </span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`h-3 w-3 shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label="Monitor display themes"
          className="absolute right-0 top-full z-50 mt-0.5 w-[310px] max-w-[92vw] border border-[var(--hairline-strong)] bg-[var(--surface)] shadow-[0_24px_48px_rgba(0,0,0,0.45)]"
        >
          <div className="border-b border-[var(--hairline)] px-3.5 py-2.5 flex items-center justify-between">
            <span className="hud-label text-[var(--ink-muted)]">Display Theme</span>
            <span className="font-mono text-[10px] text-[var(--accent)] uppercase">
              {resolvedScheme} active
            </span>
          </div>

          <div className="max-h-[70svh] overflow-y-auto p-1.5 space-y-2">
            {/* System default */}
            <ThemeOptionRow
              option={systemOpt}
              selected={themeId === systemOpt.id}
              onSelect={(id) => {
                onChangeTheme(id);
                setOpen(false);
              }}
            />

            <div>
              <p className="px-2 pb-1 pt-1 font-mono text-[10px] tracking-[0.14em] uppercase text-[var(--ink-faint)]">
                Dark &amp; OLED Monitors
              </p>
              <div className="space-y-0.5">
                {darkOpts.map((opt) => (
                  <ThemeOptionRow
                    key={opt.id}
                    option={opt}
                    selected={themeId === opt.id}
                    onSelect={(id) => {
                      onChangeTheme(id);
                      setOpen(false);
                    }}
                  />
                ))}
              </div>
            </div>

            <div>
              <p className="px-2 pb-1 pt-1 font-mono text-[10px] tracking-[0.14em] uppercase text-[var(--ink-faint)]">
                Light &amp; Daylight Monitors
              </p>
              <div className="space-y-0.5">
                {lightOpts.map((opt) => (
                  <ThemeOptionRow
                    key={opt.id}
                    option={opt}
                    selected={themeId === opt.id}
                    onSelect={(id) => {
                      onChangeTheme(id);
                      setOpen(false);
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ThemeOptionRow({
  option,
  selected,
  onSelect,
}: {
  option: (typeof SITE_THEMES)[number];
  selected: boolean;
  onSelect: (id: SiteThemeId) => void;
}) {
  return (
    <button
      type="button"
      role="menuitemradio"
      aria-checked={selected}
      onClick={() => onSelect(option.id)}
      className={`flex w-full items-center justify-between gap-3 px-2.5 py-2 text-left transition-colors cursor-pointer ${
        selected
          ? 'bg-[var(--accent-soft)] text-[var(--ink-strong)]'
          : 'text-[var(--ink)] hover:bg-[var(--surface-elevated)]'
      }`}
    >
      <span className="flex min-w-0 items-center gap-2.5">
        <span
          aria-hidden="true"
          className="inline-flex shrink-0 items-center gap-0.5 border border-[var(--hairline)] p-0.5 bg-[var(--canvas)]"
        >
          {option.swatches.map((hex, i) => (
            <span
              key={i}
              className="h-2.5 w-2.5"
              style={{ backgroundColor: hex }}
            />
          ))}
        </span>
        <span className="min-w-0">
          <span className="block truncate font-mono text-xs font-medium text-[var(--ink-strong)]">
            {option.label}
          </span>
          <span className="block truncate text-[11px] text-[var(--ink-muted)]">
            {option.situation}
          </span>
        </span>
      </span>
      {selected && <Check className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />}
    </button>
  );
}
