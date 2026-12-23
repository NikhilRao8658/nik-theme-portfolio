import { useLayoutEffect, useRef, type ElementType } from 'react';
import { gsap } from '../../lib/scroll';
import { prefersReducedMotion } from '../../lib/theme';

type Props = {
  text: string;
  as?: ElementType;
  className?: string;
  by?: 'word' | 'char';
  delay?: number;
  stagger?: number;
  /** Animate on mount instead of when scrolled into view. */
  immediate?: boolean;
};

/**
 * Splits text and flips each piece up out of a mask (GSAP + ScrollTrigger).
 * Screen readers get the whole string.
 */
export default function SplitText({ text, as: Tag = 'span', className = '', by = 'word', delay = 0, stagger, immediate }: Props) {
  const ref = useRef<HTMLElement>(null);
  const words = text.split(' ');

  useLayoutEffect(() => {
    if (prefersReducedMotion() || !ref.current) return;
    const el = ref.current;
    const ctx = gsap.context(() => {
      gsap.from(el.querySelectorAll('[data-piece]'), {
        yPercent: 115,
        rotationX: -70,
        rotate: 3,
        transformOrigin: '50% 100% -20px',
        duration: 1.1,
        delay,
        ease: 'expo.out',
        stagger: stagger ?? (by === 'char' ? 0.022 : 0.06),
        scrollTrigger: immediate ? undefined : { trigger: el, start: 'top 88%', once: true },
      });
    }, el);
    return () => ctx.revert();
  }, [text, by, delay, stagger, immediate]);

  return (
    <Tag ref={ref} className={className} aria-label={text}>
      <span aria-hidden="true" className="inline" style={{ perspective: 600 }}>
        {words.map((w, wi) => (
          <span key={wi} className="-mb-[0.12em] inline-block overflow-hidden pb-[0.12em] align-bottom whitespace-nowrap">
            {(by === 'char' ? w.split('') : [w]).map((piece, pi) => (
              <span key={pi} data-piece className="inline-block will-change-transform">
                {piece}
              </span>
            ))}
            {wi < words.length - 1 && <span className="inline-block">&nbsp;</span>}
          </span>
        ))}
      </span>
    </Tag>
  );
}
