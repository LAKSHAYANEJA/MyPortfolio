const ATTRIBUTION_KEY = 'portfolio_attribution_v1';

export interface AttributionData {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  referrer_host?: string;
  landing_path?: string;
}

const UTM_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
] as const;

declare global {
  interface Window {
    umami?: {
      track: (name: string, data?: Record<string, string>) => void;
    };
  }
}

function sanitizeValue(value: string | null | undefined, maxLength = 80): string | undefined {
  if (!value) return undefined;
  const cleaned = value.trim().replace(/[^\w.\-/ ]+/g, '').slice(0, maxLength);
  return cleaned.length > 0 ? cleaned : undefined;
}

export function extractAttribution(
  search: string,
  referrer: string,
  pathname = '/'
): AttributionData {
  const params = new URLSearchParams(search);
  const result: AttributionData = {};

  for (const key of UTM_KEYS) {
    const val = sanitizeValue(params.get(key));
    if (val) result[key] = val;
  }

  if (referrer) {
    try {
      const host = sanitizeValue(new URL(referrer).hostname, 100);
      if (host) result.referrer_host = host;
    } catch {
      // Ignore malformed referrer strings
    }
  }

  const safePath = sanitizeValue(pathname, 120);
  if (safePath) result.landing_path = safePath;

  return result;
}

export function getStoredAttribution(): AttributionData {
  if (typeof window === 'undefined') return {};
  try {
    const raw = sessionStorage.getItem(ATTRIBUTION_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? (parsed as AttributionData) : {};
  } catch {
    return {};
  }
}

function persistAttribution(data: AttributionData) {
  try {
    sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage restriction errors
  }
}

function injectScriptOnce(src: string, attrs: Record<string, string>) {
  if (document.querySelector(`script[src="${src}"]`)) return;
  const script = document.createElement('script');
  script.src = src;
  script.defer = true;
  for (const [key, value] of Object.entries(attrs)) {
    script.setAttribute(key, value);
  }
  document.head.appendChild(script);
}

let initialized = false;

export function initAnalytics(): AttributionData {
  if (typeof window === 'undefined') return {};

  const existing = getStoredAttribution();
  const hasFreshUtm = UTM_KEYS.some((k) => new URLSearchParams(window.location.search).has(k));

  const attribution =
    hasFreshUtm || Object.keys(existing).length === 0
      ? extractAttribution(window.location.search, document.referrer, window.location.pathname)
      : existing;

  persistAttribution(attribution);

  if (initialized) return attribution;
  initialized = true;

  // Optional Cloudflare Web Analytics token (alternatively auto-injected by Cloudflare Pages)
  const cfToken = import.meta.env.VITE_CF_ANALYTICS_TOKEN?.trim();
  if (cfToken) {
    injectScriptOnce('https://static.cloudflareinsights.com/beacon.min.js', {
      'data-cf-beacon': JSON.stringify({ token: cfToken }),
    });
  }

  // Optional Umami Cloud Free (privacy-friendly, cookie-free UTM + custom event analytics)
  const umamiId = import.meta.env.VITE_UMAMI_WEBSITE_ID?.trim();
  if (umamiId) {
    const umamiSrc =
      import.meta.env.VITE_UMAMI_SCRIPT_URL?.trim() || 'https://cloud.umami.is/script.js';
    injectScriptOnce(umamiSrc, {
      'data-website-id': umamiId,
    });
  }

  // Record arrival attribution once per session when a UTM tag or external referrer is present
  if (
    attribution.utm_source ||
    attribution.utm_campaign ||
    (attribution.referrer_host && attribution.referrer_host !== window.location.hostname)
  ) {
    trackEvent('session_attribution', attribution as Record<string, string>);
  }

  return attribution;
}

export function trackEvent(name: string, props: Record<string, string | undefined> = {}) {
  if (typeof window === 'undefined') return;

  const attribution = getStoredAttribution();
  const payload: Record<string, string> = {};

  for (const [k, v] of Object.entries(props)) {
    const clean = sanitizeValue(v, 100);
    if (clean) payload[k] = clean;
  }

  if (attribution.utm_source && !payload.utm_source) {
    payload.utm_source = attribution.utm_source;
  }
  if (attribution.utm_campaign && !payload.utm_campaign) {
    payload.utm_campaign = attribution.utm_campaign;
  }

  if (window.umami && typeof window.umami.track === 'function') {
    window.umami.track(name, payload);
  }
}
