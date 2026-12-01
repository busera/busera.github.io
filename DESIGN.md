---
version: alpha
name: Buser Product Websites
description: White and slate-blue editorial websites with readable Model Risk typography.
published: false
colors:
  primary: "#21658c"
  primary-hover: "#174d6c"
  canvas: "#ffffff"
  ink: "#202a32"
  body: "#42515e"
  muted: "#566775"
  pale: "#edf4f8"
  soft: "#f4f7f9"
  line: "#d3dce3"
  action-fill: "#21658c"
  action-hover: "#174d6c"
  on-accent: "#ffffff"
  dark-primary: "#87c8ed"
  dark-primary-hover: "#b5def5"
  dark-canvas: "#111a23"
  dark-ink: "#eef4f8"
  dark-body: "#c5d1dc"
  dark-muted: "#a3b4c4"
  dark-pale: "#1d3545"
  dark-soft: "#182633"
  dark-line: "#405367"
  dark-action-fill: "#24668a"
  dark-action-hover: "#2f769e"
typography:
  body: {fontFamily: "'Avenir Next', Avenir, 'Segoe UI', sans-serif", fontSize: 18px, fontWeight: 400, lineHeight: 1.65}
  reading: {fontFamily: "'Avenir Next', Avenir, 'Segoe UI', sans-serif", fontSize: 19px, fontWeight: 400, lineHeight: 1.7}
  reading-phone: {fontFamily: "'Avenir Next', Avenir, 'Segoe UI', sans-serif", fontSize: 18px, fontWeight: 400, lineHeight: 1.7}
  hero-cap: {fontFamily: "'Avenir Next', Avenir, 'Segoe UI', sans-serif", fontSize: 62px, fontWeight: 500, lineHeight: 1.13, letterSpacing: "-0.055em"}
  section-cap: {fontFamily: "Georgia, 'Times New Roman', serif", fontSize: 41px, fontWeight: 400, lineHeight: 1.15, letterSpacing: "-0.04em"}
  section-phone: {fontFamily: "Georgia, 'Times New Roman', serif", fontSize: 31px, fontWeight: 400, lineHeight: 1.15, letterSpacing: "-0.04em"}
  comparison-heading: {fontFamily: "Georgia, 'Times New Roman', serif", fontSize: 34px, fontWeight: 400, lineHeight: 1.2, letterSpacing: "-0.03em"}
  figure-heading: {fontFamily: "Georgia, 'Times New Roman', serif", fontSize: 32px, fontWeight: 400, lineHeight: 1.22}
  card-heading: {fontFamily: "'Avenir Next', Avenir, 'Segoe UI', sans-serif", fontSize: 21px, fontWeight: 600, lineHeight: 1.35}
  navigation: {fontFamily: "'Avenir Next', Avenir, 'Segoe UI', sans-serif", fontSize: 15px, fontWeight: 400}
  navigation-phone: {fontFamily: "'Avenir Next', Avenir, 'Segoe UI', sans-serif", fontSize: 14px, fontWeight: 400}
  action: {fontFamily: "'Avenir Next', Avenir, 'Segoe UI', sans-serif", fontSize: 15px, fontWeight: 600}
  metadata: {fontFamily: "'SFMono-Regular', Consolas, monospace", fontSize: 12px, fontWeight: 400, lineHeight: 1.6, letterSpacing: "0.06em"}
rounded:
  control: 4px
  card: 9px
  panel: 10px
spacing:
  xs: 8px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 32px
components:
  action-primary: {backgroundColor: "{colors.action-fill}", textColor: "{colors.on-accent}", typography: "{typography.action}", rounded: "{rounded.control}", padding: 13px}
  action-primary-hover: {backgroundColor: "{colors.action-hover}", textColor: "{colors.on-accent}"}
  action-primary-dark: {backgroundColor: "{colors.dark-action-fill}", textColor: "{colors.on-accent}"}
  action-primary-dark-hover: {backgroundColor: "{colors.dark-action-hover}", textColor: "{colors.on-accent}"}
  reading-card: {backgroundColor: "{colors.canvas}", textColor: "{colors.body}", typography: "{typography.reading}", rounded: "{rounded.card}", padding: "{spacing.lg}"}
  reading-card-dark: {backgroundColor: "{colors.dark-canvas}", textColor: "{colors.dark-body}"}
---

# Product website design card

## Overview

Use this shared reference for **new product websites and deliberately restyled product pages**. The design combines AEOS v2's white/slate-blue visual language with **Model Risk's effective, rendered typography**. Use semantic roles, not a blanket font-size increment.

This file is canonical in this repository; other product projects may cite it. Copy approved tokens into each site's own assets rather than loading another site's changing CSS at runtime. It is not a standard for every PA application UI and does not authorize changing existing websites. `published: false` marks this Markdown source as unpublished for normal Jekyll builds; it is not repository access control.

