import { ArrowUpRight } from 'lucide-react';
import { SectionShell } from '../components/SectionShell';
import { ACHIEVEMENTS, EDUCATION } from '../data/experience';
import { useLeetCodeStats } from '../hooks/useLeetCodeStats';
import { trackEvent } from '../lib/analytics';
import { formatLeetCodeDetail } from '../lib/leetcode';

export function EducationSection() {
  const { stats, source } = useLeetCodeStats();

  return (
    <SectionShell
      id="education"
      index="05"
      eyebrow="Academic"
      title="Education & Recognition"
    >
      <div className="space-y-12">
        {/* Degree */}
        <article className="rounded-lg border border-line bg-card p-6 sm:p-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="font-mono text-xs tracking-wider text-accent uppercase">
                {EDUCATION.status}
              </p>
              <h3 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
                {EDUCATION.degree}
              </h3>
              <p className="mt-1 text-base text-ink-secondary">{EDUCATION.field}</p>
              <p className="mt-2 text-sm text-ink-muted">
                {EDUCATION.institution} · {EDUCATION.location}
              </p>
            </div>

            <div className="flex gap-6 border-t border-line pt-4 sm:flex-col sm:gap-2 sm:border-t-0 sm:pt-0 sm:text-right">
              <div>
                <p className="font-mono text-[11px] tracking-wider text-ink-muted uppercase">
                  Timeline
                </p>
                <p className="font-mono text-sm font-medium text-ink tabular-nums">
                  {EDUCATION.period}
                </p>
              </div>
              <div>
                <p className="font-mono text-[11px] tracking-wider text-ink-muted uppercase">
                  CGPA
                </p>
                <p className="font-mono text-sm font-medium text-ink tabular-nums">
                  {EDUCATION.cgpa}
                </p>
              </div>
            </div>
          </div>
        </article>

        {/* Verified Achievements & Certifications */}
        <div>
          <h3 className="font-mono text-xs font-medium tracking-wider text-ink-muted uppercase">
            Achievements &amp; Certifications
          </h3>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {ACHIEVEMENTS.map((item) => {
              const isLeetCode = item.label === 'LeetCode';
              const displayDetail = isLeetCode ? formatLeetCodeDetail(stats) : item.detail;

              return (
                <li
                  key={item.label}
                  data-leetcode-source={isLeetCode ? source : undefined}
                  className="flex flex-col gap-1.5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
                >
                  <div>
                    <span className="text-sm font-semibold text-ink">{item.label}</span>
                    <span className="mx-2 text-ink-muted" aria-hidden="true">
                      —
                    </span>
                    <span className="text-sm text-ink-secondary tabular-nums">{displayDetail}</span>
                  </div>
                  {item.href && item.linkText && (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackEvent('external_link_click', {
                          platform: item.label.toLowerCase(),
                          location: 'education',
                        })
                      }
                      className="inline-flex min-h-9 shrink-0 items-center gap-1 font-mono text-xs font-medium text-accent no-underline hover:underline"
                    >
                      <span>{item.linkText}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </SectionShell>
  );
}
