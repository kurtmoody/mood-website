/**
 * Motion for the homepage sections below the hero: smooth scroll (Lenis), scroll reveals (GSAP ScrollTrigger),
 * the ticker, the method rows, the service pop-ups and the floating mood slider.
 * Everything is visible without JavaScript; hidden start states are only set here.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { reducedMotion } from "./engine";
import { splitMask } from "./split";

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;
const EASE = "power3.out";

function smoothScroll() {
  if (reducedMotion()) return;
  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, anchors: true });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis?.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

function reveals() {
  if (reducedMotion()) return;
  document.querySelectorAll<HTMLElement>('[data-reveal="words"]').forEach((el) => {
    const words = splitMask(el, "words");
    gsap.set(words, { yPercent: 110 });
    gsap.to(words, { yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.06, scrollTrigger: { trigger: el, start: "top 85%", once: true } });
  });
  document.querySelectorAll<HTMLElement>('[data-reveal="fade"]').forEach((el) => {
    gsap.from(el, { autoAlpha: 0, y: 28, duration: 1, ease: EASE, scrollTrigger: { trigger: el, start: "top 90%", once: true } });
  });
  // images open from a soft inset while the picture settles from a slight zoom
  document.querySelectorAll<HTMLElement>('[data-reveal="clip"]').forEach((el) => {
    const img = el.querySelector("img");
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 88%", once: true } });
    tl.fromTo(el, { clipPath: "inset(12% 8% 12% 8% round 120px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 1.4, ease: "expo.out", clearProps: "clipPath" });
    if (img) tl.fromTo(img, { scale: 1.25 }, { scale: 1, duration: 1.6, ease: "expo.out" }, 0);
  });
  // slow drift on images while they cross the screen
  document.querySelectorAll<HTMLElement>("[data-parallax-img]").forEach((img) => {
    gsap.fromTo(img, { yPercent: -4 }, { yPercent: 4, ease: "none", scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
  });
  const featured = document.querySelector<HTMLElement>("[data-featured-img]");
  if (featured) gsap.fromTo(featured, { yPercent: -10 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: featured.closest("section"), start: "top bottom", end: "bottom top", scrub: true } });
  // cards and logos come in as a staggered wave
  document.querySelectorAll<HTMLElement>("[data-stagger]").forEach((list) => {
    const items = list.querySelectorAll("[data-stagger-item]");
    gsap.from(items, { autoAlpha: 0, y: 60, duration: 1.1, ease: "expo.out", stagger: { each: 0.08, grid: "auto", from: "start" }, scrollTrigger: { trigger: list, start: "top 85%", once: true } });
  });
}

function ticker() {
  const root = document.querySelector<HTMLElement>("[data-ticker]");
  const track = root?.querySelector<HTMLElement>("[data-ticker-track]");
  const toggle = root?.querySelector<HTMLButtonElement>("[data-ticker-toggle]");
  if (!root || !track || !toggle) return;
  if (reducedMotion()) { toggle.hidden = true; return; }
  const loop = gsap.to(track, { xPercent: -50, duration: 28, ease: "none", repeat: -1 });
  let paused = false;
  toggle.addEventListener("click", () => {
    paused = !paused;
    toggle.setAttribute("aria-pressed", String(paused));
    paused ? loop.pause() : loop.play();
  });
  // scrolling speeds the band up and leans it in the scroll direction, then it eases back
  let dir = 1;
  const skew = gsap.quickTo(track, "skewX", { duration: 0.5, ease: "power3" });
  ScrollTrigger.create({
    trigger: root, start: "top bottom", end: "bottom top",
    onUpdate(self) {
      if (paused) return;
      const v = self.getVelocity();
      if (Math.abs(v) > 30) dir = v > 0 ? 1 : -1;
      const boost = 1 + Math.min(Math.abs(v) / 400, 5);
      gsap.to(loop, { timeScale: dir * boost, duration: 0.2, overwrite: true, onComplete: () => { gsap.to(loop, { timeScale: dir, duration: 1.2, ease: "power2.out" }); } });
      skew(gsap.utils.clamp(-8, 8, -v / 250));
      gsap.delayedCall(0.15, () => skew(0));
    },
  });
}

function method() {
  const root = document.querySelector<HTMLElement>("[data-method]");
  if (!root) return;
  const rows = [...root.querySelectorAll<HTMLElement>("[data-method-row]")];
  const activate = (i: number) => rows.forEach((r, j) => {
    r.classList.toggle("is-active", i === j);
    r.querySelector("[data-method-btn]")?.setAttribute("aria-expanded", String(i === j));
  });
  rows.forEach((row, i) => {
    row.querySelector("[data-method-btn]")?.addEventListener("click", () => activate(i));
    // the open step follows the reader down the list
    ScrollTrigger.create({ trigger: row, start: "top 55%", end: "bottom 55%", onEnter: () => activate(i), onEnterBack: () => activate(i) });
  });
}

function serviceDialogs() {
  document.querySelectorAll<HTMLButtonElement>("[data-svc-open]").forEach((btn) => {
    const dialog = document.getElementById(`svc-${btn.dataset.svcOpen}`) as HTMLDialogElement | null;
    const panel = dialog?.querySelector<HTMLElement>("[data-svc-panel]");
    if (!dialog || !panel) return;
    const close = () => {
      if (reducedMotion()) { dialog.close(); return; }
      gsap.to(panel, { autoAlpha: 0, y: 30, scale: 0.96, duration: 0.35, ease: "power2.in", onComplete: () => dialog.close() });
    };
    btn.addEventListener("click", () => {
      dialog.showModal();
      lenis?.stop();
      if (reducedMotion()) return;
      // grow the panel out of the card's arrow button
      const b = btn.getBoundingClientRect();
      const p = panel.getBoundingClientRect();
      gsap.fromTo(panel,
        { autoAlpha: 0, x: b.left + b.width / 2 - (p.left + p.width / 2), y: b.top + b.height / 2 - (p.top + p.height / 2), scale: 0.15 },
        { autoAlpha: 1, x: 0, y: 0, scale: 1, duration: 0.8, ease: "expo.out" });
      gsap.from(panel.querySelectorAll(".svc-panel-title, .svc-lead, .svc-details > div, .svc-more"), { autoAlpha: 0, y: 16, duration: 0.6, ease: EASE, stagger: 0.05, delay: 0.2 });
    });
    dialog.addEventListener("close", () => { lenis?.start(); gsap.set(panel, { clearProps: "all" }); btn.focus(); });
    dialog.addEventListener("cancel", (e) => { e.preventDefault(); close(); });
    dialog.querySelector("[data-svc-close]")?.addEventListener("click", close);
    dialog.addEventListener("click", (e) => { if (e.target === dialog) close(); });
  });
}

function floatingSlider() {
  const ui = document.querySelector<HTMLElement>("[data-float-ui]");
  const hero = document.querySelector<HTMLElement>("[data-hero]");
  if (!ui || !hero) return;
  ScrollTrigger.create({ trigger: hero, start: "top+=60 top", end: "max", toggleClass: { targets: ui, className: "is-floating" } });
}

/** Fonts change with the mood but can't be tweened: re-set the visible type with a soft blur-in instead of a snap. */
function retypeOnMoodChange() {
  if (reducedMotion()) return;
  const sel = ".h-display, .ticker-run, .svc-title, .method-name, .method-text, .work-title, .footer-h, .footer-col ul, .footer-col address, .clients-title";
  window.addEventListener("mood_change", () => {
    const vh = window.innerHeight;
    document.querySelectorAll<HTMLElement>(sel).forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      el.classList.remove("retype");
      void el.offsetWidth;
      el.classList.add("retype");
    });
    // heights may change with the new type: re-measure scroll triggers
    requestAnimationFrame(() => ScrollTrigger.refresh());
  });
}

export function initHome() {
  retypeOnMoodChange();
  smoothScroll();
  reveals();
  ticker();
  method();
  serviceDialogs();
  floatingSlider();
  // fonts and lazy images change heights: measure again once everything has loaded
  window.addEventListener("load", () => ScrollTrigger.refresh());
}