**Owner decisions, 2026-12-01 — DESIGN-R1/R2:** shared reference for future product websites; 14px phone navigation; 12px minimum auxiliary text. Creating this card does not retrofit AEOS or Model Risk. The prior 12px car-page phone navigation and 10–11px status/caption text are retained implementation differences, **not defaults to copy**.

Source baseline: `cedc33e68e495a39976ff111e79fff329b182bc1`. Sources are the current [AEOS v2 overview](aeos/v2/index.html), [full reference](aeos/v2/reference.html), [Model Risk main](model-risk/index.html) and [car page](model-risk/car.html), not historical previews or earlier AEOS editions. At this baseline, [AEOS base CSS](aeos/v2/styles.css) equals [Model Risk's base copy](model-risk/assets/reference.css), and their [AEOS](aeos/v2/theme.css) / [Model Risk](model-risk/assets/theme.css) theme layers are byte-identical. [Design evidence](docs/evidence/shared-design-card-2026-12-01/verification.json) records extraction and validation; it does not claim that existing pages conform to every new decision.

## Colors

| Semantic role | Light | Dark | Use |
| --- | --- | --- | --- |
| Canvas | `#ffffff` | `#111a23` | Main page and panels |
| Ink | `#202a32` | `#eef4f8` | Headings and strongest text |
| Body | `#42515e` | `#c5d1dc` | Reading text |
| Muted | `#566775` | `#a3b4c4` | Supporting labels, never disabled-looking body text |
| Primary / source `--blue` | `#21658c` | `#87c8ed` | Links, focus, connectors, emphasis |
| Primary hover / source `--blue-dark` | `#174d6c` | `#b5def5` | Link hover/emphasis |
| Pale | `#edf4f8` | `#1d3545` | Selected/tinted surfaces |
| Soft | `#f4f7f9` | `#182633` | Quiet section surfaces |
| Line | `#d3dce3` | `#405367` | Fine rules and decorative boundaries |
| Action fill | `#21658c` | `#24668a` | Filled primary buttons |
| Action hover | `#174d6c` | `#2f769e` | Filled button hover |
| On accent | `#ffffff` | `#ffffff` | Text on the **action fill**, not on the light-blue link color |

Keep dark-mode **link color** separate from **button fill**. White on dark-mode `#87c8ed` is not the inherited button treatment. Thin line colors are separators, not a sufficient focus or selected-state indicator by themselves. Specialized illustration/material colors do not become general UI tokens.

Measured token-pair contrast, taking the minimum against canvas/pale/soft: body **7.35:1 light / 8.21:1 dark**; muted **5.26:1 / 6.00:1**; primary **5.72:1 / 6.99:1**. White text on the normal action fill is **6.35:1 / 6.28:1**. These checks cover named token pairs, not complete accessibility certification.

## Typography

- **Sans:** `'Avenir Next', Avenir, 'Segoe UI', sans-serif` — body, hero, navigation, controls and compact card headings.
- **Serif:** `Georgia, 'Times New Roman', serif` — editorial section headings, figure headings and inspector headings.
- **Mono:** `'SFMono-Regular', Consolas, monospace` — short eyebrows, category labels and numbers; not long paragraphs.

These are system-font stacks. Actual installed faces vary by platform; no font download or embedding is implied. Preserve the fallback order.

The front-matter `*-cap` entries are **maximum sizes, not fixed sizes**. Phone means a viewport at or below 600px unless the inherited component has an explicit different breakpoint. Preserve role distinctions instead of making every `h3` or every label the same size.

| Role | Wide / phone | Line height | Family and source |
| --- | --- | --- | --- |
| Base body | 18 / 18px | 1.65 | Sans; `readability.css` |
| Reading paragraphs and risk summaries | 19 / 18px | 1.7 paragraphs; 1.5 summaries | Sans; `model-risks.css` + `readability.css`, `model-focus.css`, `technical.css` |
| Introductory reading text | 19 / 18px | 1.65 | Sans; `model-focus.css` |
| Hero | Fluid; rules below | 1.13 | Sans 500; `styles.css` + `readability.css` |
| General section heading | Fluid 31–41 / 31px | 1.15 | Serif 400; same sources |
| Comparison/editorial subheading | 34 / 31px | 1.2 | Serif 400; `.scenario-panel h3` |
| Figure heading | 32 / 27px | 1.22 | Serif 400; `model-graphs.css` |
| Inspector heading | 36 / 34px | 1.15 | Serif 400; `technical.css` |
| Compact diagram-card heading | 21 / 21px | 1.35 | Sans 600; `model-graphs.css` |
| Compact diagram-card copy | 17 / 18px | 1.5 | Sans; same source; not the ordinary reading-paragraph role |
| Brand label | 17 / 15px | 1.65 | Sans 700; header brand |
| Main navigation | 15 / **14px** | 1.65 | Sans; main-page phone size selected by owner |
| Compact header controls | 13 / 12px | 1.65 | Sans 400; Motion control |
| Primary actions / text links | 15 / 15px | 1.65 | Sans; action weight 600, text-link weight 400 |
| Comparison controls | 17 / 16px | Inherited control layout | Sans; `model-focus.css` |
| Inspector disclosure labels | 17 / 16px | 1.5 | Sans; `technical.css` |
| Component/category controls | 18 / 16px | Inherited control layout | Sans; same source |
| Category-control numbers | 14 / 13px | Inherited control layout | Mono; same source |
| Eyebrows / diagram categories | 12 / 12px; categories may use 13px wide | 1.6 | Mono; body is not set in all caps |
| Figure/core captions / footer links | 15 / 15px captions; 13 / 13px footer | 1.6 for captions | Sans; figure captions retain room around text |
| Auxiliary labels and metadata | **At least 12px** | At least 1.5 | Owner floor; 12px is not the body-text size |

Effective hero sizes, after the historical +2px adapter:

```css
/* Typography recipe, not a request to modify the current websites. */
h1 { font-size: calc(clamp(38px, 4vw, 60px) + 2px); line-height: 1.13; }
@media (max-width: 1100px) { h1 { font-size: 47px; } }
@media (max-width: 820px) { h1 { font-size: 49px; } }
@media (max-width: 600px) {
  h1 { font-size: calc(clamp(34px, 8.7vw, 47px) + 2px); }
}
```

This preserves the current Model Risk layout-specific breakpoints, including the 47→49px step when its hero stacks. It is not a claim of a continuously monotonic scale. At 1440px the hero computes to **59.6px**; at 320px it computes to **36px**. The general section-heading recipe is `calc(clamp(29px, 2.9vw, 39px) + 2px)`, overridden to 31px at ≤600px. Existing emphasis headings may use their own documented role rather than this generic section role.

**Do not add another 2px.** The values here already include Model Risk's readability adapter and later scoped overrides. New sites should implement the effective values directly. When a role is not listed, map it to the nearest semantic role or make an explicit design decision; do not silently revive AEOS's smaller default type.

## Layout

Keep the editorial structure: white/slate canvas, generous whitespace, thin rules, restrained blue accents, readable card/diagram content and serif section headings. Retain the shared content measure: up to 1240px, with 48px outer gutters wide, 32px below 1100px and 20px on phones. These are layout defaults, not a demand to force every illustration into one grid.

Reflow navigation and cards before reducing type. Let long labels wrap. Dense graphs may use an explicitly labelled pan region when the relationship structure requires it, but never shrink reading text to fit. Account for sticky-header height when linking to sections or disclosures. Keep pointer/keyboard targets at least 44px in each dimension where applicable.

## Elevation & Depth

Use fine 1px borders and restrained shadows, not glossy gradients or heavy floating panels. The inherited panel shadow is `0 16px 45px -18px rgb(32 42 50 / 0.2)`. Use surface and line tokens to preserve separation in dark mode.

## Shapes

Use 4px radii for controls, 9px for diagram/content cards and 10px for larger panels. Illustration-specific capsules and circles are exceptions, not the shape of every website element.

## Components

- **Primary action:** white text on action-fill; hover uses action-hover. In dark mode use the darker action-fill token, not dark-primary.
- **Secondary action:** canvas background, primary-colored text, fine border, pale hover/selected surface. Selection must also be identifiable by text/state, not color alone.
- **Navigation:** 15px wide / 14px phone; 14px is also the inherited compact/tablet size. Wrap onto another row rather than falling back to the car page's 12px phone links.
- **Reading card/disclosure:** 19px desktop / 18px phone copy; visible headings, native disclosure semantics and a clear open/closed state. Use the separate compact-card role only for genuinely compact diagram content.
- **Diagram label:** increase container space before changing type. Keep a minimum 16px horizontal text inset where the label is boxed; allow multiline captions and visible separation from headings. The Model Risk engine capsule uses 24px vertical inset, 12px group gaps and 1.6 caption leading; its 320px height is specific to that illustration.
- **Theme and motion controls:** preserve native keyboard access and a visible focus outline (`2px solid` primary with 5px offset). Follow system appearance by default; manual theme choice may travel in links without adding storage. No-JS must remain readable, print uses a light palette, and reduced motion disables non-essential animation.

## Do's and Don'ts

**Do** use this file as the palette/font/size reference for new product-site work; keep semantic colors, readable role sizes and responsive overrides together. Check the actual rendered cascade at wide and narrow widths, in both themes. Validate contrast, text containment, keyboard focus and the no-JS/reduced-motion reading paths proportionately to the change.

**Don't** import another website's live CSS, download fonts implicitly, shrink labels to repair layout, use muted microtype for substantive explanations, apply the old +2px adapter a second time, or claim that this card has already restyled existing sites. Website edits, publication and changes to other projects remain separately scoped work.
