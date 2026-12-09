/**
 * Mood slider (Figma: homepage header, "Environment changes according to slider. Click and drag.").
 * Attach to markup like:
 *
 * <div class="mood-slider" role="slider" tabindex="0" aria-label="Mood" aria-valuemin="0" aria-valuemax="2">
 *   <div class="mood-slider__track"><span class="mood-slider__thumb"></span></div>
 *   <div class="mood-slider__labels"><button data-stop="electric">Electric</button>...</div>
 * </div>
 *
 * Drag scrubs the morph live; release snaps to the nearest mood. Click a label or the track to jump.
 * Arrow keys, Home and End work when the slider has focus.
 */
import { gsap } from "gsap";
import { MOODS, MOOD_LABELS, currentMood, go, onMoodChange, release, scrub, setOrigin, type Mood } from "./engine";

export function initMoodSlider(root: HTMLElement, wipeHost?: HTMLElement) {
  const track = root.querySelector<HTMLElement>(".mood-slider__track")!;
  const thumb = root.querySelector<HTMLElement>(".mood-slider__thumb")!;
  const labels = [...root.querySelectorAll<HTMLButtonElement>("[data-stop]")];
  const last = MOODS.length - 1;

  const geo = () => {
    const r = track.getBoundingClientRect();
    const pad = 2;
    return { x0: r.left + pad + thumb.offsetWidth / 2, w: r.width - pad * 2 - thumb.offsetWidth };
  };
  const place = (p: number, animate = false) => {
    const x = (p / last) * geo().w;
    animate ? gsap.to(thumb, { x, duration: 0.5, ease: "power3.out", overwrite: true }) : gsap.set(thumb, { x, overwrite: true });
  };
  /** the wipe grows out of the thumb, measured in the wipe host's coordinates */
  const originFromThumb = () => {
    const t = thumb.getBoundingClientRect();
    const h = (wipeHost ?? document.body).getBoundingClientRect();
    setOrigin(t.left + t.width / 2 - h.left, t.top + t.height / 2 - h.top);
  };
  const sync = (m: Mood) => {
    const i = MOODS.indexOf(m);
    root.setAttribute("aria-valuenow", String(i));
    root.setAttribute("aria-valuetext", m === "core" ? "Core" : MOOD_LABELS[m]);
    labels.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.stop === m)));
    place(i, true);
  };
  const jump = (m: Mood) => {
    place(MOODS.indexOf(m), true);
    // let the thumb arrive before measuring the wipe origin
    gsap.delayedCall(0.05, () => {
      originFromThumb();
      go(m);
    });
  };

  let drag: { g: ReturnType<typeof geo>; p: number; moved: boolean } | null = null;
  const toP = (clientX: number, g = geo()) => Math.max(0, Math.min(last, ((clientX - g.x0) / g.w) * last));

  const onDown = (e: PointerEvent) => {
    e.preventDefault();
    thumb.setPointerCapture(e.pointerId);
    drag = { g: geo(), p: MOODS.indexOf(currentMood()), moved: false };
  };
  const onMove = (e: PointerEvent) => {
    if (!drag) return;
    drag.moved = true;
    drag.p = toP(e.clientX, drag.g);
    place(drag.p);
    originFromThumb();
    scrub(drag.p);
  };
  const onUp = () => {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (!d.moved) return;
    place(Math.round(d.p), true);
    release(d.p);
  };
  const onTrack = (e: MouseEvent) => {
    if (e.target === thumb) return;
    jump(MOODS[Math.round(toP(e.clientX))]);
  };
  const onKey = (e: KeyboardEvent) => {
    const i = MOODS.indexOf(currentMood());
    const next =
      e.key === "ArrowRight" || e.key === "ArrowUp" ? Math.min(last, i + 1)
      : e.key === "ArrowLeft" || e.key === "ArrowDown" ? Math.max(0, i - 1)
      : e.key === "Home" ? 0
      : e.key === "End" ? last
      : -1;
    if (next < 0) return;
    e.preventDefault();
    jump(MOODS[next]);
  };
  const onResize = () => place(MOODS.indexOf(currentMood()));

  thumb.addEventListener("pointerdown", onDown);
  thumb.addEventListener("pointermove", onMove);
  thumb.addEventListener("pointerup", onUp);
  thumb.addEventListener("pointercancel", onUp);
  track.addEventListener("click", onTrack);
  root.addEventListener("keydown", onKey);
  labels.forEach((b) => b.addEventListener("click", () => jump(b.dataset.stop as Mood)));
  window.addEventListener("resize", onResize);
  const off = onMoodChange(sync);
  sync(currentMood());
  place(MOODS.indexOf(currentMood()));

  return () => {
    off();
    window.removeEventListener("resize", onResize);
    thumb.removeEventListener("pointerdown", onDown);
    thumb.removeEventListener("pointermove", onMove);
    thumb.removeEventListener("pointerup", onUp);
    thumb.removeEventListener("pointercancel", onUp);
    track.removeEventListener("click", onTrack);
    root.removeEventListener("keydown", onKey);
  };
}
