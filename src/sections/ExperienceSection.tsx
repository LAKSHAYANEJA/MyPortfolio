import { SectionShell } from '../components/SectionShell';
import { EXPERIENCE } from '../data/experience';

export function ExperienceSection() {
  return (
    <SectionShell
      id="experience"
      index="04"
      eyebrow="Experience"
      title="Work History"
      description="Hands-on software development experience contributing to production modules, testing, and collaborative engineering workflows."
    >
      <div className="space-y-10">
        {EXPERIENCE.map((item) => (
          <article key={`${item.company}-${item.period}`} className="space-y-6">
            <div className="flex flex-col gap-2 border-b border-line pb-5 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h3 className="text-2xl font-semibold tracking-tight text-ink">
                  {item.role}
                </h3>
                <p className="mt-1 text-base text-ink-secondary">
                  <span className="font-medium text-ink">{item.company}</span>
                  <span aria-hidden="true" className="mx-2 text-ink-muted">
                    ·
                  </span>
                  <span>{item.location}</span>
                </p>
              </div>
              <div className="font-mono text-xs text-ink-muted sm:text-right">
                <p className="tabular-nums text-ink">{item.period}</p>
                <p className="mt-1 uppercase tracking-wider">{item.type}</p>
              </div>
            </div>

            <p className="text-base leading-relaxed text-ink-secondary">{item.summary}</p>

            <ul className="space-y-3 text-sm leading-relaxed text-ink-secondary">
              {item.highlights.map((highlight) => (
                <li key={highlight} className="flex gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                  />
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>

            <div className="grid gap-6 border-t border-line pt-5 sm:grid-cols-2">
              <div>
                <h4 className="font-mono text-[11px] tracking-wider text-ink-muted uppercase">
                  Engineering Workflows
                </h4>
                <ul className="mt-2.5 flex flex-wrap gap-2">
                  {item.workflows.map((wf) => (
                    <li
                      key={wf}
                      className="rounded border border-line bg-subtle/60 px-2.5 py-1 text-xs text-ink-secondary"
                    >
                      {wf}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-mono text-[11px] tracking-wider text-ink-muted uppercase">
                  Stack Used
                </h4>
                <ul className="mt-2.5 flex flex-wrap gap-2">
                  {item.tech.map((tech) => (
                    <li
                      key={tech}
                      className="rounded border border-line bg-card px-2.5 py-1 font-mono text-xs text-ink"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </article>
        ))}
      </div>
    </SectionShell>
  );
}
