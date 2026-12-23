import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { profile } from '../data/portfolio';
import WhatsAppIcon from './ui/WhatsAppIcon';
import { gsap, scrollToId, SplitText } from '../lib/scroll';
import { prefersReducedMotion } from '../lib/theme';
import Magnetic from './ui/Magnetic';

const [FIRST, ...REST] = profile.fullName.toUpperCase().split(' ');
const LAST = REST.join(' ');

/** Cycles through the roles with a GSAP slot-machine flip. */
function RotatingRole({ start }: { start: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!start || !ref.current) return;
    const el = ref.current;
    let i = 0;
    if (prefersReducedMotion()) return;
    const id = window.setInterval(() => {
      i = (i + 1) % profile.roles.length;
      gsap
        .timeline()
        .to(el, { yPercent: -100, autoAlpha: 0, duration: 0.35, ease: 'power2.in' })
        .add(() => {
          el.textContent = profile.roles[i];
        })
        .fromTo(el, { yPercent: 100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.6, ease: 'expo.out' });
    }, 2800);
    return () => window.clearInterval(id);
  }, [start]);
  return (
    <span className="relative inline-flex overflow-hidden align-bottom" aria-live="polite">
      <span ref={ref} className="inline-block whitespace-nowrap">
        {profile.roles[0]}
      </span>
    </span>
  );
}

function LocalTime() {
  const [t, setT] = useState('');
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: profile.timezone });
    const tick = () => setT(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 15000);
    return () => window.clearInterval(id);
  }, []);
  return <span className="tabular-nums">{t} IST</span>;
}

