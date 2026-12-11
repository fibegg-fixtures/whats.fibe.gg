---
name: whats.fibe.gg
description: Fibe's public site and guide, stated the way a platform maker states a product. White and grey bands, one indigo light.
colors:
  ground: "#ffffff"
  ground-alt: "#f5f5f7"
  ground-deep: "#ebebef"
  ground-dark: "#000000"
  ink: "#1d1d1f"
  ink-2: "#6e6e73"
  ink-3: "#86868b"
  hairline: "#d2d2d7"
  hairline-soft: "#e8e8ed"
  on-dark: "#f5f5f7"
  on-dark-2: "#a1a1a6"
  hairline-dark: "#424245"
  accent: "#4f46e5"
  accent-hover: "#4338ca"
  accent-on-dark: "#8f94fb"
  live: "#1f8a4c"
  live-tint: "#e6f4ec"
  busy: "#9a6700"
  busy-tint: "#fdf3d7"
  error: "#c4262e"
typography:
  display:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter Variable', 'Segoe UI', sans-serif"
    fontSize: "clamp(3rem, 7.4vw, 5.75rem)"
    fontWeight: 600
    lineHeight: 1.03
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter Variable', 'Segoe UI', sans-serif"
    fontSize: "clamp(2.25rem, 4.6vw, 3.75rem)"
    fontWeight: 600
    lineHeight: 1.06
    letterSpacing: "-0.025em"
  title:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter Variable', 'Segoe UI', sans-serif"
    fontSize: "clamp(1.75rem, 2.8vw, 2.5rem)"
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: "-0.022em"
  lede:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Inter Variable', 'Segoe UI', sans-serif"
    fontSize: "clamp(1.1875rem, 1.6vw, 1.5rem)"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "-0.015em"
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Inter Variable', 'Segoe UI', sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "-0.012em"
  label:
    fontFamily: "ui-monospace, 'SF Mono', Menlo, 'JetBrains Mono Variable', monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    letterSpacing: "0"
rounded:
  code: "6px"
  field: "12px"
  card: "14px"
  media: "18px"
  tile: "22px"
  feature: "28px"
  pill: "980px"
spacing:
  gutter: "clamp(1rem, 4vw, 2.75rem)"
  band: "clamp(4.5rem, 10vw, 8.5rem)"
  wide: "1180px"
  narrow: "980px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.ground}"
    rounded: "{rounded.pill}"
    padding: "0.7rem 1.4rem"
  button-primary-hover:
    backgroundColor: "{colors.accent-hover}"
  button-secondary:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.accent}"
    rounded: "{rounded.pill}"
    padding: "0.7rem 1.4rem"
  button-primary-on-dark:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ground-dark}"
    rounded: "{rounded.pill}"
  band-alt:
    backgroundColor: "{colors.ground-alt}"
    textColor: "{colors.ink}"
    padding: "{spacing.band} {spacing.gutter}"
  band-dark:
    backgroundColor: "{colors.ground-dark}"
    textColor: "{colors.on-dark}"
    padding: "{spacing.band} {spacing.gutter}"
  media-frame:
    backgroundColor: "{colors.ground}"
    rounded: "{rounded.media}"
  file-panel:
    backgroundColor: "{colors.ground-alt}"
    textColor: "{colors.ink}"
    rounded: "{rounded.media}"
  state-live:
    backgroundColor: "{colors.live-tint}"
    textColor: "{colors.live}"
    rounded: "{rounded.pill}"
    padding: "0.22rem 0.65rem"
  state-busy:
    backgroundColor: "{colors.busy-tint}"
    textColor: "{colors.busy}"
    rounded: "{rounded.pill}"
    padding: "0.22rem 0.65rem"
  field-pill:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    height: "3.75rem"
---

# Design System: whats.fibe.gg

## Overview

**Creative direction: "The Platform Statement"**

One declarative sentence per screen, set huge, with the product's own artifact beside it as proof. The world was pinned by the owner as Apple-like: simple yet elegant. Full-bleed white and soft-grey bands alternate; each page has at most one black band, for its Agent or device moment, and the home page has one rounded black product tile for the apps. Text sections have no boxes or rules around them; structure is the only ornament, and every artifact part links to its guide line.

The guide pages take the same world in their frame (sidebar, markdown, code, admonitions) and never restyle documentation meaning.

