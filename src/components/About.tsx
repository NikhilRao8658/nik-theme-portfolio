import { useEffect, useLayoutEffect, useRef } from 'react';
import { profile, stats } from '../data/portfolio';
import { gsap, ScrollTrigger, SplitText } from '../lib/scroll';
import { prefersReducedMotion, useTheme } from '../lib/theme';
import SectionLabel from './ui/SectionLabel';
import RotatingBadge from './fx/RotatingBadge';
import Marquee from './fx/Marquee';

const STATEMENT =
  'I build full-stack products that real businesses run on — ERP and CRM platforms, e-commerce stores and admin panels, with React on the front and Node.js and AWS serverless behind it.';
const HIGHLIGHT = /ERP|CRM|e-commerce|React|Node\.js|serverless/;

/** Oversized statement: GSAP SplitText words light up one by one as you scroll. */
function ScrubStatement() {
  const ref = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    if (prefersReducedMotion() || !ref.current) return;
    const ctx = gsap.context(() => {
      const split = SplitText.create(ref.current!.querySelector('[data-statement]')!, { type: 'words' });
      gsap.fromTo(
        split.words,
        { opacity: 0.12, y: 12 },
        { opacity: 1, y: 0, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top 78%', end: 'bottom 50%', scrub: 0.5 } },
      );
    }, ref);
    return () => ctx.revert();
  }, []);
  return (
    <p ref={ref} className="font-display text-[clamp(1.8rem,3.9vw,3.8rem)] leading-[1.08] font-semibold tracking-[-0.03em]" aria-label={STATEMENT}>
      <span data-statement aria-hidden="true">
        {STATEMENT.split(' ').map((w, i) => (
          <span key={i} className={HIGHLIGHT.test(w) ? 'text-accent' : ''}>
            {w}{' '}
          </span>
        ))}
      </span>
    </p>
  );
}

/** Portrait card: clip-path wipe in, parallax inside, tilts toward the cursor. */
function PortraitCard() {
  const card = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (prefersReducedMotion() || !card.current) return;
    const el = card.current;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { clipPath: 'inset(100% 0% 0% 0% round 24px)' },
        { clipPath: 'inset(0% 0% 0% 0% round 24px)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: el, start: 'top 85%', once: true } },
      );
      gsap.fromTo(
        '[data-portrait]',
        { yPercent: 12, scale: 1.15 },
        { yPercent: -6, scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } },
      );
    }, el);

    const rx = gsap.quickTo(el, 'rotationY', { duration: 0.8, ease: 'power3' });
    const ry = gsap.quickTo(el, 'rotationX', { duration: 0.8, ease: 'power3' });
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      rx(((e.clientX - r.left) / r.width - 0.5) * 14);
      ry(((e.clientY - r.top) / r.height - 0.5) * -12);
    };
    const leave = () => {
      rx(0);
      ry(0);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      ctx.revert();
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, []);

  // Spin the card a full turn whenever the theme changes (not on first render).
  const flip = useRef<HTMLDivElement>(null);
  const theme = useTheme();
  const firstTheme = useRef(true);
  useEffect(() => {
    if (firstTheme.current) {
      firstTheme.current = false;
      return;
    }
    if (prefersReducedMotion() || !flip.current) return;
    const t = gsap.fromTo(flip.current, { rotationY: 0 }, { rotationY: 360, duration: 1.4, ease: 'power3.inOut', clearProps: 'transform' });
    return () => {
      t.kill();
    };
  }, [theme]);

  const { src, width, height, alt } = profile.portrait;
  return (
    <div className="relative" style={{ perspective: 1200 }}>
      <div ref={flip} style={{ transformStyle: 'preserve-3d' }}>
        <div
          ref={card}
          className="group relative aspect-[4/5] overflow-hidden rounded-[24px] border border-line bg-surface"
          style={{ transformStyle: 'preserve-3d' }}
        >
          <div aria-hidden="true" className="absolute inset-0" style={{ background: 'radial-gradient(70% 55% at 50% 35%, var(--glow), transparent 70%)' }} />
          <div aria-hidden="true" className="absolute inset-x-6 top-6 flex justify-between font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
            <span>
              {profile.first} / {new Date().getFullYear()}
            </span>
            <span className="text-accent">● Online</span>
          </div>
          <img
            data-portrait
            src={src}
            width={width}
            height={height}
            alt={alt}
            loading="lazy"
            decoding="async"
            className="absolute inset-x-0 bottom-0 mx-auto h-[92%] w-auto object-contain grayscale transition-[filter] duration-700 group-hover:grayscale-0"
          />
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-surface to-transparent" />
          <div className="absolute inset-x-6 bottom-6 flex items-end justify-between">
            <div>
              <div className="font-display text-2xl font-bold tracking-[-0.03em]">{profile.fullName}</div>
              <div className="mt-1 font-mono text-[10px] tracking-[0.18em] text-muted uppercase">{profile.tagline}</div>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute -right-4 -bottom-8 z-10 md:-right-10">
        <RotatingBadge ready />
      </div>
    </div>
  );
}

