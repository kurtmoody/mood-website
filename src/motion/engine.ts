/**
 * Mood engine: one engine for every page.
 *
 * A mood switch changes colour and type on one shared layout (Kurt, 2026-12-09). The engine morphs
 * the WHOLE page with a View Transition: the new mood grows out of the slider thumb as a soft-edged
 * circle over a snapshot of the old one. While the slider is dragged the circle follows the thumb
 * live (the transition is paused and scrubbed); on release it finishes, or rolls back.
 *
 * - Pages with art (the homepage hero) register a Scene per mood: its layer is shown and its intro
 *   plays inside the incoming mood, live.
 * - Browsers without View Transitions, and reduced-motion users, get an instant switch; colour
 *   tokens still glide (moods.css) unless motion is reduced.
 * - The mood is set on <html data-mood>, saved to localStorage ("mood") and announced with a
 *   "mood_change" CustomEvent on window once a switch is final.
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
  /** entrance choreography */
  intro(): gsap.core.Timeline;
  /** optional exit choreography (unused since the page-wide morph; kept for scenes that have one) */
  exit?(): gsap.core.Timeline;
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
let introTl: gsap.core.Timeline | null = null;

const DURATION = 1300;

const reduceMQ = typeof window !== "undefined" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
export const reducedMotion = () => !!reduceMQ?.matches || document.documentElement.dataset.motion === "reduce";
const canMorph = () => typeof document !== "undefined" && "startViewTransition" in document && !reducedMotion();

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

/** Where the morph grows from, in viewport px (the slider thumb). */
export function setOrigin(x: number, y: number) {
  const s = document.documentElement.style;
  s.setProperty("--vt-x", `${Math.round(x)}px`);
  s.setProperty("--vt-y", `${Math.round(y)}px`);
}

/* ---------- applying a mood (DOM only) ---------- */

function showScene(mood: Mood, { intro = true } = {}) {
  const s = scenes.get(mood);
  if (!s) return;
  scenes.forEach((o, m) => {
    if (m === mood) return;
    o.stop();
    o.el.classList.remove("is-on");
    o.el.setAttribute("inert", "");
  });
  introTl?.progress(1).kill();
  s.stop();
  s.reset();
  s.el.classList.add("is-on");
  s.el.removeAttribute("inert");
  s.start();
  cur = s;
  if (!intro || reducedMotion()) s.intro().progress(1);
  else introTl = gsap.timeline().add(s.intro(), 0.12);
}

/** Keep the reader's place: what sits at the reading line stays there after the restyle. */
function anchorScroll() {
  if (scrollY < 1) return () => {};
  const line = innerHeight * 0.3;
  let anchor: Element | null = null;
  let off = 0;
  for (const el of document.querySelectorAll("main section, main > div, footer")) {
    const r = el.getBoundingClientRect();
    if (r.top <= line && r.bottom > line) {
      anchor = el;
      off = r.top;
    }
  }
  return () => {
    if (!anchor) return;
    const d = anchor.getBoundingClientRect().top - off;
    if (Math.abs(d) > 0.5) window.scrollBy({ top: d, behavior: "instant" as ScrollBehavior });
  };
}

function apply(mood: Mood, opts?: { intro?: boolean }) {
  const restore = anchorScroll();
  document.documentElement.dataset.mood = mood;
  curMood = mood;
  showScene(mood, opts);
  restore();
}

function announce(mood: Mood) {
  try {
    localStorage.setItem(STORAGE_KEY, mood);
  } catch {}
  window.dispatchEvent(new CustomEvent("mood_change", { detail: { mood } }));
  listeners.forEach((fn) => fn(mood));
}

/* ---------- the morph (View Transition, scrubbable) ---------- */

interface Morph {
  from: Mood;
  to: Mood;
  vt: ViewTransition;
  anims: Animation[];
  hold: Animation | null;
  f: number;
  ready: boolean;
  settling: boolean;
  onReady: (() => void) | null;
}
let morph: Morph | null = null;

