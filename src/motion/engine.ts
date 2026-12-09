/**
 * Mood engine: framework-free. Works from an Astro <script> or a Next.js client component.
 *
 * - Each mood registers a Scene (its layer element + intro/exit/idle choreography).
 * - go(mood) morphs to a mood: outgoing exit, soft-edged circular wipe, incoming intro.
 * - scrub(p) / release(p) let a slider drive the same morph live (p is 0..2 along the slider).
 * - The chosen mood is set on <html data-mood>, saved to localStorage ("mood") and announced
 *   with a "mood_change" CustomEvent on window.
 */
import { gsap } from "gsap";

export const MOODS = ["electric", "core", "calm"] as const;
export type Mood = (typeof MOODS)[number];
export const MOOD_LABELS: Record<Mood, string> = { electric: "Electric", core: "mood", calm: "Calm" };
export const DEFAULT_MOOD: Mood = "core";
export const STORAGE_KEY = "mood";

export interface Scene {
  el: HTMLElement;
  /** put every animated element in its pre-intro state */
  reset(): void;
  /** entrance choreography, returned paused-able */
  intro(): gsap.core.Timeline;
  /** exit choreography; must be scrubbable (no callbacks that can't be reversed) */
  exit(): gsap.core.Timeline;
  /** start idle loops (bobbing, line boil, WebGL) */
  start(): void;
  /** stop idle loops */
  stop(): void;
  /** pointer parallax, x/y in -1..1 */
  pointer?(x: number, y: number): void;
}

type Listener = (mood: Mood) => void;

const scenes = new Map<Mood, Scene>();
const listeners = new Set<Listener>();
let cur: Scene | null = null;
let curMood: Mood = DEFAULT_MOOD;
let tl: gsap.core.Timeline | null = null;
let z = 1;
let scrubState: { target: Mood; inc: Scene; ex: gsap.core.Timeline; f: number } | null = null;
let origin = { x: "50%", y: "42%" };

const reduceMQ = typeof window !== "undefined" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
export const reducedMotion = () => !!reduceMQ?.matches || document.documentElement.dataset.motion === "reduce";

export function isMood(v: unknown): v is Mood {
  return typeof v === "string" && (MOODS as readonly string[]).includes(v);
}

/** Read the mood that the inline <head> script already applied (no flash). */
export function initialMood(): Mood {
  const m = document.documentElement.dataset.mood;
  return isMood(m) ? m : DEFAULT_MOOD;
}

export function currentMood() {
  return curMood;
}

export function onMoodChange(fn: Listener) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function register(mood: Mood, scene: Scene) {
  scenes.set(mood, scene);
  return () => scenes.delete(mood);
}

/** Set where the wipe grows from, in viewport px (e.g. the slider thumb) or percentages. */
export function setOrigin(x: number | string, y: number | string) {
  origin = { x: typeof x === "number" ? `${x}px` : x, y: typeof y === "number" ? `${y}px` : y };
}

const wipe = (f: number) => ({ "--wipe-r": `${(f * 110).toFixed(2)}vmax`, "--wipe-x": origin.x, "--wipe-y": origin.y });

function commit(mood: Mood) {
  curMood = mood;
  const html = document.documentElement;
  html.dataset.mood = mood;
  try {
    localStorage.setItem(STORAGE_KEY, mood);
  } catch {}
  window.dispatchEvent(new CustomEvent("mood_change", { detail: { mood } }));
  listeners.forEach((fn) => fn(mood));
}

function prep(s: Scene) {
  s.stop();
  s.reset();
  s.el.classList.add("is-on");
  s.el.removeAttribute("inert");
  s.el.style.zIndex = String(++z);
  s.start();
}

function hide(s: Scene) {
  s.stop();
  s.el.classList.remove("is-on", "is-wiping");
  s.el.setAttribute("inert", "");
  gsap.set(s.el, { scale: 1, clearProps: "--wipe-r" });
}

/** First paint: show the initial mood and play its intro. */
export function start(mood: Mood = initialMood()) {
  const s = scenes.get(mood);
  if (!s) return;
  scenes.forEach((o, m) => m !== mood && hide(o));
  prep(s);
  cur = s;
  curMood = mood;
  document.documentElement.classList.remove("motion-pending");
  if (reducedMotion()) {
    s.intro().progress(1);
  } else {
    tl = gsap.timeline().add(s.intro(), 0.05);
  }
  listeners.forEach((fn) => fn(mood));
}

