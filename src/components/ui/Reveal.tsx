import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { gsap } from '../../lib/scroll';
import { prefersReducedMotion } from '../../lib/theme';

type Props = { children: ReactNode; delay?: number; y?: number; className?: string; as?: 'div' | 'li' };

/** Fades and lifts its content in once, when it scrolls into view (GSAP ScrollTrigger). */
export default function Reveal({ children, delay = 0, y = 40, className = '', as = 'div' }: Props) {
  const ref = useRef<HTMLDivElement & HTMLLIElement>(null);

  useLayoutEffect(() => {
    if (prefersReducedMotion() || !ref.current) return;
    const el = ref.current;
    const ctx = gsap.context(() => {
      gsap.from(el, {
        autoAlpha: 0,
        y,
        filter: 'blur(8px)',
        duration: 1.1,
        delay,
        ease: 'expo.out',
        clearProps: 'filter',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      });
    }, el);
    return () => ctx.revert();
  }, [delay, y]);

  const Comp = as;
  return (
    <Comp ref={ref} className={className}>
      {children}
    </Comp>
  );
}