function Counter({ value, decimals, suffix }: { value: number; decimals: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!;
    const fmt = (v: number) => `${v.toFixed(decimals)}${suffix}`;
    if (prefersReducedMotion()) {
      el.textContent = fmt(value);
      return;
    }
    const o = { v: 0 };
    el.textContent = fmt(0);
    const ctx = gsap.context(() => {
      gsap.to(o, {
        v: value,
        duration: 2,
        ease: 'power3.out',
        onUpdate: () => (el.textContent = fmt(o.v)),
        scrollTrigger: { trigger: el, start: 'top 98%', once: true },
      });
    });
    return () => ctx.revert();
  }, [value, decimals, suffix]);
  return <span ref={ref} className="tabular-nums" />;
}

export default function About() {
  useEffect(() => {
    ScrollTrigger.refresh();
  }, []);

  const statsRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (prefersReducedMotion() || !statsRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('[data-stat]', {
        y: 60,
        autoAlpha: 0,
        rotationX: -40,
        duration: 1.1,
        stagger: 0.1,
        ease: 'expo.out',
        scrollTrigger: { trigger: statsRef.current, start: 'top 88%', once: true },
      });
    }, statsRef);
    return () => ctx.revert();
  }, []);

  return (
    <section id="about" className="relative overflow-x-clip py-24 md:py-36" aria-labelledby="about-title">
      <div className="px-4 md:px-8">
        <div className="mb-14 md:mb-20">
          <SectionLabel index="01">About</SectionLabel>
          <h2 id="about-title" className="sr-only">
            About me
          </h2>
        </div>

        <div className="grid items-center gap-16 md:grid-cols-12 md:gap-10">
          <div className="mx-auto w-full max-w-[380px] md:col-span-4 md:max-w-none">
            <PortraitCard />
          </div>
          <div className="md:col-span-8 md:pl-6">
            <ScrubStatement />
          </div>
        </div>

        <div ref={statsRef} className="mt-24 grid grid-cols-2 gap-3 md:mt-32 md:grid-cols-4" style={{ perspective: 900 }}>
          {stats.map((s) => (
            <div key={s.label} data-stat className="rounded-[20px] border border-line bg-bg/50 p-6 backdrop-blur-md md:p-8">
              <div className="font-display text-[clamp(2.6rem,5vw,4.6rem)] leading-none font-bold tracking-[-0.04em]">
                <Counter {...s} />
              </div>
              <div className="mt-4 text-sm text-muted">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      <Marquee
        className="mt-24 border-y border-line bg-bg/40 py-6 font-display text-[clamp(2rem,5vw,4.5rem)] font-bold tracking-[-0.03em] uppercase backdrop-blur-sm md:mt-32"
        items={profile.roles}
      />
    </section>
  );
}