/** Morph to a mood (click, keyboard, or a snapped release). */
export function go(mood: Mood, { replay = false } = {}) {
  const inc = scenes.get(mood);
  if (!inc) return;
  const out = cur && cur !== inc ? cur : null;
  if (cur === inc && !replay) return;
  if (scrubState) cancelScrub();
  tl?.progress(1).kill();
  prep(inc);
  commit(mood);
  cur = inc;

  if (reducedMotion()) {
    inc.intro().progress(1);
    inc.stop();
    gsap.fromTo(inc.el, { opacity: 0 }, { opacity: 1, duration: out ? 0.3 : 0, onComplete: () => out && hide(out) });
    return;
  }
  tl = gsap.timeline();
  if (out) {
    inc.el.classList.add("is-wiping");
    tl.add(out.exit(), 0)
      .to(out.el, { scale: 1.05, duration: 1.6, ease: "power3.inOut" }, 0.1)
      .fromTo(inc.el, { ...wipe(0), scale: 1.08 }, { ...wipe(1), scale: 1, duration: 1.6, ease: "power3.inOut" }, 0.2)
      .add(inc.intro(), 0.55);
  } else {
    tl.add(inc.intro(), 0.1);
  }
  tl.call(() => {
    inc.el.classList.remove("is-wiping");
    if (out) hide(out);
  });
}

/** Live preview while dragging: p is the slider position, 0..MOODS.length-1. */
export function scrub(p: number) {
  if (!cur || reducedMotion()) return;
  const ci = MOODS.indexOf(curMood);
  const dir = p > ci ? 1 : -1;
  const ti = ci + dir;
  const f = Math.min(1, Math.abs(p - ci));
  if (scrubState && MOODS[ti] !== scrubState.target) cancelScrub();
  if (ti < 0 || ti >= MOODS.length || f < 0.015) {
    if (scrubState) cancelScrub();
    return;
  }
  if (!scrubState) {
    tl?.progress(1).kill();
    const inc = scenes.get(MOODS[ti]);
    if (!inc) return;
    prep(inc);
    inc.el.classList.add("is-wiping");
    scrubState = { target: MOODS[ti], inc, ex: cur.exit().pause(), f: 0 };
  }
  scrubState.f = f;
  gsap.set(scrubState.inc.el, { ...wipe(f), scale: 1.08 - 0.08 * f });
  gsap.set(cur.el, { scale: 1 + 0.05 * f });
  scrubState.ex.progress(f);
}

function cancelScrub() {
  const s = scrubState;
  if (!s || !cur) return;
  scrubState = null;
  s.ex.progress(0).kill();
  hide(s.inc);
  gsap.set(cur.el, { scale: 1 });
  cur.start();
}

/** Drag ended at position p: finish the morph, reverse it, or jump further. */
export function release(p: number) {
  const r = Math.max(0, Math.min(MOODS.length - 1, Math.round(p)));
  const target = MOODS[r];
  const s = scrubState;
  if (!s) {
    if (target !== curMood) go(target);
    return;
  }
  scrubState = null;
  if (target === s.target) {
    const out = cur!;
    cur = s.inc;
    commit(target);
    const d = 0.5 + 0.8 * (1 - s.f);
    tl = gsap
      .timeline()
      .to(s.ex, { progress: 1, duration: 0.4, ease: "power1.out" }, 0)
      .to(out.el, { scale: 1.05, duration: d, ease: "power3.out" }, 0)
      .to(s.inc.el, { ...wipe(1), scale: 1, duration: d, ease: "power3.out" }, 0)
      .add(s.inc.intro(), 0.05)
      .call(() => {
        s.inc.el.classList.remove("is-wiping");
        s.ex.kill();
        hide(out);
      });
  } else if (target === curMood) {
    gsap
      .timeline()
      .to(s.inc.el, { ...wipe(0), scale: 1.08, duration: 0.6, ease: "power3.inOut" }, 0)
      .to(cur!.el, { scale: 1, duration: 0.6, ease: "power3.inOut" }, 0)
      .to(s.ex, { progress: 0, duration: 0.6, ease: "power3.out" }, 0)
      .call(() => {
        s.ex.kill();
        hide(s.inc);
        cur!.start();
      });
  } else {
    s.ex.progress(0).kill();
    hide(s.inc);
    gsap.set(cur!.el, { scale: 1 });
    go(target);
  }
}

/** Forward pointer movement to the active scene for parallax. */
export function bindPointer() {
  const onMove = (e: PointerEvent) => {
    if (reducedMotion()) return;
    cur?.pointer?.((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  return () => window.removeEventListener("pointermove", onMove);
}

/**
 * Inline <head> script (as a string) that applies the saved mood before first paint.
 * Astro: <script is:inline set:html={HEAD_SCRIPT} />. Next.js: see the "preventing flash" guide.
 */
export const HEAD_SCRIPT = `(function(){var d=document.documentElement,m;try{m=new URLSearchParams(location.search).get('mood')||localStorage.getItem('${STORAGE_KEY}')}catch(e){}if(['electric','core','calm'].indexOf(m)<0)m='${DEFAULT_MOOD}';d.dataset.mood=m;if(!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('motion-pending');setTimeout(function(){d.classList.remove('motion-pending')},3000)}})();`;
