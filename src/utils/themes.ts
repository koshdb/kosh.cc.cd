import { useCallback, useEffect, useState } from 'react';

export type SiteThemeId =
  | 'system'
  | 'oled'
  | 'modern-dark'
  | 'warm-night'
  | 'hc-dark'
  | 'modern-light'
  | 'daylight'
  | 'paper'
  | 'hc-light';

export interface SiteThemeOption {
  id: SiteThemeId;
  label: string;
  situation: string;
  scheme: 'system' | 'dark' | 'light';
  swatches: [string, string, string];
  themeColor: string;
}

export const THEME_STORAGE_KEY = 'kosh-site-theme';

export const SITE_THEMES: SiteThemeOption[] = [
  {
    id: 'system',
    label: 'System Default',
    situation: 'Follow OS light / dark preference',
    scheme: 'system',
    swatches: ['#18191E', '#FAFAFC', '#5B7CFA'],
    themeColor: '#0B0D12',
  },
  {
    id: 'oled',
    label: 'True Black (OLED)',
    situation: 'Pitch black · Visible 1px borders',
    scheme: 'dark',
    swatches: ['#000000', '#2A313D', '#4EA1FF'],
    themeColor: '#000000',
  },
  {
    id: 'modern-dark',
    label: 'Modern Dark',
    situation: 'Balanced neutral dark · IPS / Mini-LED',
    scheme: 'dark',
    swatches: ['#14161B', '#2E333F', '#5B7CFA'],
    themeColor: '#14161B',
  },
  {
    id: 'warm-night',
    label: 'Warm Night (Low Blue)',
    situation: 'Evening low blue-light contrast',
    scheme: 'dark',
    swatches: ['#100D09', '#3D3222', '#FFA928'],
    themeColor: '#100D09',
  },
  {
    id: 'hc-dark',
    label: 'High Contrast Dark',
    situation: 'WCAG AAA dark · Bright rooms',
    scheme: 'dark',
    swatches: ['#050608', '#748199', '#38BDF8'],
    themeColor: '#050608',
  },
  {
    id: 'modern-light',
    label: 'Modern Light',
    situation: 'Balanced crisp daylight UI',
    scheme: 'light',
    swatches: ['#FAFAFC', '#D4DBE5', '#2563EB'],
    themeColor: '#FAFAFC',
  },
  {
    id: 'daylight',
    label: 'Daylight Glare-Cut',
    situation: 'Direct sun / reflective screens',
    scheme: 'light',
    swatches: ['#FFFFFF', '#94A3B8', '#1D4ED8'],
    themeColor: '#FFFFFF',
  },
  {
    id: 'paper',
    label: 'Soft Paper (Warm)',
    situation: 'Warm off-white · Reduced glare',
    scheme: 'light',
    swatches: ['#F5F1E6', '#CFC6B2', '#9A4D14'],
    themeColor: '#F5F1E6',
  },
  {
    id: 'hc-light',
    label: 'High Contrast Light',
    situation: 'Projector / TN display WCAG AAA',
    scheme: 'light',
    swatches: ['#FFFFFF', '#334155', '#0044CC'],
    themeColor: '#FFFFFF',
  },
];

export function normalizeThemeId(raw: string | null | undefined): SiteThemeId {
  if (!raw) return 'system';
  return SITE_THEMES.some((t) => t.id === raw) ? (raw as SiteThemeId) : 'system';
}

export function getThemeOption(id: SiteThemeId): SiteThemeOption {
  return SITE_THEMES.find((t) => t.id === id) || SITE_THEMES[0];
}

export function resolveEffectiveScheme(
  themeId: SiteThemeId,
  systemPrefersDark: boolean,
): 'dark' | 'light' {
  const opt = getThemeOption(themeId);
  if (opt.scheme === 'dark') return 'dark';
  if (opt.scheme === 'light') return 'light';
  return systemPrefersDark ? 'dark' : 'light';
}

export function applySiteThemeToDocument(themeId: SiteThemeId): void {
  if (typeof document === 'undefined') return;
  const opt = getThemeOption(themeId);
  const root = document.documentElement;
  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  const resolved = resolveEffectiveScheme(themeId, Boolean(prefersDark));

  root.dataset.siteTheme = themeId;
  root.dataset.scheme = resolved;
  root.classList.toggle('dark', resolved === 'dark');

  const metaScheme = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (metaScheme) {
    metaScheme.content =
      opt.scheme === 'system' ? 'light dark' : opt.scheme;
  }

  const metaColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (metaColor) {
    metaColor.content =
      opt.scheme === 'system'
        ? resolved === 'dark'
          ? '#14161B'
          : '#FAFAFC'
        : opt.themeColor;
  }
}

export function persistSiteTheme(themeId: SiteThemeId): void {
  applySiteThemeToDocument(themeId);
  if (typeof window === 'undefined') return;
  try {
    if (themeId === 'system') {
      window.localStorage.removeItem(THEME_STORAGE_KEY);
    } else {
      window.localStorage.setItem(THEME_STORAGE_KEY, themeId);
    }
  } catch {
    // Storage may be restricted in hardened browser sessions
  }
}

export function useSiteTheme(): {
  themeId: SiteThemeId;
  resolvedScheme: 'dark' | 'light';
  setThemeId: (next: SiteThemeId) => void;
} {
  const [themeId, setThemeIdState] = useState<SiteThemeId>('system');
  const [systemDark, setSystemDark] = useState(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    setSystemDark(mq.matches);

    let initial: SiteThemeId = 'system';
    try {
      initial = normalizeThemeId(window.localStorage.getItem(THEME_STORAGE_KEY));
    } catch {
      initial = 'system';
    }
    setThemeIdState(initial);
    applySiteThemeToDocument(initial);

    const onMediaChange = (ev: MediaQueryListEvent) => {
      setSystemDark(ev.matches);
      setThemeIdState((cur) => {
        applySiteThemeToDocument(cur);
        return cur;
      });
    };

    const onStorage = (ev: StorageEvent) => {
      if (ev.key === THEME_STORAGE_KEY) {
        const synced = normalizeThemeId(ev.newValue);
        setThemeIdState(synced);
        applySiteThemeToDocument(synced);
      }
    };

    mq.addEventListener('change', onMediaChange);
    window.addEventListener('storage', onStorage);
    return () => {
      mq.removeEventListener('change', onMediaChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const setThemeId = useCallback((next: SiteThemeId) => {
    setThemeIdState(next);
    persistSiteTheme(next);
  }, []);

  return {
    themeId,
    resolvedScheme: resolveEffectiveScheme(themeId, systemDark),
    setThemeId,
  };
}
