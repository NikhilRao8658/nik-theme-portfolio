import { Fragment, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FileText, Handshake, Linkedin, Mail, MessageCircle, RotateCcw, Send, X } from 'lucide-react';
import { profile } from '../data/portfolio';
import { scrollToId } from '../lib/scroll';
import WhatsAppIcon from './ui/WhatsAppIcon';

/**
 * Portfolio assistant. Streams answers from /api/chat (api/chat.ts), which proxies Google Gemini
 * with a system prompt built from data/portfolio.ts. "Let's collaborate" is answered locally.
 */

type Msg = { role: 'user' | 'assistant'; content: string; actions?: boolean };

const FIRST = profile.first;
const GREETING = `Hi! I'm ${FIRST}'s assistant. Ask me about his skills, experience or projects.`;
const SUGGESTIONS = ['What is his tech stack?', 'Tell me about his experience', 'Which projects has he built?', 'How can I contact him?'];
const COLLAB_REPLY = `That's great to hear! ${FIRST} is always happy to talk about new projects, roles and collaborations. Pick how you'd like to reach him:`;
const HISTORY_LIMIT = 10;
const TEASER_DELAY_MS = 4500;
const TEASER_VISIBLE_MS = 12000;
const EASE = [0.16, 1, 0.3, 1] as const;

// Turn URLs and email addresses in a reply into links (no HTML injection).
const LINK_RE = /(https?:\/\/[^\s)]+|[\w.+-]+@[\w-]+\.[\w.-]+)/g;
function Linkified({ text }: { text: string }) {
  return (
    <>
      {text.split(LINK_RE).map((part, i) => {
        if (i % 2 === 0) return <Fragment key={i}>{part}</Fragment>;
        const clean = part.replace(/[.,]+$/, '');
        const href = clean.includes('@') && !clean.startsWith('http') ? `mailto:${clean}` : clean;
        return (
          <Fragment key={i}>
            <a href={href} target="_blank" rel="noopener noreferrer" className="underline decoration-faint underline-offset-2 hover:decoration-fg">
              {clean}
            </a>
            {part.slice(clean.length)}
          </Fragment>
        );
      })}
    </>
  );
}

