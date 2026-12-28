import { motion } from 'framer-motion';
import { ArrowUpRight, ChevronDown, Github, Play } from 'lucide-react';
import type { ProjectItem } from '../data/projects';
import { trackEvent } from '../lib/analytics';
import { ProjectPreview } from './ProjectPreview';

interface ProjectCardProps {
  project: ProjectItem;
}

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0.96, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="border-t border-line pt-12 first:border-t-0 first:pt-0"
    >
      {/* Project header */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-8">
        <div className="lg:col-span-8">
          <div className="mb-3 flex flex-wrap items-center gap-3 font-mono text-xs tracking-wider uppercase">
            <span className="text-accent tabular-nums">Project {project.index}</span>
            <span aria-hidden="true" className="h-1 w-1 rounded-full bg-line-strong" />
            <span className="text-ink-muted">{project.category}</span>
          </div>
          <h3 className="text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
            {project.name}
          </h3>
          {project.tagline && (
            <p className="mt-3 text-base font-medium text-accent sm:text-lg">
              “{project.tagline}”
            </p>
          )}
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-secondary">
            {project.summary}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 lg:col-span-4 lg:justify-end">
          {project.links.map((link) => {
            const Icon =
              link.kind === 'github' ? Github : link.kind === 'video' ? Play : ArrowUpRight;
            const isPrimary = link.kind === 'live';

            return (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent('project_link_click', {
                    project: project.id,
                    kind: link.kind,
                  })
                }
                className={`inline-flex min-h-10 items-center gap-1.5 rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                  isPrimary
                    ? 'bg-ink text-bg hover:bg-accent hover:text-accent-ink'
                    : 'border border-line-strong bg-bg text-ink hover:border-ink hover:bg-subtle'
                }`}
              >
                {link.kind === 'github' && <Icon className="h-4 w-4" aria-hidden="true" />}
                {link.kind === 'video' && <Icon className="h-3.5 w-3.5" aria-hidden="true" />}
                <span>{link.label}</span>
                {link.kind === 'live' && <Icon className="h-4 w-4" aria-hidden="true" />}
              </a>
            );
          })}
        </div>
      </div>

      {/* Technology stack */}
      <ul
        className="mt-6 flex flex-wrap gap-2"
        aria-label={`${project.name} technologies`}
      >
        {project.techStack.map((tech) => (
          <li
            key={tech}
            className="rounded border border-line bg-subtle/60 px-2.5 py-1 font-mono text-xs text-ink-secondary"
          >
            {tech}
          </li>
        ))}
      </ul>

      {/* Screenshot / Preview */}
      <div className="mt-8">
        <ProjectPreview project={project} />
      </div>

      {/* Verified engineering metrics */}
      <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line lg:grid-cols-4">
        {project.metrics.map((metric) => (
          <div key={metric.label} className="bg-card p-5">
            <p className="font-mono text-2xl font-medium tracking-tight text-ink tabular-nums sm:text-3xl">
              {metric.value}
            </p>
            <p className="mt-1 text-xs font-semibold tracking-wide text-ink uppercase">
              {metric.label}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
              {metric.context}
            </p>
          </div>
        ))}
      </div>

      {/* Optional connected ecosystem overview (Bell2Bite) */}
      {project.ecosystem && (
        <div className="mt-8 rounded-lg border border-line bg-subtle/45 p-6 sm:p-8">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] tracking-wider text-accent uppercase">
              Connected Architecture
            </p>
            <h4 className="mt-1.5 text-lg font-semibold tracking-tight text-ink">
              {project.ecosystem.heading}
            </h4>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              {project.ecosystem.description}
            </p>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {project.ecosystem.modules.map((mod) => (
              <div
                key={mod.code}
                className="flex flex-col justify-between rounded-md border border-line bg-card p-5"
              >
                <div>
                  <p className="font-mono text-xs font-medium text-accent">
                    {mod.code}. {mod.name}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-ink">{mod.subtitle}</p>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                    {mod.description}
                  </p>
                </div>
                <p className="mt-4 border-t border-line pt-3 font-mono text-[11px] text-ink-muted">
                  {mod.inputsOutputs}
                </p>
              </div>
            ))}
          </div>

          <blockquote className="mt-6 border-l-2 border-accent pl-4 text-sm leading-relaxed text-ink-secondary italic">
            “{project.ecosystem.visionStatement}”
          </blockquote>
        </div>
      )}

      {/* Expandable Case Study using native <details> */}
      <details
        className="case-study-details group mt-8 rounded-lg border border-line bg-card"
        onToggle={(event) => {
          if (event.currentTarget.open) {
            trackEvent('case_study_open', { project: project.id });
          }
        }}
      >
        <summary className="flex min-h-12 items-center justify-between gap-4 px-5 py-3.5 text-sm font-medium text-ink transition-colors hover:bg-subtle/60 sm:px-6">
          <span className="inline-flex items-center gap-2.5">
            <ChevronDown
              className="case-study-chevron h-4 w-4 text-accent"
              aria-hidden="true"
              strokeWidth={2}
            />
            <span>View Case Study — {project.name}</span>
          </span>
          <span className="hidden font-mono text-[11px] text-ink-muted sm:inline">
            Problem · Architecture · Contributions · Decisions
          </span>
        </summary>

        <div className="border-t border-line px-5 py-7 sm:px-8 sm:py-8">
          <div className="grid gap-10 lg:grid-cols-12">
            {/* Left column */}
            <div className="space-y-8 lg:col-span-7">
              <div>
                <h4 className="font-mono text-xs font-medium tracking-wider text-accent uppercase">
                  Problem Context
                </h4>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                  {project.caseStudy.problem}
                </p>
              </div>

              {project.caseStudy.research && (
                <div>
                  <h4 className="font-mono text-xs font-medium tracking-wider text-accent uppercase">
                    Primary Campus Research
                  </h4>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                    {project.caseStudy.research.summary}
                  </p>
                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    {project.caseStudy.research.findings.map((finding) => (
                      <div
                        key={finding.label}
                        className="rounded-md border border-line bg-subtle/50 p-3.5"
                      >
                        <p className="font-mono text-xl font-medium text-ink tabular-nums">
                          {finding.stat}
                        </p>
                        <p className="mt-1 text-xs leading-snug text-ink-muted">{finding.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h4 className="font-mono text-xs font-medium tracking-wider text-accent uppercase">
                  Architecture &amp; Flow
                </h4>
                <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-ink-secondary">
                  {project.caseStudy.architecture.map((item) => (
                    <li key={item} className="flex gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-mono text-xs font-medium tracking-wider text-accent uppercase">
                  Individual Engineering Contributions
                </h4>
                <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-ink-secondary">
                  {project.caseStudy.engineeringContributions.map((item) => (
                    <li key={item} className="flex gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ink-muted"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {project.caseStudy.teamContributions && (
                <div className="rounded-md border border-line bg-subtle/40 p-4">
                  <h4 className="font-mono text-xs font-medium tracking-wider text-ink uppercase">
                    Team / Co-Built Scope
                  </h4>
                  <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-ink-secondary">
                    {project.caseStudy.teamContributions.map((item) => (
                      <li key={item} className="flex gap-3">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-line-strong"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Right column */}
            <div className="space-y-8 lg:col-span-5">
              <div>
                <h4 className="font-mono text-xs font-medium tracking-wider text-accent uppercase">
                  Key Technology Decisions
                </h4>
                <dl className="mt-3 space-y-4">
                  {project.caseStudy.technologyDecisions.map((decision) => (
                    <div key={decision.choice} className="border-l border-line-strong pl-4">
                      <dt className="text-sm font-semibold text-ink">{decision.choice}</dt>
                      <dd className="mt-1 text-sm leading-relaxed text-ink-secondary">
                        {decision.reason}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div>
                <h4 className="font-mono text-xs font-medium tracking-wider text-accent uppercase">
                  Future Direction
                </h4>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink-secondary">
                  {project.caseStudy.futureDirection.map((item) => (
                    <li key={item} className="flex gap-3">
                      <span aria-hidden="true" className="font-mono text-xs text-ink-muted">
                        →
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </details>
    </motion.article>
  );
}
