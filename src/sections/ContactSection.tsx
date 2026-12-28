import { useId, useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  FileText,
  Github,
  Linkedin,
  Send,
} from 'lucide-react';
import { SITE } from '../data/site';
import { trackEvent } from '../lib/analytics';
import {
  buildMailtoHref,
  resolveContactEndpoint,
  submitContactForm,
  validateContactForm,
  type ContactFormErrors,
  type ContactFormValues,
} from '../lib/contact';

const INITIAL_VALUES: ContactFormValues = {
  name: '',
  email: '',
  subject: '',
  message: '',
  botcheck: '',
};

const CONTACT_ENDPOINT = resolveContactEndpoint();

export function ContactSection() {
  const [copied, setCopied] = useState(false);
  const [values, setValues] = useState<ContactFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'sent' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [fallbackHref, setFallbackHref] = useState('');

  const formId = useId();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setCopied(true);
      trackEvent('email_copy', { location: 'contact' });
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Clipboard API unavailable — leave direct email link as primary action
    }
  };

  const handleChange = (field: keyof ContactFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (field !== 'botcheck' && errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (status === 'sent' || status === 'error') {
      setStatus('idle');
      setStatusMessage('');
      setFallbackHref('');
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationErrors = validateContactForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setStatus('error');
      setStatusMessage('Please review the highlighted fields before sending.');
      return;
    }

    setErrors({});
    setStatus('submitting');
    setStatusMessage('');
    setFallbackHref('');

    const result = await submitContactForm(values, SITE.email, CONTACT_ENDPOINT);

    if (result.ok) {
      setStatus('sent');
      setStatusMessage(
        `Sent! Your message is on its way straight to Lakshay (${SITE.email}). No email app needed. 📬✅`
      );
      setValues(INITIAL_VALUES);
      trackEvent('contact_form_submit', { mode: 'api', status: 'success' });
      return;
    }

    setStatus('error');
    setStatusMessage(result.error);
    setFallbackHref(result.fallbackHref || buildMailtoHref(SITE.email, values));
    trackEvent('contact_form_submit', { mode: 'api', status: result.mode });
  };

  const inputClass =
    'mt-1.5 block w-full rounded-md border border-contact-line bg-contact-bg px-3.5 py-2.5 text-sm text-contact-ink placeholder:text-contact-muted/60 transition-colors focus:border-[#63c5c9] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#63c5c9]/40';

  return (
    <section
      id="contact"
      tabIndex={-1}
      className="bg-contact-bg py-20 text-contact-ink sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start lg:gap-14">
          {/* Left column: intro & direct channels */}
          <div className="lg:col-span-5">
            <p className="mb-4 flex items-center gap-2.5 font-mono text-xs tracking-wider text-contact-muted uppercase">
              <span className="tabular-nums">06</span>
              <span aria-hidden="true" className="h-px w-6 bg-contact-muted/50" />
              <span>Contact</span>
            </p>
            <h2 className="text-3xl font-semibold tracking-[-0.03em] text-contact-ink sm:text-4xl text-balance">
              Let’s talk about engineering, products, or collaboration.
            </h2>

            <p className="mt-4 inline-flex items-center gap-2 rounded-md border border-contact-line bg-white/[0.04] px-3.5 py-2 text-sm font-medium text-contact-ink">
              <span>Still doubts on me? Just drop a mail. We talk! 🤝📬</span>
            </p>

            <p className="mt-4 text-base leading-relaxed text-contact-muted">
              Type your message in the form and hit send — it goes straight to my inbox without
              leaving this page.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-2.5">
              <a
                href={`mailto:${SITE.email}`}
                onClick={() => trackEvent('email_click', { location: 'contact' })}
                className="inline-flex min-h-11 items-center gap-2 rounded-md bg-contact-ink px-4 py-2.5 text-sm font-medium text-contact-bg no-underline transition-opacity hover:opacity-90"
              >
                <span>{SITE.email}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={handleCopy}
                aria-label={copied ? 'Email copied to clipboard' : 'Copy email address'}
                className="inline-flex min-h-11 items-center gap-2 rounded-md border border-contact-line px-3.5 py-2.5 text-sm font-medium text-contact-ink transition-colors hover:border-contact-muted"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copy email</span>
                  </>
                )}
              </button>
              <span className="visually-hidden" aria-live="polite">
                {copied ? 'Email address copied to clipboard.' : ''}
              </span>
            </div>

            <ul className="mt-10 divide-y divide-contact-line border-y border-contact-line">
              <li>
                <a
                  href={SITE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent('external_link_click', { platform: 'github', location: 'contact' })
                  }
                  className="flex min-h-12 items-center justify-between gap-4 py-3 text-sm text-contact-ink no-underline transition-colors hover:text-contact-muted"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Github className="h-4 w-4" aria-hidden="true" />
                    GitHub
                  </span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={SITE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent('external_link_click', { platform: 'linkedin', location: 'contact' })
                  }
                  className="flex min-h-12 items-center justify-between gap-4 py-3 text-sm text-contact-ink no-underline transition-colors hover:text-contact-muted"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Linkedin className="h-4 w-4" aria-hidden="true" />
                    LinkedIn
                  </span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={SITE.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent('resume_download', { location: 'contact' })}
                  className="flex min-h-12 items-center justify-between gap-4 py-3 text-sm text-contact-ink no-underline transition-colors hover:text-contact-muted"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <FileText className="h-4 w-4" aria-hidden="true" />
                    Download Resume (PDF)
                  </span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>

          {/* Right column: direct-send message form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              aria-labelledby={`${formId}-heading`}
              className="rounded-lg border border-contact-line bg-white/[0.03] p-6 sm:p-8"
            >
              <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
                <h3
                  id={`${formId}-heading`}
                  className="text-lg font-semibold tracking-tight text-contact-ink"
                >
                  Send a message
                </h3>
                <span className="font-mono text-[11px] text-contact-muted">
                  Direct inbox delivery · No redirect
                </span>
              </div>

              {/* Honeypot anti-spam field */}
              <div className="visually-hidden" aria-hidden="true">
                <label htmlFor={`${formId}-botcheck`}>Leave this field blank</label>
                <input
                  id={`${formId}-botcheck`}
                  type="text"
                  name="botcheck"
                  tabIndex={-1}
                  autoComplete="off"
                  value={values.botcheck ?? ''}
                  onChange={(e) => handleChange('botcheck', e.target.value)}
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor={`${formId}-name`}
                    className="block font-mono text-xs tracking-wider text-contact-muted uppercase"
                  >
                    Name
                  </label>
                  <input
                    id={`${formId}-name`}
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Your name"
                    value={values.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    aria-invalid={errors.name ? 'true' : undefined}
                    aria-describedby={errors.name ? `${formId}-name-error` : undefined}
                    className={`${inputClass} ${errors.name ? 'border-amber-400' : ''}`}
                  />
                  {errors.name && (
                    <p id={`${formId}-name-error`} className="mt-1.5 text-xs text-amber-300">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor={`${formId}-email`}
                    className="block font-mono text-xs tracking-wider text-contact-muted uppercase"
                  >
                    Email
                  </label>
                  <input
                    id={`${formId}-email`}
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={values.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    aria-invalid={errors.email ? 'true' : undefined}
                    aria-describedby={errors.email ? `${formId}-email-error` : undefined}
                    className={`${inputClass} ${errors.email ? 'border-amber-400' : ''}`}
                  />
                  {errors.email && (
                    <p id={`${formId}-email-error`} className="mt-1.5 text-xs text-amber-300">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor={`${formId}-subject`}
                  className="block font-mono text-xs tracking-wider text-contact-muted uppercase"
                >
                  Subject
                </label>
                <input
                  id={`${formId}-subject`}
                  name="subject"
                  type="text"
                  required
                  placeholder="Role, project idea, or quick question"
                  value={values.subject}
                  onChange={(e) => handleChange('subject', e.target.value)}
                  aria-invalid={errors.subject ? 'true' : undefined}
                  aria-describedby={errors.subject ? `${formId}-subject-error` : undefined}
                  className={`${inputClass} ${errors.subject ? 'border-amber-400' : ''}`}
                />
                {errors.subject && (
                  <p id={`${formId}-subject-error`} className="mt-1.5 text-xs text-amber-300">
                    {errors.subject}
                  </p>
                )}
              </div>

              <div className="mt-5">
                <label
                  htmlFor={`${formId}-message`}
                  className="block font-mono text-xs tracking-wider text-contact-muted uppercase"
                >
                  Message
                </label>
                <textarea
                  id={`${formId}-message`}
                  name="message"
                  required
                  rows={5}
                  placeholder="Write your message here..."
                  value={values.message}
                  onChange={(e) => handleChange('message', e.target.value)}
                  aria-invalid={errors.message ? 'true' : undefined}
                  aria-describedby={errors.message ? `${formId}-message-error` : undefined}
                  className={`${inputClass} resize-y ${errors.message ? 'border-amber-400' : ''}`}
                />
                {errors.message && (
                  <p id={`${formId}-message-error`} className="mt-1.5 text-xs text-amber-300">
                    {errors.message}
                  </p>
                )}
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-contact-ink px-5 py-2.5 text-sm font-medium text-contact-bg transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>{status === 'submitting' ? 'Sending…' : 'Send message'}</span>
                </button>

                <p className="text-xs text-contact-muted">
                  Sent directly to my inbox with your email as Reply-To.
                </p>
              </div>

              <div aria-live="polite" className="mt-4">
                {status === 'sent' && (
                  <p className="rounded-md border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
                    {statusMessage}
                  </p>
                )}
                {status === 'error' && statusMessage && (
                  <p className="rounded-md border border-amber-400/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
                    {statusMessage}
                    {fallbackHref && (
                      <>
                        {' '}
                        <a
                          href={fallbackHref}
                          className="underline underline-offset-4 hover:text-contact-ink"
                        >
                          Open email app instead
                        </a>
                      </>
                    )}
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
