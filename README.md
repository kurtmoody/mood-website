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
- **The morph.** `switch(next)` runs one GSAP timeline: outgoing art exits, colour tokens tween to the next mood's values, layout differences are handled with GSAP Flip, a reveal (the prototype uses a circular wipe from the logo) uncovers the new mood, then the incoming art plays its intro. Text stays in the DOM throughout, so nothing reflows or flashes.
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

`prototypes/coming-soon/` is a standalone HTML prototype of the three moods from the *03 Coming Soon Landing Page* frames, with the mood switch. Open `index.html` through any local server (for example `npx serve prototypes/coming-soon`). It is a reference for motion, not production code.

## Before launch

- **Font licences.** The Figma uses *Suisse Intl Trial* (a trial licence, not allowed on a live site) and *Akzidenz-Grotesk Pro Condensed* (needs a web licence). The prototype uses free stand-ins.
- **Original artwork.** Export the hand photos and the feather at 2x from Figma for sharp retina screens.
- **Mobile designs.** The Figma frames are desktop only (1440x900). Each mood needs mobile frames.
- **Contrast.** Check every mood's text against its background (WCAG AA), especially Calm's text over the moving gradient.
