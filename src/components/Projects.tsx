import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Github, Lock, Mail, X } from 'lucide-react';
import { profile, projectFilters, projects, type Project } from '../data/portfolio';
import { lockScroll } from '../lib/scroll';
import SectionLabel from './ui/SectionLabel';
import SplitText from './ui/SplitText';
import Reveal from './ui/Reveal';

const EASE = [0.16, 1, 0.3, 1] as const;
const pad = (n: number) => String(n).padStart(2, '0');
const CATEGORY_LABEL: Record<Project['category'], string> = { professional: 'Professional', freelance: 'Freelance', personal: 'Personal' };

/** Project cover image, always shown in full colour. */
function Cover({ p }: { p: Project }) {
  return (
    <div className="h-full w-full bg-surface">
      <img
        src={p.image}
        alt=""
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover object-top"
      />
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

function ProjectCard({ p, i, n, onOpen }: { p: Project; i: number; n: number; onOpen: () => void }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLButtonElement>(null);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 150, damping: 18 });
  const sry = useSpring(ry, { stiffness: 150, damping: 18 });
  const lx = useMotionValue(0);
  const ly = useMotionValue(0);
  const tagX = useSpring(lx, { stiffness: 300, damping: 30 });
  const tagY = useSpring(ly, { stiffness: 300, damping: 30 });
  const shineX = useTransform(sry, [-8, 8], ['20%', '80%']);
  const shine = useTransform(shineX, (v) => `radial-gradient(600px circle at ${v} 30%, var(--glow), transparent 60%)`);
  const [hover, setHover] = useState(false);

  const onMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== 'mouse' || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    ry.set(px * 10);
    rx.set(-py * 8);
    lx.set(e.clientX - r.left);
    ly.set(e.clientY - r.top);
  };
  const onLeave = () => {
    rx.set(0);
    ry.set(0);
    setHover(false);
  };

  return (
    <Reveal as="li" delay={(i % 3) * 0.08} className="flex flex-col">
      <article className="flex h-full flex-col">
        <div style={{ perspective: 1200 }}>
          <motion.button
            ref={ref}
            type="button"
            onClick={onOpen}
            onPointerMove={onMove}
            onPointerEnter={() => setHover(true)}
            onPointerLeave={onLeave}
            aria-label={`Open case study: ${p.title}`}
            style={{ rotateX: srx, rotateY: sry, transformStyle: 'preserve-3d' }}
            className="group relative block aspect-[16/11] w-full overflow-hidden rounded-[3px] border border-line text-left"
          >
            <div className="absolute inset-0 transition-transform duration-[1.2s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.05]">
              <Cover p={p} />
            </div>
            <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" style={{ background: shine }} />
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 hidden font-mono text-[10px] tracking-[0.2em] text-fg uppercase md:block"
              style={{ x: tagX, y: tagY, opacity: hover ? 1 : 0 }}
            >
              <span className="ml-12 block translate-y-5 rounded-full border border-line bg-bg px-3 py-1.5 whitespace-nowrap">Open case study</span>
            </motion.div>
            <span className="absolute top-3 left-3 rounded-full border border-line bg-bg px-2.5 py-0.5 font-mono text-[10px] tracking-[0.18em] text-muted">
              {pad(n)}
            </span>
            <span className="absolute top-3 right-3 rounded-full border border-line bg-bg px-2.5 py-0.5 font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
              {CATEGORY_LABEL[p.category]}
            </span>
          </motion.button>
        </div>

        <div className="flex flex-1 flex-col pt-6">
          <div className="flex items-center justify-between gap-3 font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
            <span>{p.kind}</span>
            {p.year && <span>{p.year}</span>}
          </div>
          <h3 className="mt-3 text-[clamp(1.5rem,2vw,1.9rem)] leading-[1.05] font-medium tracking-[-0.035em]">{p.title}</h3>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">{p.summary}</p>
          <ul className="mt-5 flex flex-wrap gap-1.5 border-t border-line pt-4" aria-label="Technologies">
            {p.stack.map((s) => (
              <li key={s} className="rounded-full border border-line px-2.5 py-0.5 font-mono text-[10.5px] text-muted">
                {s}
              </li>
            ))}
          </ul>
          <div className="mt-auto flex flex-wrap items-center gap-5 pt-6">
            <button type="button" onClick={onOpen} className="group inline-flex items-center gap-2 border-b border-fg pb-0.5 text-sm font-medium">
              Case study
              <ArrowRight size={14} className="transition-transform duration-500 group-hover:translate-x-1" />
            </button>
            <LinkLine p={p} />
          </div>
        </div>
      </article>
    </Reveal>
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
        className="absolute inset-x-0 bottom-0 h-[94svh] overflow-y-auto overscroll-contain rounded-t-[20px] border-t border-line bg-bg"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-bg/90 px-4 py-4 backdrop-blur md:px-10">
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
            className="px-4 pt-10 pb-20 md:px-10 md:pt-16"
          >
            <div className="font-mono text-[11px] tracking-[0.2em] text-muted uppercase">
              {[CATEGORY_LABEL[p.category], p.kind, p.year].filter(Boolean).join(' · ')}
            </div>
            <h2 id="case-title" className="mt-4 text-[clamp(2.6rem,8vw,7.5rem)] leading-[0.9] font-medium tracking-[-0.055em]">
              {p.title}
            </h2>
            <p className="mt-8 max-w-[52ch] text-[clamp(1.1rem,1.6vw,1.4rem)] leading-[1.45] text-muted">{p.summary}</p>

            <div className="mt-12 aspect-[16/9] overflow-hidden rounded-[3px] border border-line md:aspect-[21/9]">
              <Cover p={p} />
            </div>

            {p.metrics && p.metrics.length > 0 && (
              <dl className="mt-14 grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2 md:grid-cols-4">
                {p.metrics.map((m) => (
                  <div key={m.label} className="flex flex-col-reverse bg-bg p-6">
                    <dt className="mt-3 text-sm text-muted">{m.label}</dt>
                    <dd className="text-[clamp(2rem,3.4vw,3rem)] leading-none font-medium tracking-[-0.045em]">{m.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            <div className="mt-16 grid gap-12 md:grid-cols-12 md:gap-6">
              <div className="md:col-span-4">
                <h3 className="font-mono text-[11px] tracking-[0.2em] text-muted uppercase">My contribution</h3>
              </div>
              <ul className="space-y-6 md:col-span-8">
                {p.contribution.map((c, i) => (
                  <li key={i} className="grid grid-cols-[auto_1fr] gap-5 border-t border-line pt-6 text-[clamp(1.05rem,1.4vw,1.25rem)] leading-[1.55]">
                    <span className="font-mono text-xs text-faint">{pad(i + 1)}</span>
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-16 grid gap-12 md:grid-cols-12 md:gap-6">
              <div className="md:col-span-4">
                <h3 className="font-mono text-[11px] tracking-[0.2em] text-muted uppercase">Highlights &amp; stack</h3>
              </div>
              <div className="md:col-span-8">
                <ul className="grid gap-3 sm:grid-cols-2">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-center gap-3 text-lg tracking-[-0.02em]">
                      <span className="h-1.5 w-1.5 rounded-full bg-fg" />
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
                    <a href={p.live} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-fg px-5 py-3 text-sm font-medium text-bg">
                      Visit live site <ArrowUpRight size={14} />
                    </a>
                  )}
                  {p.github && (
                    <a
                      href={p.github}
                      target="_blank"
                      rel="noreferrer"
                      className={`inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium ${p.live ? 'border border-line' : 'bg-fg text-bg'}`}
                    >
                      <Github size={15} /> View on GitHub <ArrowUpRight size={14} />
                    </a>
                  )}
                  {!p.live && !p.github && (
                    <a
                      href={`mailto:${profile.email}?subject=${encodeURIComponent(`Demo request: ${p.title}`)}`}
                      className="inline-flex items-center gap-2 rounded-full bg-fg px-5 py-3 text-sm font-medium text-bg"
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
                className="group mt-24 flex w-full items-end justify-between gap-6 border-t border-line pt-8 text-left"
                aria-label={`Next case study: ${next.title}`}
              >
                <span>
                  <span className="font-mono text-[11px] tracking-[0.2em] text-muted uppercase">Next project</span>
                  <span className="mt-3 block text-[clamp(2rem,5vw,4.5rem)] leading-[0.95] font-medium tracking-[-0.05em] transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-x-3">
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

  return (
    <section id="projects" className="relative px-4 py-24 md:px-8 md:py-32" aria-labelledby="projects-title">
      <div className="mb-10 flex flex-col gap-6 md:mb-12 md:flex-row md:items-end md:justify-between">
        <div>
          <SectionLabel index="03">Selected projects</SectionLabel>
          <h2 id="projects-title" className="mt-6 text-[clamp(2rem,4vw,3.6rem)] leading-[0.98] font-medium tracking-[-0.045em]">
            <SplitText text="Products I've built" className="block" />
            <SplitText text="and shipped." delay={0.12} className="block font-serif font-normal tracking-[-0.03em] italic" />
          </h2>
        </div>
        <p className="max-w-[34ch] text-sm text-muted md:text-right">
          Client work, freelance sites and a team project. Open any card for the full case study.
        </p>
      </div>

      <div role="tablist" aria-label="Filter projects" className="-mx-4 mb-12 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:mb-14 md:px-0">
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
                on ? 'border-fg text-bg' : 'border-line text-muted hover:border-fg hover:text-fg'
              }`}
            >
              {on && <motion.span layoutId="project-filter" className="absolute inset-0 rounded-full bg-fg" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
              <span className="relative">
                {f.label} <span className="font-mono text-[10px] opacity-60">{count(f.id)}</span>
              </span>
            </button>
          );
        })}
      </div>

      <ul key={filter} className="grid gap-x-6 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
        {list.map((p, i) => (
          <ProjectCard key={p.id} p={p} i={i} n={i + 1} onOpen={() => setOpenId(p.id)} />
        ))}
      </ul>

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
      </AnimatePresence>
    </section>
  );
}
