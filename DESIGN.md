---
version: alpha
name: Buser Product Websites
description: White and slate-blue editorial websites with uniform 80 percent rendering density.
published: false
rendering:
  scale: 0.8
  implementation: root-css-zoom
  token-space: before-rendering-scale
  scope: desktop-and-phone-including-small-labels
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

Use this shared reference for **new product websites and deliberately restyled product pages**. The design combines AEOS v2's white/slate-blue visual language with Model Risk's established typography, now rendered at a uniform **80% scale**. Use semantic roles, not a blanket font-size increment.

This file is canonical in this repository; other product projects may cite it. Copy approved tokens into each site's own assets rather than loading another site's changing CSS at runtime. It is not a standard for every PA application UI and does not authorize changing existing websites. `published: false` marks this Markdown source as unpublished for normal Jekyll builds; it is not repository access control.

**Current owner decision, 2026-12-01 — DESIGN-DENSITY:** apply the appearance of 80% browser zoom uniformly to the profile, AEOS, AIRUM introduction/demo and Model Risk, including the current visual-first draft. The submitted choice explicitly includes phones and small labels and therefore **supersedes the former 12px rendered auxiliary-text minimum and unscaled 44px target requirement** for this design. Base 12px labels render at 9.6px; base 44px targets render at 35.2px. Some retained legacy labels start smaller. These are disclosed consequences of the owner's choice, not an accessibility certification. Publication is scoped separately per surface. Current adoption: Model Risk is already live; this wave adopts AEOS V2 overview/reference/map and the AIRUM introduction. Root-profile and separately deployed demo density work stay pending and unchanged.

**Historical — DESIGN-R1/R2:** the original card selected 14px phone navigation and a 12px auxiliary floor for future product websites. Its creation did not itself retrofit existing pages. Those original base sizes remain the design-space inputs below; the current rendering layer scales them once.