function begin(to: Mood): Morph {
  const html = document.documentElement;
  html.classList.add("vt-active");
  const m: Morph = { from: curMood, to, vt: null as unknown as ViewTransition, anims: [], hold: null, f: 0, ready: false, settling: false, onReady: null };
  m.vt = document.startViewTransition(() => apply(to));
  m.vt.ready
    .then(() => {
      const opt = (pseudoElement: string): KeyframeAnimationOptions => ({ duration: DURATION, easing: "linear", fill: "both", pseudoElement });
      m.anims = [
        html.animate({ "--vt-r": ["0vmax", "150vmax"] } as PropertyIndexedKeyframes, opt("::view-transition-new(root)")),
        html.animate({ transform: ["scale(1.06)", "scale(1)"] }, opt("::view-transition-new(root)")),
        html.animate({ transform: ["scale(1)", "scale(1.04)"], filter: ["blur(0px)", "blur(3px)"] }, opt("::view-transition-old(root)")),
      ];
      // keeps the transition open until we end it, so a drag can pause, scrub and roll back
      m.hold = html.animate({ opacity: [1, 1] }, { duration: 1e9, pseudoElement: "::view-transition-group(root)" });
      m.anims.forEach((a) => {
        a.pause();
        a.currentTime = m.f * DURATION;
      });
      m.ready = true;
      m.onReady?.();
    })
    .catch(() => end(m));
  m.vt.finished.finally(() => {
    html.classList.remove("vt-active");
    if (morph === m) morph = null;
  });
  return m;
}

function end(m: Morph) {
  try {
    m.vt.skipTransition();
  } catch {}
}

/** Drive the morph to 1 (finish) or 0 (roll back) with the house easing. */
function settle(m: Morph, to: 0 | 1, ms: number, done: () => void) {
  m.settling = true;
  const run = () => {
    const proxy = { f: m.f };
    gsap.to(proxy, {
      f: to,
      duration: ms / 1000,
      ease: to === 1 ? "power3.out" : "power3.inOut",
      onUpdate: () => {
        m.f = proxy.f;
        m.anims.forEach((a) => (a.currentTime = m.f * DURATION));
      },
      onComplete: done,
    });
  };
  m.ready ? run() : (m.onReady = run);
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/* ---------- public API ---------- */

/** First paint: show the initial mood and play its intro. */
export function start(mood: Mood = initialMood()) {
  curMood = mood;
  document.documentElement.dataset.mood = mood;
  showScene(mood);
  document.documentElement.classList.remove("motion-pending");
  listeners.forEach((fn) => fn(mood));
}

/** Morph to a mood (click, keyboard, or a snapped release). */
export function go(mood: Mood) {
  if (morph) return;
  if (mood === curMood) return;
  if (!canMorph()) {
    apply(mood);
    announce(mood);
    return;
  }
  const m = (morph = begin(mood));
  settle(m, 1, DURATION, () => {
    end(m);
    announce(mood);
  });
}

/** Live preview while dragging: p is the slider position, 0..MOODS.length-1. */
export function scrub(p: number) {
  if (!canMorph()) return;
  const ci = MOODS.indexOf(curMood);
  if (!morph) {
    if (Math.abs(p - ci) < 0.03) return;
    const ti = ci + (p > ci ? 1 : -1);
    if (ti < 0 || ti >= MOODS.length) return;
    morph = begin(MOODS[ti]);
  }
  const m = morph;
  if (m.settling) return;
  const fi = MOODS.indexOf(m.from);
  const ti = MOODS.indexOf(m.to);
  const raw = Math.max(0, Math.min(1, (p - fi) / (ti - fi)));
  m.f = easeInOut(raw);
  if (m.ready) m.anims.forEach((a) => (a.currentTime = m.f * DURATION));
}

/** Drag ended at position p: finish the morph, roll it back, or carry on to the far mood. */
export function release(p: number) {
  const target = MOODS[Math.max(0, Math.min(MOODS.length - 1, Math.round(p)))];
  const m = morph;
  if (!m) {
    if (target !== curMood) go(target);
    return;
  }
  if (target === m.from) {
    settle(m, 0, 600, () => {
      apply(m.from, { intro: false }); // back to where we were, before the snapshot is lifted
      end(m);
    });
    return;
  }
  settle(m, 1, 300 + 700 * (1 - m.f), () => {
    end(m);
    announce(m.to);
    if (target !== m.to) m.vt.finished.finally(() => go(target));
  });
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
 * Astro: <script is:inline set:html={HEAD_SCRIPT} />.
 */
export const HEAD_SCRIPT = `(function(){var d=document.documentElement,m;try{m=new URLSearchParams(location.search).get('mood')||localStorage.getItem('${STORAGE_KEY}')}catch(e){}if(['electric','core','calm'].indexOf(m)<0)m='${DEFAULT_MOOD}';d.dataset.mood=m;if(!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('motion-pending');setTimeout(function(){d.classList.remove('motion-pending')},3000)}})();`;
