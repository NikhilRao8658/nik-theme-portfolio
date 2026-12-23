import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Analytics } from '@vercel/analytics/react';
import { initSmoothScroll, ScrollTrigger } from './lib/scroll';
import { prefersReducedMotion } from './lib/theme';
import Loader from './components/Loader';
import Nav from './components/Nav';
import PullCord from './components/PullCord';
import Hero from './components/Hero';
import Cursor from './components/fx/Cursor';

// Below-the-fold sections, the chat assistant and the three.js world are their own chunks,
// mounted only once the intro has finished so their setup work never stutters the name animation.
const loadBelow = () => import('./components/Below');
const loadWorld = () => import('./components/fx/World');
const Below = lazy(loadBelow);
const World = lazy(loadWorld);
const ChatBot = lazy(() => import('./components/ChatBot'));
void loadBelow(); // small: fetch it now; the 3D world (three.js) is only fetched once the intro is over

/** Run after the browser has a quiet moment (or after `ms` at the latest). */
function whenIdle(fn: () => void, ms: number) {
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
  if (w.requestIdleCallback) w.requestIdleCallback(fn, { timeout: ms });
  else window.setTimeout(fn, ms);
}

export default function App() {
  // ready: the loader is lifting and the hero intro plays.
  // settled: the intro is over; now mount the heavy parts (sections + 3D world).
  const [ready, setReady] = useState(false);
  const [settled, setSettled] = useState(false);
  const done = useCallback(() => setReady(true), []);

  useEffect(() => initSmoothScroll(), []);
  useEffect(() => {
    if (!ready) return;
    const id = window.setTimeout(() => whenIdle(() => setSettled(true), 400), prefersReducedMotion() ? 0 : 1700);
    return () => window.clearTimeout(id);
  }, [ready]);
  useEffect(() => {
    if (settled) window.setTimeout(() => ScrollTrigger.refresh(), 300);
  }, [settled]);

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      {settled && (
        <Suspense fallback={null}>
          <World />
        </Suspense>
      )}
      <Loader onDone={done} />
      <Cursor />
      <PullCord />
      <Nav ready={ready} />
      <main id="main" className="relative z-[1]">
        <Hero ready={ready} />
        {settled ? (
          <Suspense fallback={<div className="min-h-screen" />}>
            <Below />
          </Suspense>
        ) : (
          <div className="min-h-screen" />
        )}
      </main>
      {settled && (
        <Suspense fallback={null}>
          <ChatBot />
        </Suspense>
      )}
      <div className="grain" aria-hidden="true" />
      <Analytics />
    </MotionConfig>
  );
}
