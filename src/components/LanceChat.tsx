import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageSquare, Send, Sparkles, X } from 'lucide-react';
import { useLeetCodeStats } from '../hooks/useLeetCodeStats';
import { trackEvent } from '../lib/analytics';
import {
  LANCE_INTRO,
  LANCE_QUICK_PROMPTS,
  replyAsLance,
  type LanceMessage,
} from '../lib/lance';

let msgCounter = 1;
function createId() {
  msgCounter += 1;
  return `lance-msg-${msgCounter}`;
}

export function LanceChat() {
  const { stats } = useLeetCodeStats();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<LanceMessage[]>([
    { id: 'lance-intro', role: 'lance', text: LANCE_INTRO },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages, open]);

  const sendPrompt = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: LanceMessage = { id: createId(), role: 'user', text: trimmed };
    const lanceMsg: LanceMessage = {
      id: createId(),
      role: 'lance',
      text: replyAsLance(trimmed, stats, messages),
    };

    setMessages((prev) => [...prev, userMsg, lanceMsg]);
    setInput('');
    trackEvent('lance_chat_question', { length: String(trimmed.length) });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    sendPrompt(input);
  };

  const handleToggle = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next) trackEvent('lance_chat_open', {});
      return next;
    });
  };

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      <AnimatePresence>
        {open && (
          <motion.div
            id="lance-chat-panel"
            role="dialog"
            aria-label="Lance Vance Dance — Lakshay's assistant"
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="flex h-[min(32rem,calc(100dvh-6rem))] w-[min(23rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-xl border border-line-strong bg-card shadow-xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-line bg-subtle/80 px-4 py-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-accent text-accent-ink">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold tracking-tight text-ink">
                    Lance Vance Dance
                  </p>
                  <p className="font-mono text-[10px] tracking-wider text-ink-muted uppercase">
                    Lakshay-Only Assistant
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Lance chat"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-bg hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Messages */}
            <div
              ref={scrollRef}
              className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
              aria-live="polite"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <p
                    className={`max-w-[85%] rounded-lg px-3.5 py-2.5 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-ink text-bg'
                        : 'border border-line bg-subtle/60 text-ink'
                    }`}
                  >
                    {msg.text}
                  </p>
                </div>
              ))}

              {/* Quick prompts */}
              {messages.length <= 2 && (
                <div className="pt-1">
                  <p className="mb-2 font-mono text-[10px] tracking-wider text-ink-muted uppercase">
                    Quick asks
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {LANCE_QUICK_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => sendPrompt(prompt)}
                        className="rounded-full border border-line bg-bg px-2.5 py-1 text-xs text-ink-secondary transition-colors hover:border-accent hover:text-accent"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-line bg-bg p-3"
            >
              <label htmlFor="lance-chat-input" className="visually-hidden">
                Ask Lance Vance Dance about Lakshay Aneja
              </label>
              <input
                ref={inputRef}
                id="lance-chat-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask anything about Lakshay..."
                autoComplete="off"
                className="min-h-10 flex-1 rounded-md border border-line bg-card px-3 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Send message to Lance"
                disabled={!input.trim()}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-ink text-bg transition-colors hover:bg-accent hover:text-accent-ink disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fixed Launcher Button — never moves on scroll */}
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={open}
        aria-controls="lance-chat-panel"
        aria-label={open ? 'Close Lance Vance Dance chat' : 'Chat with Lance Vance Dance'}
        className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line-strong bg-ink px-4 py-2.5 text-sm font-medium text-bg shadow-lg transition-colors hover:bg-accent hover:text-accent-ink"
      >
        {open ? (
          <X className="h-4 w-4" aria-hidden="true" />
        ) : (
          <MessageSquare className="h-4 w-4" aria-hidden="true" />
        )}
        <span>{open ? 'Close Lance' : 'Ask Lance'}</span>
      </button>
    </div>
  );
}
