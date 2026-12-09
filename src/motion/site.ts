/**
 * Motion shared by every page: the mood engine and slider, smooth scroll (Lenis), scroll reveals,
 * the floating slider backing, the phone menu, and the type re-set on a mood switch.
 * Everything is visible without JavaScript; hidden start states are only set here.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { reducedMotion, start } from "./engine";
import { initMoodSlider } from "./slider";
import { splitMask } from "./split";

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;
export const getLenis = () => lenis;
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
  // cards and logos come in as a staggered wave
  document.querySelectorAll<HTMLElement>("[data-stagger]").forEach((list) => {
    const items = list.querySelectorAll("[data-stagger-item]");
    gsap.from(items, { autoAlpha: 0, y: 60, duration: 1.1, ease: "expo.out", stagger: { each: 0.08, grid: "auto", from: "start" }, scrollTrigger: { trigger: list, start: "top 85%", once: true } });
  });
}

/** The slider is always on screen (fixed). Once the header has scrolled away it gets a soft backing. */
function floatingSlider() {
  const ui = document.querySelector<HTMLElement>("[data-float-ui]");
  if (!ui) return;
  ScrollTrigger.create({ start: 60, end: "max", toggleClass: { targets: ui, className: "is-floating" } });
}

function menu() {
  const dialog = document.querySelector<HTMLDialogElement>("[data-menu]");
  const opener = document.querySelector<HTMLButtonElement>("[data-menu-open]");
  if (!dialog || !opener) return;
  opener.addEventListener("click", () => {
    dialog.showModal();
    opener.setAttribute("aria-expanded", "true");
    lenis?.stop();
  });
  dialog.querySelector("[data-menu-close]")?.addEventListener("click", () => dialog.close());
  dialog.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => dialog.close()));
  dialog.addEventListener("close", () => {
    opener.setAttribute("aria-expanded", "false");
    lenis?.start();
    opener.focus();
  });
}

/**
 * Fonts change with the mood but can't be tweened. Where the browser morphs with a View Transition
 * the new type is already revealed by the morph; elsewhere the visible type re-sets with a soft blur-in.
 */
function retypeOnMoodChange() {
  const morphs = "startViewTransition" in document;
  window.addEventListener("mood_change", () => {
    if (!morphs && !reducedMotion()) {
      const vh = window.innerHeight;
      document.querySelectorAll<HTMLElement>("[data-retype], .h-display, h1, h2, h3").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        el.classList.remove("retype");
        void el.offsetWidth;
        el.classList.add("retype");
      });
    }
    // heights may change with the new type: re-measure scroll triggers
    requestAnimationFrame(() => ScrollTrigger.refresh());
  });
}

/**
 * Call once per page. Pages with hero art register their scenes BEFORE calling this,
 * so start() can show the right one.
 */
export function initSite() {
  start();
  const slider = document.querySelector<HTMLElement>("[data-float-ui] .mood-slider");
  if (slider) initMoodSlider(slider);
  retypeOnMoodChange();
  smoothScroll();
  reveals();
  floatingSlider();
  menu();
  // fonts and lazy images change heights: measure again once everything has loaded
  window.addEventListener("load", () => ScrollTrigger.refresh());
}
