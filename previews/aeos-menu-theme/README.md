# AEOS menu theme draft

Open [the overview](index.html) or [full reference](reference.html). Both current AEOS main menus have the same 44px moon toggle beside Motion. The overview includes **Full Reference** after **Explore further**, now linked to this matching reference draft. Older editions, profile and frozen previews are outside this change.

- Default follows the operating system, including live changes until you choose a theme.
- Toggle **Dark mode** with mouse or keyboard; its pressed state and tooltip communicate the choice.
- Manual choice travels in `?theme=dark` / `?theme=light` between these pages and survives reload. No cookies, local/session storage, tracking, remote requests, inference or new dependencies. Remove the URL parameter to resume the system default.
- With JavaScript off, CSS still follows the system theme; the inactive switch is hidden. Print remains light. Existing reduced-motion behavior remains independent.
- Shared dark tokens cover text, cards, workflow diagrams, document trees and the overview. Separate action-fill colors keep white text readable. Original typography, geometry, product copy and inherited EWP emphasis stay unchanged.

Direct PA implemented a bounded native presentation change; Pi/Codex orchestration and external disclosure were unnecessary. Baseline `8c073fc258686766329a2fe42856521d2653daca`, existing branch `draft/aeos-full-reference-menu`. Added sibling only: shared production styles/scripts and the previous Full Reference draft retain their bytes. [Before-image](../../docs/evidence/aeos-menu-theme-2026-11-29/before.json) records every prior tracked/untracked artifact; only the existing AEOS handoff is updated. No replacement, commit, push or publication.

Eight focused tests (five new theme contracts plus three retained navigation checks), script syntax and diff checks pass. Browser checks cover both pages × light/dark × five widths, header controls without overlap, real keyboard toggle, full reference/overview round trip, reload, OS changes/manual override, no-JS fallback, print and reduced motion. The four explorer states and existing active navigation work in dark mode. Rendered reference text checks sampled 501 visible text elements with no contrast failures; minimum observed ratio 6.28:1. This is a bounded text-color check, not accessibility certification. The native named record accordion is exclusive: one open record was sampled, then EWP was explicitly opened/captured. No claim of fourteen simultaneously expanded records.

Desktop and both phone widths were inspected. Optional visual suggestions for stronger diagram borders/small labels were considered against measured text contrast and unchanged diagram geometry; no redesign or reduced EWP emphasis was introduced. Physical-device usability and broader product qualification remain outside scope. [Verification](../../docs/evidence/aeos-menu-theme-2026-11-29/verification.json) holds artifact hashes and observed checks. Task-owned browser page was closed and absence verified.

Next action: owner review of this linked pair, then a separate commit/publication decision.
