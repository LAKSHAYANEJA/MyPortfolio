import { useCallback, useEffect, useState } from 'react';

type ColorScheme = 'light' | 'dark';

function getSystemScheme(): ColorScheme {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getStoredOverride(): ColorScheme | null {
  try {
    const val = localStorage.getItem('color-scheme');
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

function applyMeta(override: ColorScheme | null) {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta) {
    meta.content = override ?? 'light dark';
  }
}

export function useTheme() {
  const [override, setOverride] = useState<ColorScheme | null>(() => getStoredOverride());
  const [systemScheme, setSystemScheme] = useState<ColorScheme>(() => getSystemScheme());

  const resolvedScheme: ColorScheme = override ?? systemScheme;

  useEffect(() => {
    applyMeta(override);
  }, [override]);

  useEffect(() => {
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const onSystemChange = (event: MediaQueryListEvent) => {
      // Do NOT clear stored override when OS changes to match it.
      setSystemScheme(event.matches ? 'dark' : 'light');
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === 'color-scheme') {
        const next = event.newValue === 'light' || event.newValue === 'dark' ? event.newValue : null;
        setOverride(next);
        applyMeta(next);
      }
    };

    mql.addEventListener('change', onSystemChange);
    window.addEventListener('storage', onStorage);
    return () => {
      mql.removeEventListener('change', onSystemChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const toggleTheme = useCallback(() => {
    const currentSystem = getSystemScheme();
    const currentRendered = override ?? currentSystem;
    const target: ColorScheme = currentRendered === 'dark' ? 'light' : 'dark';

    // Two-state override model: if target matches current system preference,
    // remove the stored value so the site follows the system again.
    const nextOverride = target === currentSystem ? null : target;

    try {
      if (nextOverride) {
        localStorage.setItem('color-scheme', nextOverride);
      } else {
        localStorage.removeItem('color-scheme');
      }
    } catch {
      // Ignore storage errors (e.g., restricted browser privacy settings)
    }

    setOverride(nextOverride);
    applyMeta(nextOverride);
  }, [override]);

  return { resolvedScheme, override, toggleTheme };
}
