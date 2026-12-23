import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Github, Lock, Mail, X } from 'lucide-react';
import { profile, projectFilters, projects, type Project } from '../data/portfolio';
import { gsap, lockScroll, ScrollTrigger } from '../lib/scroll';
import { prefersReducedMotion } from '../lib/theme';
import SectionLabel from './ui/SectionLabel';
import SplitText from './ui/SplitText';

const EASE = [0.16, 1, 0.3, 1] as const;
const pad = (n: number) => String(n).padStart(2, '0');
const CATEGORY_LABEL: Record<Project['category'], string> = { professional: 'Professional', freelance: 'Freelance', personal: 'Personal' };

function Cover({ p }: { p: Project }) {
  return (
    <div className="relative h-full w-full bg-surface">
      <img src={p.image} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover object-top transition-transform duration-[1.2s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.06]" />
    </div>
  );
}

function LinkLine({ p }: { p: Project }) {
  if (p.live)
    return (
      <a href={p.live} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-fg">
        Live site <ArrowUpRight size={13} />
      </a>
    );
  if (p.github)
    return (
      <a href={p.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-fg">
        <Github size={14} /> Source
      </a>
    );
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-faint">
      <Lock size={12} /> Confidential
    </span>
  );
}

function ProjectCard({ p, n, total, onOpen }: { p: Project; n: number; total: number; onOpen: () => void }) {
  return (
    <li
      data-card
      className="flex w-full shrink-0 flex-col lg:absolute lg:top-1/2 lg:left-1/2 lg:w-[min(72vw,calc((100svh-400px)*1.6))] lg:min-w-[560px] lg:will-change-[transform,opacity]"
    >
      <article data-card-inner className="group/card relative flex h-full flex-col">
        <button
          type="button"
          onClick={onOpen}
          data-cursor="View"
          aria-label={`Open case study: ${p.title}`}
          className="group relative block aspect-[16/10] w-full overflow-hidden rounded-[20px] border border-line text-left lg:rounded-[28px]"
        >
          <div data-cover className="absolute inset-[-6%] will-change-transform">
            <Cover p={p} />
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-[62%] bg-[linear-gradient(to_top,rgba(0,0,0,0.95),rgba(0,0,0,0.75)_45%,transparent)] transition-[height] duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover/card:h-[85%] lg:block" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
          <span className="absolute top-4 left-4 z-10 rounded-full bg-bg/90 px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-fg">
            {pad(n)} / {pad(total)}
          </span>
          <span className="absolute top-4 right-4 z-10 rounded-full bg-accent px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-on-accent uppercase">
            {CATEGORY_LABEL[p.category]}
          </span>
        </button>

        <div data-card-text className="flex flex-1 flex-col pt-6 lg:pointer-events-none lg:absolute lg:z-10 lg:inset-x-0 lg:bottom-0 lg:rounded-b-[28px] lg:px-8 lg:pt-10 lg:pb-7 lg:text-white lg:[&_.text-muted]:text-white/70 lg:[&_.text-faint]:text-white/50 lg:[&_a]:pointer-events-auto lg:[&_button]:pointer-events-auto">
          <div className="flex items-center justify-between gap-3 font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
            <span>{p.kind}</span>
            {p.year && <span>{p.year}</span>}
          </div>
          <h3 className="mt-3 text-[clamp(1.6rem,2.2vw,2.2rem)] leading-[1.02] font-bold tracking-[-0.03em]">{p.title}</h3>
          <p className="mt-3 max-w-[60ch] text-[15px] leading-relaxed text-muted lg:mt-2 lg:line-clamp-1 lg:group-hover/card:line-clamp-3">{p.summary}</p>
          {/* desktop: the stack and highlights slide up when the card is hovered */}
          <div className="lg:grid lg:grid-rows-[0fr] lg:opacity-0 lg:transition-[grid-template-rows,opacity] lg:duration-700 lg:ease-[cubic-bezier(.16,1,.3,1)] lg:group-hover/card:grid-rows-[1fr] lg:group-hover/card:opacity-100 lg:group-focus-within/card:grid-rows-[1fr] lg:group-focus-within/card:opacity-100">
            <div className="lg:min-h-0 lg:overflow-hidden">
              {p.features.length > 0 && (
                <ul className="mt-4 hidden flex-wrap gap-x-5 gap-y-1.5 lg:flex" aria-label="Highlights">
                  {p.features.slice(0, 4).map((f) => (
                    <li key={f} className="flex items-center gap-2 text-[13px] text-white/85">
                      <span className="h-1 w-1 rounded-full bg-accent" />
                      {f}
                    </li>
                  ))}
                </ul>
              )}
              <ul className="mt-5 flex flex-wrap gap-1.5 lg:mt-4" aria-label="Technologies">
                {p.stack.map((s) => (
                  <li key={s} className="rounded-full border border-line bg-bg/50 px-2.5 py-0.5 font-mono text-[10.5px] text-muted lg:border-white/20 lg:bg-white/10 lg:backdrop-blur-sm">
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="mt-auto flex flex-wrap items-center gap-5 pt-5 lg:pt-4">
            <button type="button" onClick={onOpen} className="group inline-flex items-center gap-2 border-b border-accent pb-0.5 text-sm font-semibold">
              Case study
              <ArrowRight size={14} className="transition-transform duration-500 group-hover:translate-x-1" />
            </button>
            <LinkLine p={p} />
          </div>
        </div>
      </article>
    </li>
  );
}

function CaseStudy({ p, list, onClose, onNext }: { p: Project; list: Project[]; onClose: () => void; onNext: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const idx = list.indexOf(p);
  const next = list[(idx + 1) % list.length];

  useEffect(() => {
    lockScroll(true);
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && panelRef.current) {
        const f = panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      lockScroll(false);
      window.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [onClose]);

  useEffect(() => {
    panelRef.current?.scrollTo({ top: 0 });
  }, [p.id]);

  return (
    <motion.div className="fixed inset-0 z-[80]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { delay: 0.3 } }}>
      <div className="absolute inset-0 bg-black/50" onClick={onClose} aria-hidden="true" />
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="case-title"
        data-lenis-prevent
        initial={{ y: '100%' }}
        animate={{ y: '0%' }}
        exit={{ y: '100%' }}
        transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
        className="absolute inset-x-0 bottom-0 mx-auto h-[90svh] w-[calc(100%-1.5rem)] max-w-[1120px] overflow-y-auto overscroll-contain rounded-t-[24px] border border-b-0 border-line bg-bg shadow-2xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-bg px-4 py-3 md:px-10">
          <span className="font-mono text-[11px] tracking-[0.2em] text-muted uppercase">
            Case study {pad(idx + 1)} / {pad(list.length)}
          </span>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close case study" className="grid h-10 w-10 place-items-center rounded-full border border-line transition-colors hover:bg-fg hover:text-bg">
            <X size={16} />
          </button>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={p.id}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="px-5 pt-8 pb-16 md:px-12 md:pt-12"
          >
            <div className="font-mono text-[11px] tracking-[0.2em] text-muted uppercase">
              {[CATEGORY_LABEL[p.category], p.kind, p.year].filter(Boolean).join(' · ')}
            </div>
            <h2 id="case-title" className="mt-4 text-[clamp(2.2rem,5vw,4.5rem)] leading-[0.95] font-medium tracking-[-0.055em]">
              {p.title}
            </h2>
            <p className="mt-6 max-w-[60ch] text-[clamp(1rem,1.3vw,1.2rem)] leading-[1.45] text-muted">{p.summary}</p>

            <div className="mt-10 overflow-hidden rounded-[12px] border border-line bg-surface">
              <img src={p.image} alt={`${p.title} screenshot`} decoding="async" className="block h-auto w-full" />
            </div>

            {p.metrics && p.metrics.length > 0 && (
              <dl className="mt-12 grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2 md:grid-cols-4">
                {p.metrics.map((m) => (
                  <div key={m.label} className="flex flex-col-reverse bg-bg p-6">
                    <dt className="mt-3 text-sm text-muted">{m.label}</dt>
                    <dd className="text-[clamp(1.75rem,2.6vw,2.4rem)] leading-none font-medium tracking-[-0.045em]">{m.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            <div className="mt-12 grid gap-10 md:grid-cols-12 md:gap-6">
              <div className="md:col-span-4">
                <h3 className="font-mono text-[11px] tracking-[0.2em] text-muted uppercase">My contribution</h3>
              </div>
              <ul className="space-y-6 md:col-span-8">
                {p.contribution.map((c, i) => (
                  <li key={i} className="grid grid-cols-[auto_1fr] gap-5 border-t border-line pt-6 text-[clamp(1rem,1.2vw,1.1rem)] leading-[1.6]">
                    <span className="font-mono text-xs text-faint">{pad(i + 1)}</span>
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-12 grid gap-10 md:grid-cols-12 md:gap-6">
              <div className="md:col-span-4">
                <h3 className="font-mono text-[11px] tracking-[0.2em] text-muted uppercase">Highlights &amp; stack</h3>
              </div>
              <div className="md:col-span-8">
                <ul className="grid gap-3 sm:grid-cols-2">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-center gap-3 text-base tracking-[-0.02em]">
                      <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                      {f}
                    </li>
                  ))}
                </ul>
                <ul className="mt-8 flex flex-wrap gap-2">
                  {p.stack.map((s) => (
                    <li key={s} className="rounded-full border border-line px-3.5 py-1.5 font-mono text-xs text-muted">
                      {s}
                    </li>
                  ))}
                </ul>

                {p.team && (
                  <p className="mt-8 text-sm text-muted">
                    Built with{' '}
                    {p.team.map((m, i) => (
                      <span key={m.name}>
                        {i > 0 && (i === p.team!.length - 1 ? ' and ' : ', ')}
                        {m.github ? (
                          <a href={m.github} target="_blank" rel="noreferrer" className="text-fg underline decoration-line underline-offset-4 hover:decoration-fg">
                            {m.name}
                          </a>
                        ) : (
                          <span className="text-fg">{m.name}</span>
                        )}
                      </span>
                    ))}
                    .
                  </p>
                )}

                {p.note && (
                  <p className="mt-8 flex max-w-[56ch] gap-3 rounded-[3px] border border-line p-4 text-sm leading-relaxed text-muted">
                    <Lock size={14} className="mt-0.5 shrink-0" />
                    {p.note}
                  </p>
                )}

                <div className="mt-8 flex flex-wrap gap-3">
                  {p.live && (
                    <a href={p.live} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-on-accent">
                      Visit live site <ArrowUpRight size={14} />
                    </a>
                  )}
                  {p.github && (
                    <a
                      href={p.github}
                      target="_blank"
                      rel="noreferrer"
                      className={`inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium ${p.live ? 'border border-line' : 'bg-accent text-on-accent'}`}
                    >
                      <Github size={15} /> View on GitHub <ArrowUpRight size={14} />
                    </a>
                  )}
                  {!p.live && !p.github && (
                    <a
                      href={`mailto:${profile.email}?subject=${encodeURIComponent(`Demo request: ${p.title}`)}`}
                      className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-on-accent"
                    >
                      <Mail size={15} /> Request a demo
                    </a>
                  )}
                </div>
              </div>
            </div>

            {list.length > 1 && (
              <button
                type="button"
                onClick={onNext}
                className="group mt-16 flex w-full items-end justify-between gap-6 border-t border-line pt-8 text-left"
                aria-label={`Next case study: ${next.title}`}
              >
                <span>
                  <span className="font-mono text-[11px] tracking-[0.2em] text-muted uppercase">Next project</span>
                  <span className="mt-3 block text-[clamp(1.75rem,3.5vw,3rem)] leading-[0.95] font-medium tracking-[-0.05em] transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-3">
                    {next.title}
                  </span>
                </span>
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-line transition-colors group-hover:bg-fg group-hover:text-bg">
                  <ArrowRight size={18} />
                </span>
              </button>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

export default function Projects() {
  const [filter, setFilter] = useState<(typeof projectFilters)[number]['id']>('all');
  const [openId, setOpenId] = useState<string | null>(null);
  const list = filter === 'all' ? projects : projects.filter((p) => p.category === filter);
  const open = list.find((p) => p.id === openId) ?? null;
  const count = (id: string) => (id === 'all' ? projects.length : projects.filter((p) => p.category === id).length);

  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);

  // Desktop: pin the section and show one project at a time. Scrolling slides the current card
  // out to the left while the next slides in from the right, both fading. Mobile: cards rise in as a list.
  useLayoutEffect(() => {
    const reduce = prefersReducedMotion();
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      const el = track.current!;
      const q = (t: Element, prop: string, unit?: string) => gsap.quickSetter(t, prop, unit) as (v: number) => void;
      const cards = gsap.utils.toArray<HTMLElement>('[data-card]', el).map((c, i) => {
        const cover = c.querySelector<HTMLElement>('[data-cover]')!;
        const text = c.querySelector<HTMLElement>('[data-card-text]')!;
        gsap.set(c, { xPercent: -50, yPercent: -50 });
        return {
          i,
          c,
          x: q(c, 'x', 'px'),
          scale: q(c, 'scale'),
          alpha: q(c, 'opacity'),
          coverX: q(cover, 'xPercent'),
          textAlpha: q(text, 'opacity'),
          textY: q(text, 'y', 'px'),
        };
      });
      const n = cards.length;
      const steps = Math.max(0, n - 1);
      // how far a card travels sideways as it leaves/enters (none for reduced motion: a plain crossfade)
      const travel = reduce ? 0 : 0.36;

      /** p runs from 0 (first project) to n-1 (last project); each card is placed by its distance from p. */
      const place = (p: number) => {
        const vw = window.innerWidth;
        for (const k of cards) {
          const d = k.i - p;
          const a = Math.min(1, Math.abs(d));
          const ease = a * a * (3 - 2 * a); // smoothstep
          k.x(d * vw * travel);
          k.scale(1 - (reduce ? 0 : ease * 0.1));
          k.alpha(gsap.utils.clamp(0, 1, 1 - a * 1.35));
          k.coverX(reduce ? 0 : gsap.utils.clamp(-1, 1, d) * -4);
          k.textAlpha(gsap.utils.clamp(0, 1, 1 - a * 2.6));
          k.textY(reduce ? 0 : a * 40);
          const shown = a < 0.999;
          k.c.style.visibility = shown ? 'visible' : 'hidden';
          k.c.style.pointerEvents = a < 0.5 ? 'auto' : 'none';
          k.c.style.zIndex = String(a < 0.5 ? 2 : 1);
        }
        const idx = Math.min(n - 1, Math.round(p));
        if (counter.current) counter.current.textContent = pad(idx + 1);
        if (bar.current) bar.current.style.transform = `scaleX(${steps ? p / steps : 1})`;
      };

      // one viewport of scrolling per project
      const state = { p: 0 };
      const tween = gsap.to(state, {
        p: steps,
        ease: 'none',
        onUpdate: () => place(state.p),
        scrollTrigger: {
          trigger: section.current,
          start: 'top top',
          end: () => `+=${Math.max(1, steps) * window.innerHeight * 0.9}`,
          pin: true,
          scrub: 0.8,
          snap: steps ? { snapTo: 1 / steps, duration: { min: 0.25, max: 0.7 }, delay: 0.08, ease: 'power2.inOut' } : undefined,
          invalidateOnRefresh: true,
          onRefresh: () => place(state.p),
        },
      });
      place(0);

      if (!reduce)
        gsap.from(el, { y: 120, autoAlpha: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: section.current, start: 'top 70%', once: true } });
      return () => {
        tween.kill();
        // inline styles set by place() aren't tracked by gsap, so clear them for the mobile layout
        for (const k of cards) for (const prop of ['visibility', 'pointer-events', 'z-index']) k.c.style.removeProperty(prop);
      };
    });
    if (!reduce)
      mm.add('(max-width: 1023px)', () => {
      // phones: each card tips up from below and rises toward you as it scrolls in
      gsap.utils.toArray<HTMLElement>('[data-card]', track.current).forEach((card) => {
        const inner = card.querySelector('[data-card-inner]');
        const cover = card.querySelector('[data-cover]');
        gsap.fromTo(
          inner,
          { transformPerspective: 900, rotationX: 28, y: 90, scale: 0.86, autoAlpha: 0.3 },
          { rotationX: 0, y: 0, scale: 1, autoAlpha: 1, ease: 'power2.out', scrollTrigger: { trigger: card, start: 'top bottom', end: 'top 45%', scrub: 0.6 } },
        );
        gsap.fromTo(
          cover,
          { scale: 1.3, yPercent: 8 },
          { scale: 1.02, yPercent: 0, ease: 'none', scrollTrigger: { trigger: card, start: 'top 95%', end: 'top 40%', scrub: 0.6 } },
        );
      });
    });
    ScrollTrigger.refresh();
    return () => mm.revert();
  }, [filter]);

  return (
    <section
      id="projects"
      ref={section}
      className="relative flex flex-col overflow-hidden py-24 md:py-32 lg:h-[100svh] lg:min-h-[640px] lg:py-0 lg:pt-24"
      aria-labelledby="projects-title"
    >
      <div className="mb-10 flex flex-col gap-6 px-4 md:px-8 lg:mb-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <SectionLabel index="03">Selected projects</SectionLabel>
          <h2 id="projects-title" className="mt-5 text-[clamp(2rem,4vw,3.8rem)] leading-[0.95] font-bold tracking-[-0.035em]">
            <SplitText text="Products I've built" className="block" />
            <SplitText text="and shipped." delay={0.12} className="block text-accent" />
          </h2>
        </div>

        <div role="tablist" aria-label="Filter projects" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
          {projectFilters.map((f) => {
            const on = f.id === filter;
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setFilter(f.id)}
                className={`relative shrink-0 rounded-full border px-4 py-2 text-[13px] transition-colors duration-300 ${
                  on ? 'border-accent text-on-accent' : 'border-line bg-bg/50 text-muted backdrop-blur-md hover:border-fg hover:text-fg'
                }`}
              >
                {on && <motion.span layoutId="project-filter" className="absolute inset-0 rounded-full bg-accent" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                <span className="relative">
                  {f.label} <span className="font-mono text-[10px] opacity-60">{count(f.id)}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 lg:relative lg:min-h-0">
        <ul key={filter} ref={track} className="grid gap-16 px-4 md:grid-cols-2 md:gap-x-6 md:px-8 lg:absolute lg:inset-0 lg:block lg:px-0">
          {list.map((p, i) => (
            <ProjectCard key={p.id} p={p} n={i + 1} total={list.length} onOpen={() => setOpenId(p.id)} />
          ))}
        </ul>
      </div>

      <div className="hidden items-center gap-4 px-8 pt-6 pb-8 font-mono text-[10px] tracking-[0.2em] text-muted uppercase lg:flex">
        <span className="text-fg">
          <span ref={counter}>01</span> / {pad(list.length)}
        </span>
        <div className="h-px flex-1 bg-line">
          <div ref={bar} className="h-full origin-left scale-x-0 bg-accent" />
        </div>
        <span>{list.length > 1 ? 'Scroll for next · hover for details' : 'Hover for details'}</span>
      </div>

      {createPortal(
        <AnimatePresence>
          {open && (
            <CaseStudy
              key="case"
              p={open}
              list={list}
              onClose={() => setOpenId(null)}
              onNext={() => setOpenId(list[(list.indexOf(open) + 1) % list.length].id)}
            />
          )}
        </AnimatePresence>,
        document.body,
      )}
    </section>
  );
}
