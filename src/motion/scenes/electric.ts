/**
 * Electric hero: neon photo hands sweep in from either edge on load (Figma annotation),
 * stop a breath apart and drift; a glow lives in the gap; the headline rises line by line.
 * Fast and charged: expo easing.
 */
import { gsap } from "gsap";
import type { Scene } from "../engine";
import { splitMask } from "../split";

export function electricScene(el: HTMLElement): Scene {
  const q = <T extends Element = HTMLElement>(s: string) => [...el.querySelectorAll<T & HTMLElement>(s)];
  const [blue] = q(".e-hand--blue");
  const [lime] = q(".e-hand--lime");
  const [glow] = q(".e-glow");
  const head = splitMask(q("[data-hero-title]")[0], "words");
  const fade = q("[data-hero-fade]");
  const nav = q("[data-hero-nav] > *");
  const bob = (h: HTMLElement) => h.querySelector<HTMLElement>(".bob")!;
  const par = (h: HTMLElement) => h.querySelector<HTMLElement>(".par")!;
  const qb = { x: gsap.quickTo(par(blue), "x", { duration: 1, ease: "power3" }), y: gsap.quickTo(par(blue), "y", { duration: 1, ease: "power3" }) };
  const ql = { x: gsap.quickTo(par(lime), "x", { duration: 1.2, ease: "power3" }), y: gsap.quickTo(par(lime), "y", { duration: 1.2, ease: "power3" }) };
  let idle: gsap.core.Animation[] = [];

  const scene: Scene = {
    el,
    reset() {
      gsap.set(blue, { xPercent: -110 });
      gsap.set(lime, { xPercent: 110 });
      gsap.set(head, { yPercent: 105 });
      gsap.set([...fade, ...nav], { opacity: 0, y: 14 });
      gsap.set(glow, { opacity: 0, scale: 0.4 });
      gsap.set([bob(blue), bob(lime), par(blue), par(lime)], { x: 0, y: 0 });
    },
    intro() {
      return gsap
        .timeline()
        .to(blue, { xPercent: 0, duration: 2, ease: "expo.out" }, 0.1)
        .to(lime, { xPercent: 0, duration: 2, ease: "expo.out" }, 0.25)
        .to(head, { yPercent: 0, duration: 1, ease: "power4.out", stagger: 0.09 }, 0.45)
        .to(nav, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.05 }, 0.3)
        .to(fade, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.08 }, 1.0)
        .to(glow, { opacity: 0.8, scale: 1, duration: 1.2, ease: "power2.out" }, 1.4);
    },
    exit() {
      scene.stop();
      return gsap
        .timeline()
        .to(blue, { xPercent: -110, duration: 0.8, ease: "power3.in" }, 0)
        .to(lime, { xPercent: 110, duration: 0.8, ease: "power3.in" }, 0)
        .to(head, { yPercent: -105, duration: 0.45, ease: "power2.in", stagger: 0.04 }, 0)
        .to([...fade, glow], { opacity: 0, duration: 0.3 }, 0);
    },
    start() {
      idle = [
        gsap.to(bob(blue), { x: 9, y: -9, duration: 3.1, ease: "sine.inOut", yoyo: true, repeat: -1 }),
        gsap.to(bob(lime), { x: -9, y: 7, duration: 3.1, ease: "sine.inOut", yoyo: true, repeat: -1 }),
        gsap.to(glow, { scale: 1.3, duration: 3.1, ease: "sine.inOut", yoyo: true, repeat: -1 }),
      ];
    },
    stop() {
      idle.forEach((t) => t.kill());
      idle = [];
    },
    pointer(x, y) {
      qb.x(x * 14);
      qb.y(y * 8);
      ql.x(x * 10);
      ql.y(y * -6);
    },
  };
  return scene;
}
