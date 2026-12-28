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
  | { ok: true; mode: 'mailto'; href: string }
  | { ok: false; mode: 'api' | 'spam'; error: string };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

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

  const body = [
    message,
    '',
    '—',
    `From: ${name}`,
    `Reply-To: ${senderEmail}`,
  ].join('\n');

  const params = new URLSearchParams({
    subject,
    body,
  });

  // URLSearchParams encodes spaces as '+'; mailto clients prefer '%20'.
  return `mailto:${toEmail}?${params.toString().replace(/\+/g, '%20')}`;
}

export async function submitContactForm(
  values: ContactFormValues,
  toEmail: string,
  endpoint?: string,
  timeoutMs = 8000
): Promise<ContactSubmitResult> {
  // Silent honeypot check for automated spam bots
  if (values.botcheck && values.botcheck.trim().length > 0) {
    return { ok: false, mode: 'spam', error: 'Submission blocked.' };
  }

  const trimmedEndpoint = endpoint?.trim();
  if (!trimmedEndpoint) {
    return {
      ok: true,
      mode: 'mailto',
      href: buildMailtoHref(toEmail, values),
    };
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const isWeb3Forms = trimmedEndpoint.includes('api.web3forms.com');
    const web3Key = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY?.trim();

    const payload: Record<string, string> = {
      name: values.name.trim(),
      email: values.email.trim(),
      replyto: values.email.trim(),
      subject: values.subject.trim(),
      message: values.message.trim(),
      from_name: values.name.trim(),
    };

    if (isWeb3Forms && web3Key) {
      payload.access_key = web3Key;
    }

    const response = await fetch(trimmedEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        ok: false,
        mode: 'api',
        error: 'Could not send right now. Please try again or email directly.',
      };
    }

    return { ok: true, mode: 'api' };
  } catch {
    return {
      ok: false,
      mode: 'api',
      error: 'Network error while sending. Please try again or email directly.',
    };
  } finally {
    window.clearTimeout(timer);
  }
}
