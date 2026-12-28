import type { AttributionData } from './analytics.ts';

export interface ReferrerGreeting {
  kind: 'resume' | 'social';
  message: string;
}

export const RESUME_GREETING =
  'Resume was not enough? I know that right. No worries gatchu, suit yourself here. Have fun reading about me. 📄✨';

export const SOCIAL_GREETING =
  'I get it, not every detail is shown there. This helps? Damnnnn it do. 😉🚀';

export function getReferrerGreeting(
  attribution: AttributionData,
  search = '',
  currentHostname = ''
): ReferrerGreeting | null {
  const params = new URLSearchParams(search);
  const rawSource = (attribution.utm_source || params.get('ref') || '').toLowerCase();
  const rawMedium = (attribution.utm_medium || '').toLowerCase();
  const refHost = (attribution.referrer_host || '').toLowerCase();
  const ownHost = currentHostname.toLowerCase();

  // Resume PDF arrival
  if (
    rawSource.includes('resume') ||
    rawSource.includes('cv') ||
    rawMedium === 'pdf'
  ) {
    return {
      kind: 'resume',
      message: RESUME_GREETING,
    };
  }

  // LinkedIn, GitHub, X/Twitter, WhatsApp, or any external referrer link
  if (
    rawSource.length > 0 ||
    (refHost.length > 0 && refHost !== ownHost && refHost !== 'localhost' && refHost !== '127.0.0.1')
  ) {
    return {
      kind: 'social',
      message: SOCIAL_GREETING,
    };
  }

  return null;
}
