import { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from '../lib/scroll';
import { prefersReducedMotion } from '../lib/theme';
import { profile } from '../data/portfolio';

/**
 * Opening sequence (GSAP): the name rises letter by letter while a counter climbs,
 * then the screen splits into two shutters that slide away.
 */
export default function Loader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useLayoutEffect(() => {
    if (prefersReducedMotion()) {
      setGone(true);
      onDone();
      return;
    }
    document.documentElement.style.overflow = 'hidden';
    const el = root.current!;
    const count = { v: 0 };
    const num = el.querySelector<HTMLElement>('[data-count]')!;
    const bar = el.querySelector<HTMLElement>('[data-bar]')!;

    let tl: gsap.core.Timeline | undefined;
    const ctx = gsap.context(() => {
      tl = gsap.timeline({
        paused: true,
        onComplete: () => {
          document.documentElement.style.overflow = '';
          setGone(true);
        },
      });
      tl.from('[data-letter]', { yPercent: 120, rotationX: -90, duration: 1, stagger: 0.05, ease: 'expo.out' }, 0)
        .from('[data-meta]', { autoAlpha: 0, y: 10, duration: 0.6, stagger: 0.08 }, 0.1)
        .to(
          count,
          {
            v: 100,
            duration: 1.6,
            ease: 'power3.inOut',
            onUpdate: () => {
              num.textContent = String(Math.round(count.v)).padStart(3, '0');
              bar.style.transform = `scaleX(${count.v / 100})`;
            },
          },
          0,
        )
        .to('[data-letter]', { yPercent: -120, duration: 0.6, stagger: 0.03, ease: 'power3.in' }, '+=0.1')
        .to('[data-meta]', { autoAlpha: 0, duration: 0.3 }, '<')
        .add(() => onDone(), '-=0.1')
        .to('[data-shutter="top"]', { yPercent: -100, duration: 1, ease: 'expo.inOut' })
        .to('[data-shutter="bottom"]', { yPercent: 100, duration: 1, ease: 'expo.inOut' }, '<');
    }, el);

    // Start once the display font is in, so the letters never swap typeface mid-animation.
    let alive = true;
    const start = () => alive && tl?.paused() && tl.play();
    const fallback = window.setTimeout(start, 1000);
    document.fonts?.ready.then(() => requestAnimationFrame(start));
    return () => {
      alive = false;
      window.clearTimeout(fallback);
      ctx.revert();
      document.documentElement.style.overflow = '';
    };
  }, [onDone]);

  if (gone) return null;
  return (
    <div ref={root} className="fixed inset-0 z-[100] text-fg" role="status" aria-label="Loading portfolio">
      <div data-shutter="top" className="absolute inset-x-0 top-0 h-1/2 bg-surface" />
      <div data-shutter="bottom" className="absolute inset-x-0 bottom-0 h-1/2 bg-surface" />

      <div className="absolute inset-0 flex flex-col justify-between p-6 md:p-10">
        <div className="flex justify-between font-mono text-[11px] tracking-[0.22em] text-muted uppercase">
          <span data-meta>{profile.tagline}</span>
          <span data-meta>{profile.location.split(',')[0]}</span>
        </div>

        <div className="flex flex-col items-center" style={{ perspective: 800 }}>
          <h2 className="flex overflow-hidden text-[18vw] leading-[0.9] font-extrabold tracking-[-0.04em] uppercase md:text-[12vw]" aria-label={profile.first}>
            {profile.first.split('').map((c, i) => (
              <span key={i} data-letter className="inline-block origin-bottom will-change-transform" aria-hidden="true">
                {c}
              </span>
            ))}
            <span data-letter className="inline-block text-accent" aria-hidden="true">
              .
            </span>
          </h2>
        </div>

        <div className="flex items-end justify-between">
          <span data-meta className="font-mono text-[11px] tracking-[0.22em] text-muted uppercase">
            Building the world
          </span>
          <span data-meta data-count className="font-display text-5xl font-bold tabular-nums md:text-7xl">
            000
          </span>
        </div>
      </div>
      <div data-meta className="absolute inset-x-0 top-1/2 h-px bg-line">
        <div data-bar className="h-full origin-left scale-x-0 bg-accent" />
      </div>
    </div>
  );
}
