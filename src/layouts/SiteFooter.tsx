import { ArrowUp, FileText } from 'lucide-react';
import { SITE } from '../data/site';
import { trackEvent } from '../lib/analytics';

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-contact-line bg-contact-bg text-contact-muted">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="font-medium text-contact-ink">© {year} {SITE.name}</span>
          <span aria-hidden="true" className="text-contact-line">
            /
          </span>
          <span>{SITE.location}</span>
        </div>

        <div className="flex items-center gap-5">
          <a
            href={SITE.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent('resume_download', { location: 'footer' })}
            className="inline-flex min-h-10 items-center gap-1.5 text-contact-muted no-underline transition-colors hover:text-contact-ink"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Resume</span>
          </a>
          <a
            href="#top"
            className="inline-flex min-h-10 items-center gap-1.5 text-contact-muted no-underline transition-colors hover:text-contact-ink"
          >
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to top</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
