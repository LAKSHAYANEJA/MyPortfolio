import type { ReactNode } from 'react';

interface SectionShellProps {
  id: string;
  index: string;
  eyebrow: string;
  title: string;
  description?: string;
  children: ReactNode;
  fullWidthContent?: boolean;
}

export function SectionShell({
  id,
  index,
  eyebrow,
  title,
  description,
  children,
  fullWidthContent = false,
}: SectionShellProps) {
  return (
    <section
      id={id}
      tabIndex={-1}
      className="border-t border-line py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {fullWidthContent ? (
          <div>
            <div className="mb-12 grid gap-4 lg:grid-cols-12 lg:items-end lg:gap-8">
              <div className="lg:col-span-5">
                <p className="mb-3 flex items-center gap-2.5 font-mono text-xs tracking-wider text-accent uppercase">
                  <span className="tabular-nums">{index}</span>
                  <span aria-hidden="true" className="h-px w-6 bg-accent/50" />
                  <span>{eyebrow}</span>
                </p>
                <h2 className="text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
                  {title}
                </h2>
              </div>
              {description && (
                <p className="max-w-xl text-base leading-relaxed text-ink-secondary lg:col-span-7 lg:justify-self-end">
                  {description}
                </p>
              )}
            </div>
            {children}
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <p className="mb-3 flex items-center gap-2.5 font-mono text-xs tracking-wider text-accent uppercase">
                <span className="tabular-nums">{index}</span>
                <span aria-hidden="true" className="h-px w-6 bg-accent/50" />
                <span>{eyebrow}</span>
              </p>
              <h2 className="text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
                {title}
              </h2>
              {description && (
                <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-muted">
                  {description}
                </p>
              )}
            </div>
            <div className="lg:col-span-8">{children}</div>
          </div>
        )}
      </div>
    </section>
  );
}
