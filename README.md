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

```
app/                      Next.js App Router pages (content only, mood-agnostic)
components/               Shared section components (Hero, Work, Services, ...)
moods/
  electric/ core/ calm/
    tokens.css            colour, type, radius, spacing overrides as CSS variables
    art/                  mood-specific artwork per slot (hero art, section art)
    motion.ts             mood motion profile: eases, durations, intro and exit choreography
  MoodProvider.tsx        current mood, persistence, switch() that runs the morph
  morph.ts                the GSAP timeline that takes the page from mood A to mood B
```

- **Tokens.** Each mood is a set of CSS custom properties on `<html data-mood="electric|core|calm">`. Components only ever use tokens (`var(--bg)`, `var(--ink)`, `var(--accent)`, `var(--font-display)` ...), never hard-coded mood colours. Tailwind v4 reads the same variables.
- **Art slots.** A component declares slots (e.g. `hero.art`); each mood fills them with its own artwork. Electric's photo hands, Core's vector hands and Calm's WebGL gradient are three fillings of one slot.
- **Motion profiles.** Each mood exports its own `intro()`, `exit()` and `idle()` per slot, so the same component moves differently per mood.
- **The morph.** `switch(next)` runs one GSAP timeline: outgoing art exits, colour tokens tween to the next mood's values, layout differences are handled with GSAP Flip, a reveal (the prototype uses a soft-edged circular wipe from the logo, with a slight depth push) uncovers the new mood, then the incoming art plays its intro. Text stays in the DOM throughout, so nothing reflows or flashes.
- **Persistence.** The chosen mood is saved (localStorage plus a `?mood=` link parameter for sharing). The server renders a default mood so first paint has no flash.
- **Reduced motion.** With `prefers-reduced-motion`, a switch is a short fade and every idle loop is off.

## Stack

- Next.js (App Router) + TypeScript + Tailwind v4
- GSAP (core, ScrollTrigger, Flip, SplitText) as the single animation library, with Lenis for smooth scroll
- Rive for designer-authored interactive art where code can't match the drawing; Lottie only for simple exported loops
- WebGL (raw or React Three Fiber) only where a mood truly needs it, such as Calm's mesh gradient, loaded lazily
- Sanity as the CMS
- Hosting: Cloudflare Workers via OpenNext (keep code compatible: no Node-only APIs in edge routes)

## Prototypes

`prototypes/coming-soon/` is a standalone HTML prototype of the three moods from the *03 Coming Soon Landing Page* frames, with the working mood slider. Open `index.html` through any local server (for example `npx serve prototypes/coming-soon`). It is a reference for motion, not production code.

## Before launch

- **Font licences.** The Figma uses *Suisse Intl Trial* (a trial licence, not allowed on a live site) and *Akzidenz-Grotesk Pro Condensed* (needs a web licence). The prototype uses free stand-ins.
- **Original artwork.** Export the hand photos and the feather at 2x from Figma for sharp retina screens.
- **Mobile designs.** The Figma frames are desktop only (1440x900). Each mood needs mobile frames.
- **Contrast.** Check every mood's text against its background (WCAG AA), especially Calm's text over the moving gradient.