export default function Hero({ ready }: { ready: boolean }) {
  const root = useRef<HTMLElement>(null);

  // Hide everything before the loader lifts, so nothing flashes.
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.set('[data-hero-fade]', { autoAlpha: 0, y: 24 });
      gsap.set('[data-hero-line]', { autoAlpha: 0 });
    }, root);
    return () => ctx.revert();
  }, []);

  useLayoutEffect(() => {
    if (!ready || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const lines = gsap.utils.toArray<HTMLElement>('[data-hero-line]');
      gsap.set(lines, { autoAlpha: 1 });
      const split = SplitText.create(lines, { type: 'chars', mask: 'chars', charsClass: 'hero-char' });

      // intro
      gsap
        .timeline({ defaults: { ease: 'expo.out' } })
        .from(split.chars, { yPercent: 120, rotationX: -90, rotate: 8, duration: 1.4, stagger: 0.045, transformOrigin: '50% 100%' }, 0.15)
        .to('[data-hero-fade]', { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.08 }, 0.5)
        .from('[data-hero-rule]', { scaleX: 0, duration: 1.4, transformOrigin: 'left center' }, 0.6);

      // scroll away: the two lines slide apart, letters scatter upward
      const st = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.6 };
      gsap.to(lines[0], { xPercent: -14, ease: 'none', scrollTrigger: st });
      if (lines[1]) gsap.to(lines[1], { xPercent: 14, ease: 'none', scrollTrigger: st });
      // Scatter the mask wrappers, not the letters: the intro owns the letters, and two tweens
      // on the same element made the first letters vanish when ScrollTrigger refreshed.
      // fromTo with explicit start values means a refresh can never record a half-finished state.
      gsap.fromTo(
        split.masks,
        { yPercent: 0, autoAlpha: 1 },
        {
          yPercent: (i) => -40 - (i % 4) * 25,
          autoAlpha: 0,
          stagger: 0.02,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: { ...st, start: 'top top', end: 'bottom 20%' },
        },
      );
      gsap.to('[data-hero-copy]', { y: -80, autoAlpha: 0, ease: 'none', scrollTrigger: { ...st, end: '60% top' } });
    }, root);
    return () => ctx.revert();
  }, [ready]);

  // Pointer: the name leans a little toward the cursor.
  useEffect(() => {
    if (prefersReducedMotion() || !window.matchMedia('(pointer: fine)').matches) return;
    const h = root.current!.querySelector<HTMLElement>('[data-hero-name]')!;
    const rx = gsap.quickTo(h, 'rotationY', { duration: 1.2, ease: 'power3' });
    const ry = gsap.quickTo(h, 'rotationX', { duration: 1.2, ease: 'power3' });
    const onMove = (e: PointerEvent) => {
      rx((e.clientX / window.innerWidth - 0.5) * 10);
      ry((e.clientY / window.innerHeight - 0.5) * -8);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return (
    <section
      id="home"
      ref={root}
      className="relative isolate flex min-h-[100svh] flex-col overflow-x-clip px-4 pt-24 pb-5 md:px-8 md:pt-28"
      aria-label="Introduction"
    >
      {/* top row */}
      <div data-hero-fade className="flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] tracking-[0.18em] text-muted uppercase">
        <span className="inline-flex items-center gap-3 rounded-full border border-line bg-bg/60 px-4 py-2 backdrop-blur-md">
          <span className="relative flex h-2 w-2">
            <span className="ping absolute inline-flex h-full w-full rounded-full bg-accent" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
          </span>
          <span className="text-fg">{profile.availability}</span>
        </span>
        <span className="hidden sm:inline">
          {profile.location} · <LocalTime />
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-center py-10">
        <p data-hero-fade className="mb-4 flex flex-wrap items-baseline gap-x-3 font-mono text-[12px] tracking-[0.16em] text-muted uppercase md:mb-6">
          <span>Hi, I'm {profile.first} —</span>
          <span className="text-accent">
            <RotatingRole start={ready} />
          </span>
        </p>

        <h1
          data-hero-name
          className="relative leading-[0.82] font-extrabold tracking-[-0.045em] uppercase select-none"
          style={{ perspective: 900, transformStyle: 'preserve-3d' }}
          aria-label={`${profile.fullName}, ${profile.roles[0]}`}
        >
          <span data-hero-line aria-hidden="true" className="block text-[clamp(2.4rem,10vw,14rem)] whitespace-nowrap">
            {FIRST}
          </span>
          {LAST && (
            <span data-hero-line aria-hidden="true" className="block text-right text-[clamp(2.4rem,10vw,14rem)] whitespace-nowrap">
              <span className="text-outline-accent">{LAST}</span>
              <span className="text-accent">.</span>
            </span>
          )}
        </h1>
      </div>

      <div data-hero-copy className="grid gap-8 md:grid-cols-12 md:items-end">
        <p data-hero-fade className="max-w-[40ch] text-[clamp(1.05rem,1.45vw,1.3rem)] leading-[1.45] text-muted md:col-span-6">
          A full stack developer who turns ideas into <span className="text-fg">production-grade products</span> — ERP and CRM platforms,
          e-commerce stores and the serverless APIs behind them.
        </p>
        <div data-hero-fade className="flex flex-wrap items-center gap-3 md:col-span-6 md:justify-end">
          <Magnetic>
            <a
              href="#projects"
              data-cursor="link"
              onClick={(e) => {
                e.preventDefault();
                scrollToId('projects');
              }}
              className="group inline-flex items-center gap-3 rounded-full bg-accent px-6 py-3.5 text-sm font-semibold text-on-accent"
            >
              View selected work
              <ArrowDownRight size={16} className="transition-transform duration-500 group-hover:rotate-[-45deg]" />
            </a>
          </Magnetic>
          <Magnetic>
            <a
              href={profile.resume}
              target="_blank"
              rel="noreferrer"
              className="group inline-flex items-center gap-3 rounded-full border border-line bg-bg/60 px-6 py-3.5 text-sm font-medium backdrop-blur-md transition-colors hover:border-accent"
            >
              Résumé
              <ArrowUpRight size={16} className="transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </Magnetic>
          <Magnetic>
            <a
              href={profile.whatsapp}
              target="_blank"
              rel="noreferrer"
              aria-label="Chat with me on WhatsApp"
              className="group inline-flex items-center gap-2.5 rounded-full border border-line bg-bg/60 px-6 py-3.5 text-sm font-medium backdrop-blur-md transition-colors hover:border-[#25D366] hover:text-[#1da851]"
            >
              <WhatsAppIcon size={17} className="text-[#25D366]" />
              WhatsApp
            </a>
          </Magnetic>
        </div>
      </div>

      <div className="mt-8 flex items-center gap-4 font-mono text-[11px] tracking-[0.2em] text-muted uppercase">
        <button data-hero-fade type="button" onClick={() => scrollToId('about')} className="flex shrink-0 items-center gap-3 uppercase">
          <span className="relative h-8 w-px overflow-hidden bg-line">
            <span className="scroll-cue absolute inset-x-0 top-0 h-1/2 bg-accent" />
          </span>
          Scroll
        </button>
        <span data-hero-rule className="h-px flex-1 bg-line" />
        <span data-hero-fade className="shrink-0">
          {profile.tagline}
        </span>
      </div>
    </section>
  );
}
