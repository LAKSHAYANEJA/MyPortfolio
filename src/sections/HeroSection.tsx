import { motion } from 'framer-motion';
import { ArrowDownRight, FileText, Github, Linkedin, Mail } from 'lucide-react';
import { SITE } from '../data/site';
import { trackEvent } from '../lib/analytics';

export function HeroSection() {
  return (
    <section
      id="top"
      className="mx-auto flex min-h-[calc(100dvh-4rem)] max-w-6xl flex-col justify-between px-5 pb-12 pt-16 sm:px-8 sm:pt-24 lg:pt-28"
    >
      <div className="max-w-4xl">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="mb-6 flex flex-wrap items-center gap-2.5 font-mono text-xs tracking-[0.14em] text-accent uppercase"
        >
          <span>{SITE.hero.eyebrow}</span>
          <span aria-hidden="true" className="h-1 w-1 rounded-full bg-line-strong" />
          <span className="text-ink-muted">{SITE.location}</span>
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
          className="text-[clamp(2.4rem,6vw,4.5rem)] leading-[1.06] font-semibold tracking-[-0.035em] text-ink text-balance"
        >
          {SITE.hero.headline}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="mt-7 max-w-2xl text-lg leading-relaxed text-ink-secondary sm:text-xl"
        >
          {SITE.hero.description}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="mt-10 flex flex-wrap items-center gap-3"
        >
          <a
            href="#projects"
            className="inline-flex min-h-11 items-center gap-2 rounded-md bg-ink px-5 py-2.5 text-sm font-medium text-bg no-underline transition-colors hover:bg-accent hover:text-accent-ink"
          >
            <span>View Projects</span>
            <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
          </a>

          <a
            href="#contact"
            className="inline-flex min-h-11 items-center gap-2 rounded-md border border-line-strong bg-bg px-5 py-2.5 text-sm font-medium text-ink no-underline transition-colors hover:border-ink hover:bg-subtle"
          >
            <span>Get in Touch</span>
          </a>

          <a
            href={SITE.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent('resume_download', { location: 'hero' })}
            className="inline-flex min-h-11 items-center gap-2 rounded-md border border-line bg-bg px-4 py-2.5 text-sm font-medium text-ink-secondary no-underline transition-colors hover:border-line-strong hover:text-ink"
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            <span>Resume</span>
          </a>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.25 }}
        className="mt-16 flex flex-col gap-5 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <a
            href={SITE.github}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent('external_link_click', { platform: 'github', location: 'hero' })}
            className="inline-flex min-h-10 items-center gap-2 text-sm text-ink-secondary no-underline transition-colors hover:text-ink"
          >
            <Github className="h-4 w-4" aria-hidden="true" />
            <span>GitHub</span>
          </a>
          <a
            href={SITE.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent('external_link_click', { platform: 'linkedin', location: 'hero' })}
            className="inline-flex min-h-10 items-center gap-2 text-sm text-ink-secondary no-underline transition-colors hover:text-ink"
          >
            <Linkedin className="h-4 w-4" aria-hidden="true" />
            <span>LinkedIn</span>
          </a>
          <a
            href={`mailto:${SITE.email}`}
            onClick={() => trackEvent('email_click', { location: 'hero' })}
            className="inline-flex min-h-10 items-center gap-2 text-sm text-ink-secondary no-underline transition-colors hover:text-ink"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            <span>{SITE.email}</span>
          </a>
        </div>

        <p className="font-mono text-[11px] tracking-tight text-ink-muted sm:text-xs sm:tracking-normal">
          Java · Spring Boot · Python · TypeScript · React
        </p>
      </motion.div>
    </section>
  );
}
