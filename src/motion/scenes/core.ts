/**
 * Core hero: flat black hands spring in toward the "mood creation" target; the crosshair draws,
 * the colour orb turns slowly, the arrows drop into it, and a hand-drawn line boil keeps the
 * hands alive. Playful and physical: elastic, back and bounce easing.
 */
import { gsap } from "gsap";
import type { Scene } from "../engine";
import { splitMask } from "../split";

export function coreScene(el: HTMLElement): Scene {
  const q = (s: string) => [...el.querySelectorAll<HTMLElement>(s)];
  const [left] = q(".c-hand--left");
  const [right] = q(".c-hand--right");
  const turb = el.querySelector("feTurbulence");
  const orb = q(".c-orb");
  const lines = q(".c-cross line");
  const brackets = q(".c-bracket");
  const arrows = q(".c-arrow");
  const head = splitMask(q("[data-hero-title]")[0], "words");
  const fade = q("[data-hero-fade]");
  const nav = q("[data-hero-nav] > *");
  let idle: gsap.core.Animation[] = [];
  let seedTimer = 0;

  const scene: Scene = {
    el,
    reset() {
      gsap.set(left, { xPercent: -120 });
      gsap.set(right, { xPercent: 120 });
      gsap.set(orb, { scale: 0, rotation: -90, transformOrigin: "50% 50%" });
      gsap.set(lines, { scale: 0, transformOrigin: "50% 50%" });
      gsap.set(brackets, { opacity: 0, scale: 1.6, transformOrigin: "50% 50%" });
      gsap.set(arrows, { opacity: 0, y: -40 });
      gsap.set(head, { yPercent: 105 });
      gsap.set([...fade, ...nav], { opacity: 0, y: 14 });
    },
    intro() {
      return gsap
        .timeline()
        .to(head, { yPercent: 0, duration: 0.8, ease: "back.out(1.7)", stagger: 0.07 }, 0.1)
        .to(nav, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out", stagger: 0.05 }, 0.2)
        .to(left, { xPercent: 0, duration: 1.5, ease: "elastic.out(1,0.6)" }, 0.3)
        .to(right, { xPercent: 0, duration: 1.5, ease: "elastic.out(1,0.6)" }, 0.42)
        .to(lines, { scale: 1, duration: 0.7, ease: "power3.out" }, 0.75)
        .to(orb, { scale: 1, rotation: 0, duration: 1.1, ease: "back.out(1.6)" }, 0.85)
        .to(brackets, { opacity: 1, scale: 1, duration: 0.5, ease: "power3.out", stagger: 0.05 }, 1.05)
        .to(arrows, { opacity: 1, y: 0, duration: 0.7, ease: "bounce.out", stagger: 0.12 }, 1.2)
        .to(fade, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.08 }, 1.1);
    },
    exit() {
      scene.stop();
      return gsap
        .timeline()
        .to(left, { xPercent: -120, duration: 0.7, ease: "back.in(1.4)" }, 0)
        .to(right, { xPercent: 120, duration: 0.7, ease: "back.in(1.4)" }, 0)
        .to([...orb, ...lines, ...brackets], { scale: 0, duration: 0.45, ease: "power2.in" }, 0)
        .to(arrows, { opacity: 0, duration: 0.2 }, 0)
        .to(head, { yPercent: -105, duration: 0.4, ease: "power2.in", stagger: 0.03 }, 0)
        .to(fade, { opacity: 0, duration: 0.3 }, 0);
    },
    start() {
      let s = 1;
      seedTimer = window.setInterval(() => turb?.setAttribute("seed", String((s = (s % 6) + 1))), 120);
      idle = [
        gsap.to(orb, { rotation: 360, duration: 14, ease: "none", repeat: -1 }),
        gsap.to(arrows, { y: 8, duration: 0.9, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: 0.2 }),
        gsap.to(left.querySelector(".sway"), { rotation: 1.4, transformOrigin: "0% 60%", duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1 }),
        gsap.to(right.querySelector(".sway"), { rotation: -1.2, transformOrigin: "100% 40%", duration: 2.9, ease: "sine.inOut", yoyo: true, repeat: -1 }),
      ];
    },
    stop() {
      clearInterval(seedTimer);
      idle.forEach((t) => t.kill());
      idle = [];
    },
  };
  return scene;
}
