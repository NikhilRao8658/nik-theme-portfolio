import { useEffect, useRef } from 'react';
import { profile } from '../data/portfolio';

/**
 * The hero portrait: a transparent cut-out painted onto a canvas, so the page itself is the backdrop.
 *
 * The "falling into shadow" fade is painted *on the figure* (source-atop) in the page's
 * background colour, which also hides the hard crop at the bottom of the photo.
 *   light — soft fade at the very bottom
 *   dark  — rim light (CSS), lower body sinking into the dark
 * A barely-there breathing idle (CSS) keeps it from feeling frozen.
 */

const { src, width, height, alt } = profile.portrait;

/** Shadow fade per theme: [position 0–1, opacity of background colour]. */
const FADE: Record<'dark' | 'light', [number, number][]> = {
  dark: [
    [0.45, 0],
    [0.7, 0.5],
    [0.88, 0.9],
    [1, 1],
  ],
  light: [
    [0.72, 0],
    [0.94, 0.85],
    [1, 1],
  ],
};

function bgRgb() {
  const hex = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim().replace('#', '');
  const n = parseInt(hex.length === 3 ? hex.replace(/./g, (c) => c + c) : hex, 16);
  return Number.isNaN(n) ? [8, 8, 8] : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export default function HeroPortrait() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    const img = new Image();
    img.decoding = 'async';
    img.src = src;

    const paint = () => {
      if (!img.complete || !img.naturalWidth) return;
      const { width: w, height: h } = canvas;
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      const theme = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
      const [r, g, b] = bgRgb();
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, `rgba(${r},${g},${b},0)`);
      for (const [at, a] of FADE[theme]) grad.addColorStop(at, `rgba(${r},${g},${b},${a})`);
      ctx.globalCompositeOperation = 'source-atop'; // only on the figure's pixels
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
    };

    img.onload = paint;
    paint();

    // Repaint when the lights switch so the fade matches the new background.
    const mo = new MutationObserver(paint);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => mo.disconnect();
  }, []);

  return (
    <div className="hero-film is-idle relative mx-auto flex h-full w-fit items-end">
      <div aria-hidden="true" className="hero-film__pool" />
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        role="img"
        aria-label={alt}
        className="hero-film__media block h-full max-h-full w-auto max-w-none select-none"
        style={{ aspectRatio: `${width} / ${height}` }}
      />
    </div>
  );
}
