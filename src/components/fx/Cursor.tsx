import { useEffect, useRef, useState } from 'react';
import { gsap } from '../../lib/scroll';
import { prefersReducedMotion } from '../../lib/theme';

/**
 * A dot that sticks to the pointer and a ring that trails it.
 * The ring grows over links, and over anything with `data-cursor="Label"` it fills
 * with the accent colour and shows that label (e.g. "View").
 */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState('');
  const [on] = useState(() => window.matchMedia('(pointer: fine)').matches && !prefersReducedMotion());

  useEffect(() => {
    if (!on) return;
    const d = dot.current!;
    const r = ring.current!;
    const dx = gsap.quickTo(d, 'x', { duration: 0.08, ease: 'power3' });
    const dy = gsap.quickTo(d, 'y', { duration: 0.08, ease: 'power3' });
    const rx = gsap.quickTo(r, 'x', { duration: 0.55, ease: 'power3' });
    const ry = gsap.quickTo(r, 'y', { duration: 0.55, ease: 'power3' });
    gsap.set([d, r], { xPercent: -50, yPercent: -50 });

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
      d.classList.remove('is-hidden');
      r.classList.remove('is-hidden');
    };
    const over = (e: PointerEvent) => {
      const t = e.target as Element | null;
      const labelled = t?.closest<HTMLElement>('[data-cursor]');
      const link = t?.closest('a, button, [role="tab"], label');
      const text = labelled?.dataset.cursor ?? '';
      r.classList.toggle('is-label', !!text && text !== 'link');
      r.classList.toggle('is-link', (!text && !!link) || text === 'link');
      d.classList.toggle('is-hidden', !!text && text !== 'link');
      setLabel(text === 'link' ? '' : text);
    };
    const leave = () => {
      d.classList.add('is-hidden');
      r.classList.add('is-hidden');
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerover', over, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerover', over);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, [on]);

  if (!on) return null;
  return (
    <>
      <div ref={ring} className="cursor-ring is-hidden" aria-hidden="true">
        <span>{label}</span>
      </div>
      <div ref={dot} className="cursor-dot is-hidden" aria-hidden="true" />
    </>
  );
}
