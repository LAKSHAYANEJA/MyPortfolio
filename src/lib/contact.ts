export interface ContactFormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
  botcheck?: string;
}

export type ContactFormErrors = Partial<Record<'name' | 'email' | 'subject' | 'message', string>>;

export type ContactSubmitResult =
  | { ok: true; mode: 'api' }
  | { ok: false; mode: 'api' | 'spam' | 'activation'; error: string; fallbackHref?: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const DEFAULT_FORMSUBMIT_ENDPOINT = 'https://formsubmit.co/ajax/lakshayaneja2@gmail.com';

export function resolveContactEndpoint(): string {
  const explicit = import.meta.env.VITE_CONTACT_FORM_ENDPOINT?.trim();
  if (explicit) return explicit;

  const web3Key = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY?.trim();
  if (web3Key) return 'https://api.web3forms.com/submit';

  // Free, zero-backend, zero-key direct email delivery to lakshayaneja2@gmail.com
  return DEFAULT_FORMSUBMIT_ENDPOINT;
}

export function validateContactForm(values: ContactFormValues): ContactFormErrors {
  const errors: ContactFormErrors = {};

  if (values.name.trim().length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }

  if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (values.subject.trim().length < 3) {
    errors.subject = 'Please add a short subject line.';
  }

  if (values.message.trim().length < 10) {
    errors.message = 'Please write a message (at least 10 characters).';
  }

  return errors;
}

export function buildMailtoHref(toEmail: string, values: ContactFormValues): string {
  const name = values.name.trim();
  const senderEmail = values.email.trim();
  const subject = values.subject.trim();
  const message = values.message.trim();

  const body = [message, '', '—', `From: ${name}`, `Reply-To: ${senderEmail}`].join('\n');
  const params = new URLSearchParams({ subject, body });
  return `mailto:${toEmail}?${params.toString().replace(/\+/g, '%20')}`;
}

export function buildContactPayload(values: ContactFormValues, endpoint: string): Record<string, string> {
  const name = values.name.trim();
  const email = values.email.trim();
  const subject = values.subject.trim();
  const message = values.message.trim();

  if (endpoint.includes('formsubmit.co')) {
    return {
      name,
      email,
      _replyto: email,
      _subject: `[Portfolio] ${subject}`,
      message,
      _template: 'table',
      _captcha: 'false',
      _honey: '',
    };
  }

  const payload: Record<string, string> = {
    name,
    email,
    replyto: email,
    subject,
    message,
    from_name: name,
  };

  if (endpoint.includes('api.web3forms.com')) {
    const web3Key =
      typeof import.meta !== 'undefined' ? import.meta.env?.VITE_WEB3FORMS_ACCESS_KEY?.trim() : '';
    if (web3Key) payload.access_key = web3Key;
  }

  return payload;
}

export async function submitContactForm(
  values: ContactFormValues,
  toEmail: string,
  endpoint?: string,
  timeoutMs = 10000
): Promise<ContactSubmitResult> {
  // Silent honeypot check for automated spam bots
  if (values.botcheck && values.botcheck.trim().length > 0) {
    return { ok: false, mode: 'spam', error: 'Submission blocked.' };
  }

  const targetEndpoint = endpoint?.trim() || DEFAULT_FORMSUBMIT_ENDPOINT;
  const fallbackHref = buildMailtoHref(toEmail, values);
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(targetEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(buildContactPayload(values, targetEndpoint)),
      signal: controller.signal,
    });

    let body: { success?: boolean | string; message?: string } = {};
    try {
      body = (await response.json()) as { success?: boolean | string; message?: string };
    } catch {
      body = {};
    }

    const msg = typeof body.message === 'string' ? body.message : '';

    // FormSubmit sends a one-time activation email to the inbox owner on the very first submission
    if (msg.toLowerCase().includes('activation') || msg.toLowerCase().includes('confirm your email')) {
      return {
        ok: false,
        mode: 'activation',
        error:
          'Almost ready! FormSubmit just sent a one-time activation link to Lakshay’s email. Once activated, messages deliver straight here automatically.',
        fallbackHref,
      };
    }

    if (!response.ok || body.success === false || body.success === 'false') {
      return {
        ok: false,
        mode: 'api',
        error: 'Could not deliver right now. Please try again or use direct email below.',
        fallbackHref,
      };
    }

    return { ok: true, mode: 'api' };
  } catch {
    return {
      ok: false,
      mode: 'api',
      error: 'Network issue prevented sending. Try again or use direct email below.',
      fallbackHref,
    };
  } finally {
    window.clearTimeout(timer);
  }
}
