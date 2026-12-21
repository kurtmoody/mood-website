# mood-website

The new mood.mt, built custom.

## The idea

The site has **three moods**: **Electric**, **Core** and **Calm**. Each mood is a complete design style in Figma (*Mood Website Q3*). The visitor can switch mood at any time, and the whole site **morphs** from one style to the other, on the same page, without a reload. The line on the teaser says it: *the mood is shifting.*

| Mood | Look | Motion personality |
|---|---|---|
| Electric | Blue `#3155FF`, lime `#CEFF00`, neon photo hands, condensed caps | Fast and charged: expo easing, neon flicker, glow |
| Core | Cream `#F2F0EB`, coral `#FF5353`, flat black hands, grotesk | Playful and physical: bounce, squash, elastic, line boil |
| Calm | Mesh gradient over a feather photo, light grotesk with a serif italic | Slow and soft: long ease-outs, blur-to-sharp, drifting colour |

The logo is the one element shared by all three moods. It stays put during a switch and acts as the anchor for the morph.

### The mood slider

The switch is a **slider in the header** (Figma: homepage header, top right): a 236×25 pill with a lime → coral → sand gradient and a translucent knob, labelled **Electric · mood · Calm** (Core is the middle stop, labelled "mood"). Figma annotation: *"Environment (page design) changes according to slider. Click and drag."*

Behaviour (built in the prototype):
- **Drag** the knob and the next mood is revealed live under your finger (the morph timeline is scrubbed by the knob position).
- **Release** and it snaps to the nearest mood: it finishes the morph, or reverses it if you let go early.
- **Click** a label or the track to jump; **arrow keys / Home / End** work when the slider is focused (it is an ARIA slider).

### Figma annotations (Dev Mode notes on the homepage, Electric frame)

There are no comments in the file; the notes are Dev Mode annotations. All of them sit on the Electric homepage, so they are assumed to apply to all three moods.

| Where | Annotation | Build note |
|---|---|---|
| Header slider | Environment changes according to slider. Click and drag. | See above |
| Hero hands | Hands enter the screen from either end of the page, once the page loads. | Done in the prototype (Electric) |
| Services strip | Automatic scrolling text banner | Infinite marquee, pauses on hover and under reduced motion |
| Intro image ("We don't over complicate things") | Leads to project. Mini zoom on hover. | Card link with a small image scale on hover |
| Arrow under intro | Leads to project | Link |
| Service cards | On click, a pop-up opens with more detail on the service. Closes on click (×). | Accessible dialog: focus trap, Esc closes, URL hash per service |
| Case study banner (Dean Gera) | Leads to project on click | Link |
| Client logos | Mini zooms on hover | Hover scale on each logo |
| Method "01 Listen" | Shows more detail (text) on hover | Needs a tap/focus equivalent on touch screens |
| Work cards (signage) | Leads to project | Link |

### What the homepage frames show

The three homepage frames are **not on one layout**: Electric is 8,973 px tall, Core 8,045 px, Calm 9,229 px, and the same sections sit at different heights and in different arrangements (for example the intro block starts at y 1,070 / 1,226 / 926). The morph therefore has to work **section by section** (each section morphs between its three versions and the page height animates), not as one whole-page cross-fade. Where a section's three versions differ too much, it fades rather than morphs.

## What has to be true for this to work

1. **One structure, three skins.** Every page has the same content, the same sections and, as far as possible, the same layout grid in all three moods. A mood changes colour, type, artwork and motion, not content. If the Figma moods use different layouts per section, the switch can only cross-fade there, not morph.
2. **Every component is designed in all three moods.** Each section in Figma needs three versions (or one version plus clear rules for the other two). Anything designed in only one mood is a gap.
3. **The content is written once.** The CMS holds one set of content. Moods never fork copy, so SEO, translations and editing stay simple.

## Architecture

