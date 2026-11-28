# AEOS v2 visual prototype

## Current wording amendment

Owner instruction: replace the approval-qualified EWP input with **available Engagement Work Program**. The workflow paragraph, diagram label, procedure-context label and both static/animated captions now use that wording. This changes the described input, not approval gates for work, reliance, decisions or communication. Published pages remain untouched. Exact before-images and the focused browser/8-test result are retained under `../../docs/evidence/aeos-v2-visual-2026-11-28/ewp-wording/`. Earlier prototype source hashes and the 623-word measurement below describe the pre-amendment version; the local wording amendment is not publication or a product-runtime change.

## Review entry

Open `index.html` directly in a browser. This is a local, uncommitted and unpublished visual prototype on `draft/aeos-v2-visual`, based on website commit `588efd7dcf722c683ac4050a4a7f0fc22d5d5ffb`. The owner selected “Build the visual prototype with less visible text and restrained motion.” No publication or new product functionality is authorized by that choice. The currently published AEOS v2 source and all shared styles/scripts remain unchanged.

Try the Evidence/Testing/Workpapers/Review buttons, scroll the desktop workflow to see the document map update, expand a principle or detailed topic, and toggle Motion off. On phones the sticky diagram becomes a normal, compact document relationship view rather than pinning a large object over the reading area. JavaScript off keeps all four illustrative panels readable, native disclosures usable and the full-reference link available.

The headline “Put AI to work across your audit engagement” is provisional copy, not a recorded owner selection. The previously rejected slogan is absent from the prototype. The fictional views are explicitly illustrative, not screenshots, audit evidence, real test results or proof of a released application.

## Surface and visual decisions

Primary surface: **Decide/Learn**, a product explainer. One deliberate composition, following the selected direction rather than generating more alternatives. Keep the existing white `#ffffff` canvas, blue `#21658c`, charcoal `#202a32`, pale surfaces and Avenir/Georgia/monospace vocabulary. Shared production CSS is not edited. Isolated files own the new composition and interactions.

- Product-led hero and illustrative evidence-to-review explorer.
- Five compact principles with native progressive disclosure.
- Normal scrolling with an active reading indicator and a sticky desktop document flow.
- A conceptual two-apps/one-record-set workspace diagram, labelled as a grouping rather than a literal folder layout.
- Methods, tool boundaries, first/later scope and retained human decisions available on demand.
- Full existing product reference remains one local link away; its source is not rewritten.

Motion is action- or entry-driven, 180–380 ms transitions. No continuous decorative loop, forced scroll snap, wheel interception, remote library, downloaded asset, storage, model call or backend. System reduced-motion overrides the manual control; all animations are cancelled and smooth scrolling disabled. Manual motion-off is session-only, with no persistence.

## Source and claim reconciliation

The published v2 HTML at `../../aeos/v2/index.html` is the content starting point; its original source-to-product-authority map is retained in `../../docs/evidence/aeos-v2-page-2026-11-28/README.md`. The current prototype is a shorter visual restatement, not a new product roadmap or availability claim.

| Prototype area | Existing content basis |
|---|---|
| Principles | Published v2 five audience-facing pillars and professional-boundary disclosure |
| Fictional explorer and scroll flow | Source identity/use, actual TP work, separate TOD/TOE positions, WP/review responsibilities and auditor checkpoints |
| Workspace diagram | VS Code/Copilot, Obsidian and shared Markdown working records; originals remain distinct |
| Expandable detail | Existing methods, Python/AnyDoc limits, model/provider boundary, first-release versus later options |

No new feature, measured product benefit, employer adoption, released UI or audit result is claimed. The default-view reduction measures presentation, not deletion of full product records or improved audit performance.

## Execution choice, acceptance and recovery

Direct PA implementation for this bounded static UI prototype, using only native HTML/CSS/JavaScript and existing Node/browser tooling. Pi/Codex external builders add handoff/privacy/supervision overhead without a concrete benefit for this isolated slice; OpenCode variants remain parked. Follow-on typography refinements and the scroll-selector correction were separately assessed as suitable for direct PA: deterministic browser checks, no state/security/external-action change, and a small reversible file scope. No Context7 lookup was required for local browser primitives with no external library/API implementation. No new dependencies, toolchain or model acquisition.

