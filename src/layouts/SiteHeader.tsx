import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { NAV_ITEMS, SITE } from '../data/site';
import { useScrollSpy } from '../hooks/useScrollSpy';
import { ThemeToggle } from '../components/ThemeToggle';

const SECTION_IDS = NAV_ITEMS.map((item) => item.id);

export function SiteHeader() {
  const activeId = useScrollSpy(SECTION_IDS);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/92 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <a
          href="#top"
          className="inline-flex min-h-10 items-center gap-2.5 text-sm font-semibold tracking-tight text-ink no-underline"
        >
          <span className="inline-flex h-7 w-7 items-center justify-center rounded border border-line-strong bg-card font-mono text-xs font-medium text-ink">
            {SITE.monogram}
          </span>
          <span>{SITE.name}</span>
        </a>

        <div className="flex items-center gap-2 sm:gap-5">
          <nav aria-label="Primary" className="hidden md:block">
            <ul className="primary-nav-links flex items-center gap-6">
              {NAV_ITEMS.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      aria-current={isActive ? 'true' : undefined}
                      className={`relative inline-flex min-h-10 items-center text-sm no-underline transition-colors hover:text-ink ${
                        isActive ? 'text-ink font-medium' : 'text-ink-muted'
                      }`}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <ThemeToggle />

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-line bg-bg text-ink-secondary transition-colors hover:border-line-strong hover:text-ink md:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="border-t border-line bg-bg px-5 py-4 md:hidden"
        >
          <ul className="flex flex-col divide-y divide-line">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={isActive ? 'true' : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`flex min-h-11 items-center justify-between text-sm no-underline ${
                      isActive ? 'font-medium text-accent' : 'text-ink-secondary'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-accent"
                      />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