Astro (static) + GSAP, hosted on Cloudflare. Content and redirects come from the earlier build; the design and code are new.

```
src/
  pages/index.astro        homepage (content only, mood-agnostic)
  layouts/Base.astro       <head>: saved mood applied before first paint, fonts
  components/
    Hero.astro             hero in three mood layers (Figma "01 Homepage")
    MoodSlider.astro       the header slider (Electric · mood · Calm)
    Logo.astro
  data/                    copy (home.ts) and Figma vector art (art.ts); copy moves to the CMS later
  styles/
    moods.css              mood tokens on <html data-mood>, registered with @property so colours glide
    global.css, hero.css
  motion/                  framework-free TypeScript, GSAP only
    engine.ts              registers each mood's scene; go(), scrub(), release(); saves the mood; fires "mood_change"
    slider.ts              drag / click / keyboard behaviour for the slider
    split.ts               masked word/char splitting that keeps real text for SEO and screen readers
    calm-mesh.ts           Calm's Figma mesh gradient in WebGL (CSS gradient fallback)
    scenes/electric.ts, core.ts, calm.ts   each mood's intro, exit and idle choreography
public/moods/              hand photos, feather photo, arm extension strips
```

- **Tokens.** Each mood is a set of CSS custom properties on `<html data-mood="electric|core|calm">` (`--bg`, `--ink`, `--accent`, `--soft`, slider colours). Components use tokens, never hard-coded mood colours, so shared elements change smoothly.
- **Mood layers.** Where a section's three Figma versions differ in layout (the hero does), each mood gets its own layer and the engine morphs between layers. Where they only differ in colour and type, one layer and the tokens are enough.
- **Scenes.** Each mood's layer registers a scene with `reset()`, `intro()`, `exit()`, `start()`/`stop()` (idle loops). The engine never needs to know what's inside.
- **The morph.** Outgoing scene exits, a soft-edged circle grows from the slider thumb (the reveal Kurt chose earlier), the old layer pushes gently forward, the new mood's intro plays. Dragging scrubs exactly this timeline.
- **Persistence and no flash.** An inline head script reads `?mood=` or localStorage (`mood`) and sets `data-mood` before paint. Default mood: Core.
- **Reduced motion.** A switch becomes a short fade; idle loops, parallax and the gradient drift stop.
- **Real text.** Headlines are split into masked words for the animation, but the element keeps the full text (aria-label) and the page has one real `<h1>`.

## Run it

```
npm install
npm run dev        # http://localhost:4321, add ?mood=electric|core|calm
npm run build      # static site in dist/
```

## Stack

- Astro 7 (static output) + TypeScript
- GSAP as the single animation library (Lenis for smooth scroll when the long page arrives)
- WebGL only where a mood needs it (Calm's gradient)
- Fonts: Suisse Intl is licensed and self-hosted (src/styles/fonts.css, files in src/assets/fonts, keep this repo private). Roboto Condensed and Baskervville stand in for Akzidenz-Grotesk Pro Condensed and Baskerville through Astro's font API until those licences are supplied
- Hosting: Cloudflare

## Prototypes

`prototypes/coming-soon/` is a standalone HTML prototype of the three moods from the *03 Coming Soon Landing Page* frames, with the working mood slider. Open `index.html` through any local server (for example `npx serve prototypes/coming-soon`). It is a reference for motion, not production code.

## Before launch

- **Font licences.** The Figma uses *Suisse Intl Trial* (a trial licence, not allowed on a live site) and *Akzidenz-Grotesk Pro Condensed* (needs a web licence). The site uses free stand-ins for now (kept by decision, 2026-12-09).
- **Original artwork.** Export the hand photos and the feather at 2x from Figma for sharp retina screens.
- **Mobile designs.** The Figma frames are desktop only (1440x900). Each mood needs mobile frames.
- **Contrast.** Check every mood's text against its background (WCAG AA), especially Calm's text over the moving gradient.
