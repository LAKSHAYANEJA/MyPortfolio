import { SectionShell } from '../components/SectionShell';
import { SKILL_CATEGORIES } from '../data/skills';

export function SkillsSection() {
  return (
    <SectionShell
      id="skills"
      index="03"
      eyebrow="Capabilities"
      title="Technical Skills"
      description="Languages, frameworks, infrastructure, and tools used across shipped projects, coursework, and engineering internships."
    >
      <div className="divide-y divide-line border-y border-line">
        {SKILL_CATEGORIES.map((category) => (
          <div
            key={category.title}
            className="grid gap-3 py-5 sm:grid-cols-12 sm:items-baseline sm:gap-6"
          >
            <h3 className="font-mono text-xs font-medium tracking-wider text-ink-muted uppercase sm:col-span-4">
              {category.title}
            </h3>
            <ul className="flex flex-wrap gap-2 sm:col-span-8">
              {category.items.map((item) => (
                <li
                  key={item}
                  className="rounded border border-line bg-card px-2.5 py-1 text-sm text-ink"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </SectionShell>
  );
}
