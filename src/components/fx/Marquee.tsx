import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '../../lib/scroll';
import { prefersReducedMotion } from '../../lib/theme';

/**
 * An endless ribbon of words. It drifts on its own, speeds up with your scroll
 * and flips direction when you scroll back up.
 */
export default function Marquee({ items, className = '', reverse = false }: { items: string[]; className?: string; reverse?: boolean }) {
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !track.current) return;
    const el = track.current;
    const ctx = gsap.context(() => {
      const loop = gsap.fromTo(el, { xPercent: reverse ? -50 : 0 }, { xPercent: reverse ? 0 : -50, duration: 40, ease: 'none', repeat: -1 });
      loop.totalTime(loop.duration() * 500); // room to play backwards when scrolling up
      let flip = 1;
      ScrollTrigger.create({
        trigger: el,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const v = self.getVelocity();
          flip = self.direction === 1 ? 1 : -1;
          const boost = 1 + Math.min(6, Math.abs(v) / 400);
          gsap.to(loop, { timeScale: boost * flip, duration: 0.2, overwrite: true });
          gsap.to(loop, { timeScale: flip, duration: 1.2, delay: 0.2, ease: 'power2.out' });
        },
      });
    });
    return () => ctx.revert();
  }, [reverse]);

  const row = (hidden: boolean) => (
    <div className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((t, i) => (
        <span key={i} className="flex items-center">
          <span className="px-6 md:px-10">{t}</span>
          <span className="text-accent" aria-hidden="true">
            ✦
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <div className={`overflow-hidden whitespace-nowrap ${className}`}>
      <div ref={track} className="marquee">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
