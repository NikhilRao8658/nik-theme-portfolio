import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { gsap, ScrollTrigger } from '../../lib/scroll';
import { prefersReducedMotion } from '../../lib/theme';

/**
 * The 3D world: one particle cloud fixed behind the page that re-forms into a new
 * shape for every section as you scroll.
 *
 *   home → sphere · about → knot · skills → orbits · projects → wave field
 *   experience → helix · contact → portal
 *
 * All shapes live in the vertex shader as attributes; a single `uMorph` value (0–5)
 * blends between neighbours, with a per-particle stagger so the swap ripples.
 */

const SECTIONS = ['about', 'expertise', 'projects', 'experience', 'contact'];
const SHAPES = 6;

const TAU = Math.PI * 2;
const rnd = (a = 1) => (Math.random() * 2 - 1) * a;
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

function buildShapes(n: number): Float32Array[] {
  const out = Array.from({ length: SHAPES }, () => new Float32Array(n * 3));
  const set = (k: number, i: number, x: number, y: number, z: number) => {
    out[k][i * 3] = x;
    out[k][i * 3 + 1] = y;
    out[k][i * 3 + 2] = z;
  };
  const golden = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < n; i++) {
    // 0 · sphere (fibonacci) with a soft shell
    {
      const y = 1 - (i / (n - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = golden * i;
      const R = 1.55 + gauss() * 0.06;
      set(0, i, Math.cos(th) * r * R, y * R, Math.sin(th) * r * R);
    }
    // 1 · torus knot (2,3)
    {
      const t = Math.random() * TAU;
      const p = 2,
        q = 3;
      const rr = Math.cos(q * t) + 2;
      const cx = rr * Math.cos(p * t),
        cy = rr * Math.sin(p * t),
        cz = -Math.sin(q * t);
      const s = 0.5;
      set(1, i, (cx + gauss() * 0.28) * s, (cy + gauss() * 0.28) * s, (cz + gauss() * 0.28) * s);
    }
    // 2 · orbits: three tilted rings + a small core
    {
      if (i % 10 === 0) {
        const a = Math.random() * TAU,
          b = Math.acos(rnd());
        const R = 0.35 * Math.cbrt(Math.random());
        set(2, i, R * Math.sin(b) * Math.cos(a), R * Math.cos(b), R * Math.sin(b) * Math.sin(a));
      } else {
        const ring = i % 3;
        const R = [1.15, 1.75, 2.35][ring] + gauss() * 0.05;
        const a = Math.random() * TAU;
        let x = Math.cos(a) * R,
          y = gauss() * 0.03,
          z = Math.sin(a) * R;
        const tilt = [0.35, -0.55, 1.15][ring];
        const yaw = [0, 0.9, -0.6][ring];
        // tilt around x, then yaw around y
        const y1 = y * Math.cos(tilt) - z * Math.sin(tilt);
        const z1 = y * Math.sin(tilt) + z * Math.cos(tilt);
        const x2 = x * Math.cos(yaw) + z1 * Math.sin(yaw);
        const z2 = -x * Math.sin(yaw) + z1 * Math.cos(yaw);
        x = x2;
        y = y1;
        z = z2;
        set(2, i, x, y, z);
      }
    }
    // 3 · wave field (a wide floor; the shader animates the swell)
    {
      const cols = 160;
      const rows = Math.ceil(n / cols);
      const cx = (i % cols) / (cols - 1);
      const cz = Math.floor(i / cols) / Math.max(1, rows - 1);
      const x = (cx - 0.5) * 12;
      const z = (cz - 0.5) * 7;
      set(3, i, x, Math.sin(x * 0.9) * Math.cos(z * 1.1) * 0.25, z);
    }
    // 4 · double helix with rungs
    {
      const t = Math.random();
      const y = (t - 0.5) * 5.2;
      const a = t * TAU * 2.6;
      const R = 0.85;
      if (i % 5 === 0) {
        const k = Math.random();
        const ax = Math.cos(a) * R,
          az = Math.sin(a) * R;
        set(4, i, ax + (-ax * 2) * k, y + gauss() * 0.02, az + (-az * 2) * k);
      } else {
        const strand = i % 2 ? 0 : Math.PI;
        set(4, i, Math.cos(a + strand) * R + gauss() * 0.06, y, Math.sin(a + strand) * R + gauss() * 0.06);
      }
    }
    // 5 · portal: a glowing ring with a swirling disc inside
    {
      const a = Math.random() * TAU;
      if (i % 4 === 0) {
        const r = Math.pow(Math.random(), 0.6) * 1.7;
        set(5, i, Math.cos(a + r * 1.8) * r, Math.sin(a + r * 1.8) * r, gauss() * 0.05);
      } else {
        const R = 1.95 + gauss() * 0.14;
        set(5, i, Math.cos(a) * R, Math.sin(a) * R, gauss() * 0.14);
      }
    }
  }
  return out;
}

const vertex = /* glsl */ `
  attribute vec3 s1;
  attribute vec3 s2;
  attribute vec3 s3;
  attribute vec3 s4;
  attribute vec3 s5;
  attribute float aRand;

  uniform float uMorph;
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform vec4 uXform[6];   // xyz = offset, w = scale (per shape)
  uniform float uSpin[6];   // spin speed (per shape)
  uniform float uAlphaK[6]; // opacity (per shape)
  uniform vec2 uMouse;

  varying float vRand;
  varying float vAlpha;

  vec3 rotY(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z); }

  vec3 place(vec3 p, int k) {
    vec4 xf = uXform[k];
    return rotY(p, uTime * uSpin[k]) * xf.w + xf.xyz;
  }

  void main() {
    // staggered morph: every particle leaves a little earlier or later than its neighbours
    float base = floor(uMorph);
    float f = uMorph - base;
    f = smoothstep(aRand * 0.45, 0.55 + aRand * 0.45, f);
    float m = base + f;

    float w0 = max(0.0, 1.0 - abs(m - 0.0));
    float w1 = max(0.0, 1.0 - abs(m - 1.0));
    float w2 = max(0.0, 1.0 - abs(m - 2.0));
    float w3 = max(0.0, 1.0 - abs(m - 3.0));
    float w4 = max(0.0, 1.0 - abs(m - 4.0));
    float w5 = max(0.0, 1.0 - abs(m - 5.0));

    vec3 wave = s3;
    wave.y += sin(uTime * 1.1 + s3.x * 1.3 + s3.z * 0.9) * 0.18;

    vec3 p = place(position, 0) * w0 + place(s1, 1) * w1 + place(s2, 2) * w2
           + place(wave, 3) * w3 + place(s4, 4) * w4 + place(s5, 5) * w5;

    // particles in transit swirl outward a little
    float transit = 1.0 - abs(f - 0.5) * 2.0;
    p += normalize(p + 0.001) * transit * 0.35 * aRand;

    // idle shimmer
    p += 0.03 * vec3(sin(uTime * 0.9 + aRand * 40.0), cos(uTime * 0.7 + aRand * 31.0), sin(uTime * 0.8 + aRand * 17.0));

    vec4 mv = modelViewMatrix * vec4(p, 1.0);

    // the cursor gently pushes particles away in screen space
    vec4 clip = projectionMatrix * mv;
    vec2 ndc = clip.xy / clip.w;
    vec2 d = ndc - uMouse;
    float push = smoothstep(0.35, 0.0, length(d));
    mv.xy += normalize(d + 0.0001) * push * 0.25;

    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.45 + aRand * 0.9) * uPixelRatio * (6.0 / -mv.z);

    vRand = aRand;
    vAlpha = uAlphaK[0] * w0 + uAlphaK[1] * w1 + uAlphaK[2] * w2 + uAlphaK[3] * w3 + uAlphaK[4] * w4 + uAlphaK[5] * w5;
  }
`;

const fragment = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uOpacity;
  varying float vRand;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.05, d);
    if (a < 0.01) discard;
    vec3 col = mix(uColorB, uColorA, step(0.72, vRand));
    gl_FragColor = vec4(col, a * uOpacity * vAlpha);
  }