Historical token-extraction baseline: `cedc33e68e495a39976ff111e79fff329b182bc1`. Sources at that revision were the [AEOS v2 overview](aeos/v2/index.html), [full reference](aeos/v2/reference.html), [Model Risk main](model-risk/index.html) and [car page](model-risk/car.html), not historical previews or earlier AEOS editions. At this baseline, [AEOS base CSS](aeos/v2/styles.css) equals [Model Risk's base copy](model-risk/assets/reference.css), and their [AEOS](aeos/v2/theme.css) / [Model Risk](model-risk/assets/theme.css) theme layers are byte-identical. [Design evidence](docs/evidence/shared-design-card-2026-12-01/verification.json) records extraction and validation; it does not claim that existing pages conform to every new decision.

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

The front-matter type, spacing, radius and component dimensions are **pre-scale design-space values**. Render the entire document once with `html { zoom: 0.8; }`; do not also multiply these inputs by 0.8. Colours, font families, weights and unitless line heights do not change. `getComputedStyle().fontSize` reports the input, while the rendered glyph/box is scaled. The `*-cap` entries are maximum sizes, not fixed sizes. Existing responsive breakpoints remain in CSS viewport units: this is uniform CSS rendering, **not exact emulation of Edge's browser viewport, DPR or media-query changes at 80% zoom**. It does not change the user's browser settings or prevent further user zoom.

Key rendered equivalents: body 18 → **14.4px**; reading 19 → **15.2px**; phone reading 18 → **14.4px**; hero cap 62 → **49.6px**; section cap 41 → **32.8px**; phone section 31 → **24.8px**; navigation 15/14 → **12/11.2px**; metadata 12 → **9.6px**. The table below retains input sizes so the scale is not accidentally applied twice.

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
| Auxiliary labels and metadata | 12px design input → **9.6px rendered** | At least 1.5 | Current uniform-scale decision; no rendered 12px floor |

Effective hero sizes, after the historical +2px adapter:

```css
/* Design-space typography recipe. Apply the document rendering scale once. */
html { zoom: 0.8; }
h1 { font-size: calc(clamp(38px, 4vw, 60px) + 2px); line-height: 1.13; }
@media (max-width: 1100px) { h1 { font-size: 47px; } }
@media (max-width: 820px) { h1 { font-size: 49px; } }
@media (max-width: 600px) {
  h1 { font-size: calc(clamp(34px, 8.7vw, 47px) + 2px); }
}
```

This preserves Model Risk's layout-specific breakpoints, including the 47→49px design-space step when its hero stacks. It is not a claim of a continuously monotonic scale. At 1440px the hero input computes to 59.6px (47.68px rendered); at 320px the input is 36px (28.8px rendered). The general section-heading input is `calc(clamp(29px, 2.9vw, 39px) + 2px)`, overridden to 31px at ≤600px. Existing emphasis headings may use their own documented role rather than this generic section role.

**Do not add another 2px or apply 80% twice.** The design-space values already include Model Risk's readability adapter and scoped overrides. New sites implement those base roles and the one rendering layer. Each independently deployed site keeps its own identical local `site-density.css` copy; do not import another site's live stylesheet. A page must load exactly one density layer. When a role is not listed, map it to the nearest semantic role or make an explicit design decision.

## Layout

Keep the editorial structure, colours and proportional whitespace. Retain design-space measures of up to 1240px content width, 48px outer gutters wide, 32px below 1100px and 20px on phones. The document scale renders these smaller (1240px becomes 992px). The browser may show more content at once; diagrams and controls scale with the type, rather than leaving oversized containers behind.

Retain responsive reflow and whole-word wrapping. Dense graphs may use labelled pan regions. The uniform density layer is intentional, not a label-fitting workaround; do not add further local shrinking to repair overflow. Account for scaled sticky headers and actual native anchor landings. Keep the existing 44px design-space control targets (35.2px rendered at this scale) and visible focus indicators. Test actual canvas picking and pointer coordinates after scaling; do not infer them from unscaled dimensions.

## Elevation & Depth

Use fine 1px borders and restrained shadows, not glossy gradients or heavy floating panels. The inherited panel shadow is `0 16px 45px -18px rgb(32 42 50 / 0.2)`. Use surface and line tokens to preserve separation in dark mode.

## Shapes

Use 4px radii for controls, 9px for diagram/content cards and 10px for larger panels. Illustration-specific capsules and circles are exceptions, not the shape of every website element.

## Components

- **Primary action:** white text on action-fill; hover uses action-hover. In dark mode use the darker action-fill token, not dark-primary.
- **Secondary action:** canvas background, primary-colored text, fine border, pale hover/selected surface. Selection must also be identifiable by text/state, not color alone.
- **Navigation:** 15px wide / 14px phone design inputs (12px / 11.2px rendered). Preserve responsive wrapping and existing scoped differences.
- **Reading card/disclosure:** 19px desktop / 18px phone inputs (15.2px / 14.4px rendered); preserve headings, native disclosure semantics and open/closed state. Use the compact-card role only for genuinely compact diagrams.
- **Diagram label:** increase container space before changing type. Keep a minimum 16px horizontal text inset where the label is boxed; allow multiline captions and visible separation from headings. The Model Risk engine capsule uses 24px vertical inset, 12px group gaps and 1.6 caption leading; its 320px height is specific to that illustration.
- **Theme and motion controls:** preserve native keyboard access and the existing design-space focus outline (`2px solid` primary with 5px offset), scaled with the document. AEOS V2, the AIRUM introduction and Model Risk default light; manual theme choice may travel in links without adding storage. No-JS must remain readable, print uses a light palette, and reduced motion disables non-essential animation. Density alone does not change theme or motion semantics; this scoped adoption also applies the owner's light-default request.

[Current AEOS/AIRUM presentation evidence](docs/evidence/product-presentation-2026-12-01/verification.json) owns this scoped adoption and publication; earlier all-site density work remains separately staged.

## Do's and Don'ts

**Do** use this file as the palette/font/size reference for new product-site work; keep semantic colors, readable role sizes and responsive overrides together. Check the actual rendered cascade at wide and narrow widths, in both themes. Validate contrast, text containment, keyboard focus and the no-JS/reduced-motion reading paths proportionately to the change.

**Don't** import another website's live CSS, download fonts implicitly, apply the old +2px adapter or the 80% layer twice, use transforms or browser-profile settings as a substitute, or claim local edits are published. Keep historical previews, backups and retired editions unchanged. Website implementation, publication and changes to other projects remain separately scoped work; the current publication approval covers only the named AEOS V2 and AIRUM introduction pages.
