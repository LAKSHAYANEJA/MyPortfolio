import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { extractAttribution, getStoredAttribution } from '../lib/analytics';
import { getReferrerGreeting, type ReferrerGreeting } from '../lib/referrer';

export function ReferrerBanner() {
  const [greeting, setGreeting] = useState<ReferrerGreeting | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const fresh = extractAttribution(
      window.location.search,
      document.referrer,
      window.location.pathname
    );
    const hasFreshSignal = Boolean(fresh.utm_source || fresh.referrer_host);
    const attribution = hasFreshSignal ? fresh : getStoredAttribution();
    const matched = getReferrerGreeting(
      attribution,
      window.location.search,
      window.location.hostname
    );
    if (matched) {
      setGreeting(matched);
    }
  }, []);

  if (!greeting || dismissed) return null;

  return (
    <AnimatePresence>
      <motion.aside
        role="status"
        aria-live="polite"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 10 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="fixed bottom-20 left-4 z-40 max-w-sm rounded-lg border border-line-strong bg-card p-4 shadow-lg sm:bottom-6 sm:left-6"
      >
        <div className="flex items-start gap-3">
          <div className="flex-1">
            <p className="font-mono text-[10px] font-medium tracking-wider text-accent uppercase">
              {greeting.kind === 'resume' ? 'From Resume PDF' : 'Welcome'}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-ink">
              {greeting.message}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss welcome message"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-subtle hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </motion.aside>
    </AnimatePresence>
  );
}
