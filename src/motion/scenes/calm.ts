/**
 * Calm hero: the Figma mesh gradient (rebuilt in WebGL) drifts over the feather photo;
 * type resolves out of a blur. Slow and soft: long ease-outs.
 */
import { gsap } from "gsap";
import type { Scene } from "../engine";
import { splitMask } from "../split";
import { CalmMesh } from "../calm-mesh";

export function calmScene(el: HTMLElement, photoUrl: string): Scene {
  const q = (s: string) => [...el.querySelectorAll<HTMLElement>(s)];
  const canvas = el.querySelector<HTMLCanvasElement>("canvas.k-mesh")!;
  const mesh = new CalmMesh(canvas, photoUrl);
  const head = splitMask(q("[data-hero-title]")[0], "words");
  const fade = q("[data-hero-fade]");
  const nav = q("[data-hero-nav] > *");

  const scene: Scene = {
    el,
    reset() {
      gsap.set(canvas, { opacity: 0 });
      gsap.set(head, { yPercent: 60, opacity: 0, filter: "blur(14px)" });
      gsap.set([...fade, ...nav], { opacity: 0, filter: "blur(8px)" });
    },
    intro() {
      return gsap
        .timeline()
        .to(canvas, { opacity: 1, duration: 1.3, ease: "power2.out" }, 0)
        .to(nav, { opacity: 1, filter: "blur(0px)", duration: 1.4, ease: "power2.out", stagger: 0.08 }, 0.3)
        .to(head, { yPercent: 0, opacity: 1, filter: "blur(0px)", duration: 2, ease: "power3.out", stagger: 0.14 }, 0.5)
        .to(fade, { opacity: 1, filter: "blur(0px)", duration: 1.6, ease: "power2.out", stagger: 0.12 }, 1.4);
    },
    exit() {
      return gsap
        .timeline()
        .to(head, { opacity: 0, filter: "blur(14px)", duration: 0.7, ease: "power2.in", stagger: 0.04 }, 0)
        .to(fade, { opacity: 0, duration: 0.5 }, 0);
    },
    start() {
      mesh.play();
    },
    stop() {
      mesh.pause();
    },
    pointer(x, y) {
      mesh.pointer(x, y);
    },
  };
  return scene;
}