// Paragraphs and bullet lists; "- Label: detail" bullets get a bold label.
const BULLET_RE = /^\s*(?:[-*•]|\d+[.)])\s+/;
function Reply({ text }: { text: string }) {
  const blocks: ({ type: 'p'; text: string } | { type: 'list'; items: string[] })[] = [];
  for (const raw of text.replace(/\*\*|__/g, '').split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (BULLET_RE.test(line)) {
      const item = line.replace(BULLET_RE, '');
      const last = blocks[blocks.length - 1];
      if (last?.type === 'list') last.items.push(item);
      else blocks.push({ type: 'list', items: [item] });
    } else blocks.push({ type: 'p', text: line });
  }
  return (
    <div className="space-y-2">
      {blocks.map((b, i) =>
        b.type === 'p' ? (
          <p key={i}>
            <Linkified text={b.text} />
          </p>
        ) : (
          <ul key={i} className="space-y-1.5">
            {b.items.map((item, j) => {
              const cut = item.indexOf(': ');
              return (
                <li key={j} className="flex gap-2">
                  <span className="mt-[0.6em] h-1 w-1 shrink-0 rounded-full bg-current opacity-50" />
                  <span>
                    {cut > 0 && cut <= 90 ? (
                      <>
                        <strong className="font-medium">{item.slice(0, cut)}:</strong> <Linkified text={item.slice(cut + 2)} />
                      </>
                    ) : (
                      <Linkified text={item} />
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        ),
      )}
    </div>
  );
}

function Chip({ children, onClick, disabled, solid }: { children: React.ReactNode; onClick: () => void; disabled?: boolean; solid?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12.5px] whitespace-nowrap transition-colors duration-300 disabled:opacity-40 ${
        solid ? 'border-fg bg-fg text-bg' : 'border-line text-muted hover:border-fg hover:text-fg'
      }`}
    >
      {children}
    </button>
  );
}

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const show = window.setTimeout(() => setTeaser(true), TEASER_DELAY_MS);
    const hide = window.setTimeout(() => setTeaser(false), TEASER_DELAY_MS + TEASER_VISIBLE_MS);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, []);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, open]);

  useEffect(() => {
    if (!open) return;
    setTeaser(false);
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const collaborate = () => {
    if (loading) return;
    setMessages((prev) => [...prev, { role: 'user', content: "Let's collaborate!" }, { role: 'assistant', content: COLLAB_REPLY, actions: true }]);
  };

  const startOver = () => {
    abortRef.current?.abort();
    setMessages([]);
    setInput('');
    setLoading(false);
    inputRef.current?.focus();
  };

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || loading) return;
    setInput('');
    const history: Msg[] = [...messages, { role: 'user', content }];
    setMessages([...history, { role: 'assistant', content: '' }]);
    setLoading(true);
    const controller = new AbortController();
    abortRef.current = controller;
    const setReply = (fn: (prev: string) => string) =>
      setMessages((prev) => {
        const next = [...prev];
        next[next.length - 1] = { role: 'assistant', content: fn(next[next.length - 1].content) };
        return next;
      });

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history.slice(-HISTORY_LIMIT).map(({ role, content }) => ({ role, content })) }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Something went wrong. Please try again.');
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setReply((prev) => prev + chunk);
      }
      setReply((prev) => prev || `Sorry, I couldn't answer that. You can email ${profile.email}.`);
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      setReply(() => (err as Error).message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  };

  const last = messages[messages.length - 1];
  const waiting = loading && last?.role === 'assistant' && !last.content;
  const bubble = 'max-w-[86%] rounded-2xl px-4 py-2.5 text-[14px] leading-relaxed';

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={`Chat with ${FIRST}'s assistant`}
            data-lenis-prevent
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97, transition: { duration: 0.25 } }}
            transition={{ duration: 0.5, ease: EASE }}
            className="fixed right-3 bottom-24 left-3 z-[70] flex h-[min(620px,calc(100svh-8rem))] origin-bottom-right flex-col overflow-hidden rounded-[18px] border border-line bg-bg shadow-[var(--shadow)] sm:left-auto sm:w-[400px] md:right-8"
          >
            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="relative grid h-9 w-9 place-items-center rounded-full bg-accent font-display text-lg font-extrabold text-on-accent">
                  {profile.initial}
                  <span className="absolute -right-0.5 -bottom-0.5 h-3 w-3 rounded-full border-2 border-bg bg-emerald-500" />
                </span>
                <span>
                  <span className="block text-[15px] font-medium tracking-[-0.02em]">{FIRST}'s assistant</span>
                  <span className="block font-mono text-[10px] tracking-[0.12em] text-muted uppercase">AI · may be imperfect</span>
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                {messages.length > 0 && (
                  <button type="button" onClick={startOver} aria-label="Start over" title="Start over" className="grid h-8 w-8 place-items-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-fg">
                    <RotateCcw size={15} />
                  </button>
                )}
                <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="grid h-8 w-8 place-items-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-fg">
                  <X size={16} />
                </button>
              </div>
            </div>

            <div ref={scrollRef} aria-live="polite" className="flex flex-1 flex-col gap-3 overflow-y-auto overscroll-contain px-5 py-5">
              <div className={`${bubble} self-start bg-surface-2`}>{GREETING}</div>
              {messages.length === 0 && (
                <div className="flex flex-wrap gap-2">
                  <Chip solid onClick={collaborate}>
                    <Handshake size={13} /> Let's collaborate
                  </Chip>
                  <a href={profile.whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#25D366] px-3 py-1.5 text-[12.5px] font-medium whitespace-nowrap text-white transition-colors hover:bg-[#1da851]">
                    <WhatsAppIcon size={13} /> Chat on WhatsApp
                  </a>
                  {SUGGESTIONS.map((s) => (
                    <Chip key={s} onClick={() => send(s)}>
                      {s}
                    </Chip>
                  ))}
                </div>
              )}
              {messages.map((m, i) =>
                m.role === 'assistant' && !m.content ? null : (
                  <Fragment key={i}>
                    <div className={`${bubble} ${m.role === 'user' ? 'self-end bg-fg text-bg' : 'self-start bg-surface-2'}`}>
                      {m.role === 'assistant' ? <Reply text={m.content} /> : m.content}
                    </div>
                    {m.actions && (
                      <div className="flex flex-wrap gap-2">
                        <a href={profile.whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-3 py-1.5 text-[12.5px] font-medium text-white hover:bg-[#1da851]">
                          <WhatsAppIcon size={13} /> WhatsApp
                        </a>
                        <a href={`mailto:${profile.email}?subject=${encodeURIComponent("Let's collaborate")}`} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[12.5px] hover:border-fg">
                          <Mail size={13} /> Email him
                        </a>
                        <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[12.5px] hover:border-fg">
                          <Linkedin size={13} /> LinkedIn
                        </a>
                        <a href={profile.resume} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[12.5px] hover:border-fg">
                          <FileText size={13} /> Résumé
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            setOpen(false);
                            scrollToId('contact');
                          }}
                          className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[12.5px] hover:border-fg"
                        >
                          Contact section
                        </button>
                      </div>
                    )}
                  </Fragment>
                ),
              )}
              {waiting && (
                <div className={`${bubble} flex items-center gap-1 self-start bg-surface-2`} aria-label="Assistant is typing">
                  {[0, 1, 2].map((d) => (
                    <motion.span
                      key={d}
                      className="h-1.5 w-1.5 rounded-full bg-fg"
                      animate={{ opacity: [0.25, 1, 0.25] }}
                      transition={{ duration: 1.2, repeat: Infinity, delay: d * 0.18 }}
                    />
                  ))}
                </div>
              )}
            </div>

            {messages.length > 0 && (
              <div className="flex gap-2 overflow-x-auto border-t border-line px-5 py-3" aria-label="Quick options">
                <Chip solid onClick={collaborate} disabled={loading}>
                  <Handshake size={13} /> Let's collaborate
                </Chip>
                {SUGGESTIONS.map((s) => (
                  <Chip key={s} onClick={() => send(s)} disabled={loading}>
                    {s}
                  </Chip>
                ))}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void send(input);
              }}
              className="flex items-center gap-2 border-t border-line p-3"
            >
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a question…"
                maxLength={500}
                aria-label="Your question"
                className="min-w-0 flex-1 rounded-full border border-line bg-transparent px-4 py-2.5 text-[14px] outline-none placeholder:text-faint focus:border-fg focus-visible:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-fg text-bg transition-opacity disabled:opacity-30"
              >
                <Send size={15} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {teaser && !open && (
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 12, transition: { duration: 0.2 } }}
            transition={{ duration: 0.6, ease: EASE }}
            className="fixed right-[5.5rem] bottom-6 z-[70] flex max-w-[260px] items-start gap-2 rounded-2xl border border-line bg-bg py-3 pr-2 pl-4 shadow-[var(--shadow)] md:right-[6.5rem] md:bottom-8"
          >
            <button type="button" onClick={() => setOpen(true)} className="text-left">
              <span className="block text-[13.5px] font-medium tracking-[-0.01em]">Hi there 👋</span>
              <span className="mt-0.5 block text-[12.5px] leading-snug text-muted">Ask me anything about {FIRST}'s work.</span>
            </button>
            <button type="button" onClick={() => setTeaser(false)} aria-label="Dismiss" className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-muted hover:text-fg">
              <X size={13} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? 'Close chat' : `Chat with ${FIRST}'s assistant`}
        aria-expanded={open}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.95 }}
        className="fixed right-4 bottom-5 z-[70] grid h-14 w-14 place-items-center rounded-full bg-accent text-on-accent shadow-[var(--shadow)] md:right-8 md:bottom-7"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={open ? 'x' : 'chat'}
            initial={{ rotate: -90, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            exit={{ rotate: 90, opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            {open ? <X size={20} /> : <MessageCircle size={22} />}
          </motion.span>
        </AnimatePresence>
      </motion.button>
    </>
  );
}