**Key Characteristics:**
- Typographic statement first; imagery is real product screenshots in 18px frames.
- A single light: Fibe indigo, only for actions, links and live state.
- Pills for actions, chevron text links for "read more".
- Light only (`color-scheme: light`); dark exists only as one band per page and the home page's app tile.
- Direct, engaging second-person voice ("you", "your") shared across the website and handbooks; Playground, Host, Spec and the other product terms are fixed.

## Colors

Cool neutral greys, near-black ink, one indigo, and two state colors that only appear as status.

### Primary
- **Fibe Indigo** (#4f46e5): primary pills, text links, chevrons, focus ring, selected menu item, labels in the Compose file. Hover #4338ca. On black it becomes **Lifted Indigo** (#8f94fb).

### Neutral
- **White Ground** (#ffffff) and **Soft Grey Band** (#f5f5f7): alternating bands; grey also fills code, cards, admonitions, footer. **Pressed Grey** (#ebebef) is the hover step.
- **Near-Black Ink** (#1d1d1f) body and headings; **Secondary Grey** (#6e6e73) ledes, captions, the second display line; **Quiet Grey** (#86868b) placeholders and the "quiet" display line.
- **Hairlines** (#d2d2d7 firm, #e8e8ed soft) divide list rows and table rows only. **Band Black** (#000000) with on-dark #f5f5f7 / #a1a1a6 and hairline #424245.

### Tertiary (state only)
- **Running Green** (#1f8a4c on #e6f4ec) for running/success; **In-Progress Amber** (#9a6700 on #fdf3d7) for in-progress, warnings and the edition marker. Error red (#c4262e) appears only in guide alerts.

### Named Rules
**The One Light Rule.** Indigo is the only chromatic accent outside state colors. If a thing is not an action, a link or live state, it is ink or grey.
**The State Prints Itself Rule.** Status is a tinted pill with its own dot, stepping pending, in progress, running; never a bare color.

## Typography

**Display and body:** the SF Pro system stack (`-apple-system`, `BlinkMacSystemFont`, SF Pro Display/Text) with Inter Variable as the non-Apple fallback. **Mono:** `ui-monospace`/SF Mono with JetBrains Mono Variable.

**Character:** large, tight, confident headings at weight 600; calm 17px reading text. The scale is fluid with `clamp()`.

### Hierarchy
- **Display** (600, 3rem to 5.75rem, 1.03, -0.03em): the hero statement, two lines, second line in Quiet Grey (`fx-quiet`).
- **Headline** (600, 2.25rem to 3.75rem, 1.06, -0.025em): one per band.
- **Title** (600, 1.75rem to 2.5rem, 1.12): step names and sub-statements.
- **Lede** (400, 1.19rem to 1.5rem, 1.4, Secondary Grey, max 44rem): one sentence under a statement.
- **Body** (400, 17px base, 1.6): guide prose at 48rem max measure; item blurbs 0.9375rem.
- **Label** (mono 0.75rem): file names and code only.

### Named Rules
**The Two-Line Rule.** A display statement breaks into two block lines; the second is secondary.
**The Balanced Rule.** Headings use `text-wrap: balance`, paragraphs `pretty`.

## Layout

Bands are full-bleed (`fx-band`, padding clamp 4.5rem to 8.5rem vertical, fluid gutter) holding a centered wrap of 1180px (`fx-wrap`) or 980px (`narrow`). Hero and demo content center; split bands pair statement and product at 0.9fr/1.1fr and can reverse; the concept index sits beside a sticky headline at 0.85fr/1.6fr (stacked at 996px). Editions are two columns of rows at 58rem. The Compose demo is a three-column stage (file, launch line, Playground) that stacks at 900px. Spacing is fluid `clamp()` rather than a fixed scale. Navbar is 3.25rem tall.

### Named Rules
**The Band Rhythm Rule.** Alternate white and grey bands; at most one black band per page, for its Agent or device moment (home: Agents); the home page's app tile is the one dark object on a light band.

## Elevation & Depth

Flat by default; depth is tonal (white on grey, grey on white). Only media and the live Playground lift.
- **Media** (`0 1px 2px rgb(0 0 0 / 0.06), 0 14px 36px -14px rgb(0 0 0 / 0.24)`): screenshots and guide figures.
- **Lift** (`0 2px 4px rgb(0 0 0 / 0.06), 0 24px 48px -18px rgb(0 0 0 / 0.28)`): the Playground panel, search sheet.
- **Navbar:** translucent white with 20px blur, drawn on a pseudo-element so the mobile drawer is unaffected.

### Named Rules
**The No Box Rule.** Sections are never wrapped in bordered or shadowed cards; hairlines separate rows, not containers.

## Shapes

Soft and consistent: pills (980px) for actions, status and fields; 18px media frames; 14px for code, cards, admonitions and pagination; 12px field; 22px tile; 28px for the ecosystem tile. Icons are drawn SVG (chevron 1.6 stroke, round caps).

## Components

### Buttons and links
Pill, 400 weight, 1rem. **Primary** indigo fill, white text; on black it inverts to white with black text. **Secondary** indigo outline that fills on hover. **Chevron link** (`MoreLink`, `fx-more`): indigo text plus a small drawn chevron that slides 2px on hover. Color changes take 0.2s on `--fx-ease` (cubic-bezier(0.22, 1, 0.36, 1)). Focus is a 2px indigo outline at 3px offset.

### Compose demo (signature)
A grey file panel (18px) shows three `fibe.gg` labels in indigo 600; a launch line with an indigo pill draws between it and a white Playground panel that lifts. Status steps pending, in progress (blinking dot), running; the URL appears last. Every part is a link to its guide page. A replay control resets it. Animation is choreographed in one sequence; reduced motion collapses it.

### Feature list
A typographic index: one hairline row per concept with a 600 title, its one-line grey definition and an indigo chevron; an Enterprise marker is quiet grey text under the title. No icons, no tiles.

### Editions
Two columns, each a headline, pitch, stack line and rows between hairlines (the Enterprise lead row, "Everything in Community", bold), a button at the foot.

### Inputs and the install command
Pill field, hairline border, white, inner button; focus is indigo border plus a 4px indigo 16% ring. The install command is a pill with a copy button.

### Navigation and footer
Thin translucent bar with a 0.82rem link size, an indigo period after the brand, and an indigo pill CTA on wide screens that becomes a plain link in the drawer. Footer is the grey ground, 0.75rem text, three link columns above a hairline, support note and legal links.

## Do's and Don'ts

### Do:
- **Do** state one idea per band as a huge sentence and show the real artifact beside it.
- **Do** build every new surface from `--fx-*` tokens and the `fx-band`, `fx-display/headline/title/lede` classes.
- **Do** reuse `--fx-ease` for motion and honor `prefers-reduced-motion`.
- **Do** keep every capability reachable and link artifact parts to their guide page.
- **Do** show real screenshots; never invent logos, numbers or prices.

### Don't:
- **Don't** add a second accent color, gradients, or dark mode.
- **Don't** wrap sections in bordered or shadowed cards, or return to edition cards with bullet lists over a grid of icon cards.
- **Don't** use hard offset shadows or rectangular buttons.
- **Don't** use heavy technical jargon on marketing pages or invent customer logos, testimonials, or prices.

### Product hero artwork

The homepage uses a 960 or 1600 pixel WebP of the Playgrounds list. CSS tilts the screenshot and clips it at the right viewport edge. Agents, Ecosystem and Use cases pair public demo captures from the web and iPhone apps. Their source compositions in `scripts/hero-art.html` reference the original captures. These pages and Security serve a 600 or 1080 pixel WebP.

The Security hero is an illustrative still life created with ImageGen. Its subject is an unbranded fanless Linux mini PC and an unplugged indigo Ethernet cable on a cool grey tabletop.

<details>
<summary>Security image generation prompt</summary>

Editorial product still life for Fibe's Security web page. Landscape 5:4 close-up of a small unbranded brushed aluminium fanless Linux mini PC with finely machined heat sink fins and a clearly empty Ethernet jack facing the viewer. An indigo Ethernet cable sweeps in a single loose curve in the foreground, its clear RJ45 plug visibly unplugged and resting a few centimetres from the jack. Matte very pale cool-grey studio tabletop and seamless background, quiet directional daylight and soft contact shadows. Precise tactile industrial photography, three-quarter angle. Only the computer and one cable. Balanced centered framing. No typography, logos, locks, shields or glowing effects.

</details>
