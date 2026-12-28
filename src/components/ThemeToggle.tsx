import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';

interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className = '' }: ThemeToggleProps) {
  const { resolvedScheme, toggleTheme } = useTheme();
  const nextLabel = resolvedScheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={nextLabel}
      className={`inline-flex h-10 w-10 items-center justify-center rounded-md border border-line bg-bg text-ink-secondary transition-colors hover:border-line-strong hover:text-ink ${className}`}
    >
      <Sun className="theme-icon-sun h-4 w-4" aria-hidden="true" strokeWidth={1.75} />
      <Moon className="theme-icon-moon h-4 w-4" aria-hidden="true" strokeWidth={1.75} />
    </button>
  );
}
