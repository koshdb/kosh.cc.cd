import { useCallback, useEffect, useState } from 'react';

export type SiteThemeId = 'dark' | 'light';

export interface SiteThemeOption {
  id: SiteThemeId;
  label: string;
  situation: string;
  scheme: 'dark' | 'light';
  swatches: [string, string, string];
  themeColor: string;
}

export const THEME_STORAGE_KEY = 'kosh-site-theme';

export const SITE_THEMES: SiteThemeOption[] = [
  {
    id: 'dark',
    label: 'Dark',
    situation: 'Near-black minimal surface',
    scheme: 'dark',
    swatches: ['#050608', '#151923', '#5B7CFA'],
    themeColor: '#050608',
  },
  {
    id: 'light',
    label: 'Light',
    situation: 'Crisp high-clarity light surface',
    scheme: 'light',
    swatches: ['#FFFFFF', '#E2E8F0', '#2563EB'],
    themeColor: '#FFFFFF',
  },
];

export function normalizeThemeId(raw: string | null | undefined): SiteThemeId {
  if (!raw) return 'dark';
  if (
    raw === 'light' ||
    raw === 'modern-light' ||
    raw === 'daylight' ||
    raw === 'paper' ||
    raw === 'hc-light'
  ) {
    return 'light';
  }
  return 'dark';
}

export function getThemeOption(id: SiteThemeId): SiteThemeOption {
  return SITE_THEMES.find((t) => t.id === id) ?? SITE_THEMES[0];
}

export function resolveEffectiveScheme(
  themeId: SiteThemeId,
  _systemPrefersDark: boolean,
): 'dark' | 'light' {
  return themeId === 'light' ? 'light' : 'dark';
}

export function applySiteThemeToDocument(themeId: SiteThemeId): void {
  if (typeof document === 'undefined') return;
  const opt = getThemeOption(themeId);
  const root = document.documentElement;
  const resolved = opt.scheme;

  root.dataset.siteTheme = themeId;
  root.dataset.scheme = resolved;
  root.classList.toggle('dark', resolved === 'dark');

  const metaScheme = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (metaScheme) {
    metaScheme.content = resolved;
  }

  const metaColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (metaColor) {
    metaColor.content = opt.themeColor;
  }
}

export function persistSiteTheme(themeId: SiteThemeId): void {
  applySiteThemeToDocument(themeId);
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, themeId);
  } catch {
    // Storage may be restricted in hardened browser sessions
  }
}

export function useSiteTheme(): {
  themeId: SiteThemeId;
  resolvedScheme: 'dark' | 'light';
  setThemeId: (next: SiteThemeId) => void;
} {
  const [themeId, setThemeIdState] = useState<SiteThemeId>('dark');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let initial: SiteThemeId = 'dark';
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved) {
        initial = normalizeThemeId(saved);
      } else {
        const prefersLight = window.matchMedia?.('(prefers-color-scheme: light)').matches;
        initial = prefersLight ? 'light' : 'dark';
      }
    } catch {
      initial = 'dark';
    }
    setThemeIdState(initial);
    applySiteThemeToDocument(initial);

    const onStorage = (ev: StorageEvent) => {
      if (ev.key === THEME_STORAGE_KEY) {
        const synced = normalizeThemeId(ev.newValue);
        setThemeIdState(synced);
        applySiteThemeToDocument(synced);
      }
    };

    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const setThemeId = useCallback((next: SiteThemeId) => {
    setThemeIdState(next);
    persistSiteTheme(next);
  }, []);

  return {
    themeId,
    resolvedScheme: themeId,
    setThemeId,
  };
}