Acceptance: a complete local visual page, less default reading, real explorer/disclosure/scroll interactions, readable desktop/phone layouts, motion/no-JS fallbacks, truthful planned-feature boundaries and unchanged published sources. Native-host AEOS behavior, publication, physical-device acceptance and full accessibility certification are out of scope. Stop after the selected checks and two focused refinement passes, leaving owner visual acceptance open.

Recovery is the untouched published source plus the clean baseline commit. This is a new sibling prototype, not a replacement requiring restoration. No empty checkpoint was created because the opening worktree was clean. No completion commit/push is made under the workspace's ask-before-commit rule.

## Actual verification

- `node --check previews/aeos-v2-visual/script.js`: passed.
- `node --test tests/aeos-v2-visual.test.mjs tests/aeos-v2.test.mjs`: **8 passed, 0 failed**. Four prototype source contracts plus four unchanged-published-v2 contracts, not product qualification.
- Real local browser entry at 1440/1024/768/390/320 px: white canvas, no horizontal overflow, no missing fragments and no checked navigation/button/summary targets below 44 px. Desktop diagram is sticky; phone diagram is in normal flow.
- All four explorer buttons select exactly their own panel. Actual ArrowRight input moves focus and selection to Testing. All nine native disclosures toggle and restore. Manual motion on/off works.
- Reduced-motion: mode off, scroll auto, disabled manual override, zero active animations and zero transition duration observed. No-JS: all four panels readable, nonfunctional JS controls hidden, nine native disclosures retained. A normal reload reported no page errors and no HTTP resource requests.
- Original default visible page text: **2,428 words**; prototype default: **623 words**, a **74.3% reduction** under the same 1440px browser/default-disclosure conditions. This is the whole rendered page's default-visible text, not just the first viewport. Different panels/open details change the count. Source: `reading-load.json` in the linked evidence directory.
- Desktop hero/principles/workspace, mobile hero/explorer/details and narrow workflow screenshots visually inspected. Two refinement passes: first typography/hero spacing; second scroll-highlight correctness and 320px diagram description size.
- Observed scroll defect: nearest-heading logic advanced the map to WP while the TP block still crossed the reading line. `scroll-anchor-red.json` captures the actual defect. Last-started-block selection with a 1px rounding allowance now passes all four reading positions in `scroll-anchor-green.json`; corrected desktop and narrow screenshots were inspected.
- Earlier `desktop-flow.png` is pre-fix evidence, not the final accepted image. Use `desktop-flow-corrected.png`; `narrow-workflow-legible.png` supersedes the initial narrow screenshot for final readability.
- Harness limits: background requestAnimationFrame waiting timed out; the same check worked in the owned active tab with a short render settle. Media-change JS updates are asynchronous and were checked after event settlement. No product workaround or browser update was introduced. An initially non-unique CSS patch was refused without a write; the selector was narrowed before applying it.

Evidence: `../../docs/evidence/aeos-v2-visual-2026-11-28/`. View emulation is not physical-device evidence. Tests over source text are static contracts, not rendered-behavior proof; the separate browser traces establish the observed interactions. Final baseline comparison and artifact fingerprints are in `verification.json`.

## Design self-review

Slop diagnostic **0/10**, a parent design judgment, not objective taste acceptance: no glossy tech gradient, generic indigo, repeated feature-tile grid, accent rail, unearned blur, oversized statistic, icon toppers or universal centered stack. Avenir/Georgia and blue are deliberately inherited. The primary surface is an explainer, not a fake monitoring dashboard. Folder/document symbols encode actual relationships and have text labels. The fictional explorer is explicitly illustrative and shows no fabricated performance metrics.

## Recommended owner review

1. `index.html` hero and explorer: judge the overall direction, provisional headline and whether the interactive example explains the product.
2. Workflow section: scroll through all four stages on desktop and assess whether the fixed document map helps rather than distracts.
3. Phone layout and Explore further: check the reading density and whether the detail is easy to find.

No additional owner code review is recommended for this isolated presentation-only prototype. Visual acceptance is open. Publishing requires a separate exact decision.
