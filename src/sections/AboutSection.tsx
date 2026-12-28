import { SectionShell } from '../components/SectionShell';
import { SITE } from '../data/site';

export function AboutSection() {
  return (
    <SectionShell
      id="about"
      index="01"
      eyebrow="About"
      title="Practical engineering, shipped end to end."
    >
      <div className="space-y-6">
        <p className="text-xl leading-relaxed font-medium tracking-[-0.015em] text-ink sm:text-2xl">
          {SITE.about.lead}
        </p>

        <div className="space-y-4 text-base leading-relaxed text-ink-secondary">
          {SITE.about.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        <dl className="grid gap-6 border-t border-line pt-8 sm:grid-cols-3">
          {SITE.about.principles.map((item) => (
            <div key={item.label}>
              <dt className="font-mono text-xs font-medium tracking-wider text-accent uppercase">
                {item.label}
              </dt>
              <dd className="mt-2 text-sm leading-relaxed text-ink-secondary">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </SectionShell>
  );
}