`;

function cssColor(name: string) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return new THREE.Color(v || '#ffffff');
}

export default function World() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'high-performance' });
    } catch {
      return; // no WebGL — the page works fine without the world
    }
    const reduced = prefersReducedMotion();
    const small = window.matchMedia('(max-width: 767px)').matches;
    const N = small ? 5000 : 12000;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 0, 7);

    const shapes = buildShapes(N);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(shapes[0], 3));
    for (let k = 1; k < SHAPES; k++) geo.setAttribute(`s${k}`, new THREE.BufferAttribute(shapes[k], 3));
    const rand = new Float32Array(N);
    for (let i = 0; i < N; i++) rand[i] = Math.random();
    geo.setAttribute('aRand', new THREE.BufferAttribute(rand, 1));

    const xform = Array.from({ length: SHAPES }, () => new THREE.Vector4(0, 0, 0, 1));
    const uniforms = {
      uMorph: { value: 0 },
      uTime: { value: 0 },
      uSize: { value: small ? 2.6 : 2.2 },
      uPixelRatio: { value: Math.min(2, window.devicePixelRatio || 1) },
      uXform: { value: xform },
      uSpin: { value: [0.08, 0.12, 0.1, 0, 0.25, 0.06] },
      uAlphaK: { value: [1, 0.5, 0.75, 0.55, 0.45, 1] },
      uMouse: { value: new THREE.Vector2(9, 9) },
      uColorA: { value: new THREE.Color() },
      uColorB: { value: new THREE.Color() },
      uOpacity: { value: 1 },
    };
    const mat = new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms, transparent: true, depthWrite: false });
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    scene.add(points);

    const applyTheme = () => {
      const light = document.documentElement.dataset.theme === 'light';
      uniforms.uColorA.value.copy(cssColor('--accent'));
      uniforms.uColorB.value.copy(cssColor('--fg'));
      mat.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
      uniforms.uOpacity.value = light ? 0.55 : 0.85;
      mat.needsUpdate = true;
    };
    applyTheme();
    const mo = new MutationObserver(applyTheme);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    // Where each shape sits on screen. Desktop pushes them aside so text stays readable.
    const layout = () => {
      const w = window.innerWidth,
        h = window.innerHeight;
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const halfW = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z * camera.aspect;
      const wide = w >= 1024;
      const side = wide ? Math.min(halfW * 0.5, 3.2) : 0;
      const sc = wide ? 1 : Math.min(1, halfW / 2.6);
      const conf: [number, number, number, number][] = [
        [side * 0.85, 0.1, 0, 1.05 * sc], // sphere
        [-side, 0, -0.5, 0.95 * sc], // knot
        [side * 0.9, 0, -0.5, 1 * sc], // orbits
        [0, -1.7, -1, 1 * (wide ? 1 : 0.8)], // wave floor
        [wide ? halfW * 0.86 : 0, 0, -0.8, 0.95 * sc], // helix (hugs the right edge)
        [0, 0.15, 0, 1.05 * sc], // portal
      ];
      conf.forEach(([x, y, z, s], k) => xform[k].set(x, y, z, s));
    };
    layout();
    window.addEventListener('resize', layout);

    // pointer → tilt + push
    const tilt = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -((e.clientY / window.innerHeight) * 2 - 1);
      target.x = nx;
      target.y = ny;
      uniforms.uMouse.value.set(nx, ny);
    };
    const onLeave = () => uniforms.uMouse.value.set(9, 9);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    // scroll → morph: each section adds 0→1 as its top travels from the bottom of the screen to 30% from the top.
    // Section positions are cached (re-measured whenever ScrollTrigger refreshes, e.g. on resize or
    // when a pin is added) so nothing reads layout while scrolling.
    let tops: number[] = [];
    const measureTops = () => {
      const y = window.scrollY;
      tops = SECTIONS.map((id) => {
        const el = document.getElementById(id);
        if (!el) return Infinity;
        // a pinned section sits inside ScrollTrigger's spacer; the spacer holds its real place in the page
        const box = el.parentElement?.classList.contains('pin-spacer') ? el.parentElement : el;
        return box.getBoundingClientRect().top + y;
      });
    };
    measureTops();
    ScrollTrigger.addEventListener('refresh', measureTops);
    const progressOf = () => {
      const vh = window.innerHeight;
      const y = window.scrollY;
      let m = 0;
      for (const t of tops) m += gsap.utils.clamp(0, 1, (vh - (t - y)) / (vh * 0.7));
      return m;
    };

    let morph = progressOf();
    uniforms.uMorph.value = morph;
    const tick = (time: number, delta: number) => {
      if ('locked' in document.documentElement.dataset) return; // hidden behind a modal: skip the GPU work
      const goal = progressOf();
      morph += (goal - morph) * Math.min(1, delta / 120);
      uniforms.uMorph.value = morph;
      if (!reduced) uniforms.uTime.value = time;
      tilt.x += (target.x - tilt.x) * 0.04;
      tilt.y += (target.y - tilt.y) * 0.04;
      points.rotation.y = tilt.x * 0.25;
      points.rotation.x = -tilt.y * 0.15;
      renderer.render(scene, camera);
    };
    gsap.ticker.add(tick);
    canvas.classList.add('is-on');

    return () => {
      gsap.ticker.remove(tick);
      ScrollTrigger.removeEventListener('refresh', measureTops);
      mo.disconnect();
      window.removeEventListener('resize', layout);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
    };
  }, []);

  return <canvas ref={ref} className="world-canvas" aria-hidden="true" />;
}
