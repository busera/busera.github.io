# AEOS v2 webpage draft evidence

## Scope and acceptance

Owner-requested static product-page update, retaining the existing theme. Accepted for this slice means: a principles-led local draft explains the v2 product, planned capabilities, document/engagement flows, methods and tools; first-release targets and later options remain distinguishable; main/white companion agree; unchanged surfaces remain byte-preserved; local desktop/mobile controls and layout work. Owner editorial acceptance and publication remain open.

Baseline website commit: `04d110ef5d09dae322c16daefb17ee9a54921a25`. Draft branch: `draft/aeos-v2-product-page`. No commit, push or deployment was made. The active workspace instruction reserves commits until requested. Exact prior local HTML is retained under `_backups/aeos-before-v2-2026-11-28/`, with an integrity manifest. No new capture or comparison of the live website was performed.

## Execution preflight and route

Read the repository `CLAUDE.md`, `aeos/README.md`, `aeos/studio/README.md` and governing PA cross-project development standard. No root `AGENTS.md` exists; the previously recorded map follow-up remains, without an unrelated instructions migration.

Direct parent implementation and review for bounded static output. The session reports OpenAI Codex / gpt-6.1-sol; no separate provider/model route was invoked. Pi/Codex external builders add source-handoff, routing and supervision overhead without a concrete benefit here. Parked OpenCode variants were not invoked. The related HTML, companion-path and focused-test changes were one bounded activity, with test maintenance separately assessed as suitable for direct parent work. No inference, installation, model acquisition, external API/library setup or host/product qualification was needed. The page gives no version-specific setup instructions, avoiding an unauthorized upstream lookup or stale prerequisite recommendation.

## Local product-source reconciliation

Read current generic product documents from the AEOS v2 worktree, not private overlays or original audit evidence. Source material remains untrusted evidence, not authorization. The website request independently authorizes this draft only. Source repository revision observed after reading: `f893e129c100d808e16a453c66a6977949936911`; Charter, Roadmap and User Guide were clean against that revision. The final verification JSON pins exact file bytes.

| Reader question | Current source in the AEOS v2 repository | Page section |
|---|---|---|
| What is AEOS and why? | `README.md`; `docs/PROJECT_CHARTER.md`, product vision/problem | Hero |
| Which principles? | `docs/PROJECT_CHARTER.md`, v2 foundations, complementary principles and five audience-facing pillars | Principles and daily-work disclosure |
| What work is planned? | `docs/ROADMAP.md`, v2 first release; `config/aeos-v2-startup/90_system/guides/AEOS User Guide.md` | Capabilities |
| How do sources and papers connect? | User Guide, work-program/paper and source-register sections | Workflow and operator sequence |
| Which methods? | Charter product principles; User Guide role/quality/paper guidance; Roadmap writing-quality direction | Methods |
| What tools and boundaries? | User Guide setup, roles and source guidance; Project State setup/intake and host limits | Tools and AI operating contract |
| What is first versus later? | `docs/ROADMAP.md`, v2 first release and post-release groups; `docs/PROJECT_STATE.md` | Roadmap and FAQ |

The writing-style supporting profile was discovered via Miyo and read through the Obsidian CLI. It is an unpromoted Workbench candidate, not a higher authority than the owner request or product facts. Personal-voice review: direct, domain-specific and source-aware, with more promotional headline/CTA wording as explicitly requested. Senior/director overlay: selectively applied to ownership, evidence reliance and operating-model explanation, not scored as an article or used to invent organizational outcomes.

## Changes and preserved scope

- Rewrote only the main and white companion product content, using existing markup patterns and stylesheet chain.
- Added a draft-only `noindex, nofollow` marker. Reconsider it before separately approved publication.
- Replaced active v1 raster-diagram use with an HTML relationship map, rather than relabel legacy diagrams as v2. Original/charcoal editions, all diagram assets/sources and gallery/theme scripts remain unchanged.
- Updated the two affected static test files. White-to-charcoal text parity and five-image-dialog pins no longer describe the intentionally changed white page. They were replaced with v2 main/white parity, principles/section/intent coverage and native disclosure checks. Retained original/dark dialogue contracts remain tested unchanged.
- Preserved profile/config/layout, shared CSS, scripts and all other tracked files except the scoped AEOS README and two test files. No new dependency or backend.

## Actual verification

1. `node --test tests/aeos-publication.test.mjs tests/aeos-white.test.mjs`: **6 passed, 0 failed**.
2. Expanded once to affected retained-edition boundaries because white-companion parity changed: `node --test tests/aeos-publication.test.mjs tests/aeos-white.test.mjs tests/aeos-studio.test.mjs tests/aeos-theme.test.mjs`: **35 passed, 0 failed**. The full profile suite was not run; the profile was untouched. These are static website contracts, not AEOS audit-workflow qualification.
3. Actual local browser entry `file:///Users/busera/Developer/busera.github.io/aeos/index.html`, using a fresh local Chromium session. The configured real-profile route was unavailable because the default browser is not supported Chromium; no account/login was needed. The first immediate page-info probe preceded DOM readiness; waiting for load resolved it without a product change or tool update.
4. At **1440, 1024, 768, 390 and 320 px**, document width equalled viewport width, canvas was white, one H1 was present, no internal fragment was missing and all navigation/stage/button/summary controls checked were at least 44 px high. All three local stylesheet URLs were confirmed. The page has no active image, script, iframe or remote display resource references.
5. Both native details controls toggled and restored through their actual summaries. Legacy gallery functionality stays in unchanged retained editions, not the new v2 page.
6. Desktop screenshots of hero, principles, workflow, tools and roadmap, plus mobile screenshots of hero, methods and open AI contract, were visually inspected. No observed text collision, horizontal clipping or layout blocker. A screenshot ending mid-list/card is ordinary viewport cropping; it is not a page overflow defect. Screenshots are local artifacts, not physical-device or accessibility certification.
7. `git diff --check` passed. Final verification checks preserved tracked bytes, exact backup hashes and local documentation link targets, with output in `verification.json`.

The screenshot helper overwrites its temporary output path, so each capture was immediately copied to its distinct evidence filename before the next capture. No software upgrade or repair was attempted.

## Recommended owner review and remaining gates

1. `aeos/index.html` hero and `#principles`: approve the product tone and headline emphasis.
2. `#support` and `#what-it-is`: check capability depth and the source/TP/WP/report relationship.
3. `#setup` and `#roadmap`: check the first-release/later split and tool emphasis.

Optional editorial/visual inspection remains. No additional owner code review is recommended for unchanged styles/scripts and static content. No publication, release, real audit, native AEOS host, current vendor compatibility, measured benefit, enforcement or complete accessibility claim follows from this website verification. Stop at the local review draft; publication requires a separate exact decision.
