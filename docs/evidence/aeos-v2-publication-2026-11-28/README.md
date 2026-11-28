# Unlisted AEOS v2 publication

## Verified publication

Product source `37b5714da27bed0279a6d7a100d32451700c934c` deployed successfully in Pages run `46195280043` (`https://github.com/busera/busera.github.io/actions/runs/46195280043`). The owner-requested URL returns HTTP 200 after its normal directory-slash redirect. `deployment.json` binds the exact run/source/status; `live.json` binds exact live bytes for both URL forms, three CSS files and favicon, and unchanged pre/post root-profile/AEOS/white-companion hashes.

`browser.json` retains five live viewport observations (1440/1024/768/390/320), correct white canvas and robots marker, one H1, all section targets, no overflow or checked controls below 44 px. Both native disclosures toggle/restore; all six actual section-nav links update the correct fragment. Desktop, 390 and 320 px screenshots were inspected with vision: no observed clipping/overlap or broken layout. The initial nav-probe string had a selector-quoting syntax error; parent corrected the probe and reran the same bounded browser check, without changing product bytes or repeating the static suite.

The source is an unlisted, noindex page, not private content. Existing entry pages and theme remain unchanged. The final closure commit changes documentation/evidence only, not the tested product candidate. The sections below retain the pre-publication plan and observations as history, not pending work.

## Authorized scope

Owner instruction, 2026-11-28: commit the reviewed page and publish it under `https://busera.github.io/aeos/v2` as a hidden link. The canonical directory route is `/aeos/v2/`. Keep `noindex, nofollow` and add no main/profile navigation link. This is unlisted, not access-protected. No credential, Pages configuration, dependency, model, product or unrelated-site change is authorized by this wave.

## Candidate and recoverability

- Pre-draft website baseline: `04d110ef5d09dae322c16daefb17ee9a54921a25`.
- Reviewed draft checkpoint: `094a40f`, retaining its original source, test and screenshot evidence.
- Publication source: `aeos/v2/index.html`. Exactly four resource URLs differ from the approved main-page draft. The v2 test restores those URLs in memory and compares SHA-256 against the draft evidence, rather than relying on text similarity.
- Existing AEOS main and white companion, and their original tests, restored from the exact pre-draft baseline. The new page is an addition, not a promotion over the existing landing page.
- Existing CSS, scripts, diagrams, profile content/layout and Pages settings remain unchanged. Prior source snapshots and Git history remain available; no permanent deletion or history rewrite.

## Execution choice and checks

Direct PA path-only relocation and four focused Node contracts; no independent builder justified for this bounded static-output change. Pi/Codex routing/handoff overhead would add no benefit, parked OpenCode variants were not used. The already approved content was not rewritten.

`node --test tests/aeos-v2.test.mjs`: **4 passed, 0 failed**. The affected existing-route boundary was then exercised once with `node --test tests/aeos-v2.test.mjs tests/aeos-publication.test.mjs tests/aeos-white.test.mjs tests/aeos-studio.test.mjs tests/aeos-theme.test.mjs`: **39 passed, 0 failed**. `git diff --check` passed.

The relocated local entry was opened in a fresh local Chromium session. Its actual stylesheet URLs resolve to the existing three AEOS stylesheets, the H1 matches the approved draft and the robots marker is retained. Existing five-width visual evidence is reusable for the exact copy/layout; live route, narrow-width controls and desktop/mobile screenshots will be checked after deployment.

`before.json` records pre-publication root profile, AEOS main and white-companion live byte hashes. Both existing AEOS routes matched their restored source exactly. This gives a direct before/after guard for the unrelated visible entry points.

## Existing deployment route

Configured Git fetch works, and remote `main` has no divergent work. The public repository metadata confirms `main`, Pages availability and public visibility. The latest successful public Pages run observed is `43963758799`, for baseline `04d110e`, workflow `dynamic/pages/pages-build-deployment` on `main`. The authenticated `gh` executable times out at TCP connection even though curl and Git connect. No credential extraction, authentication/configuration repair or alternate credential consumer was used. Public metadata/run readback uses credential-free curl; the existing configured Git transport is used only for the authorized push.

Status before push: candidate prepared; exact-source deployment and final live checks remain pending. They will be recorded below without modifying the accepted product candidate.

## Recommended owner review

Review the live v2 hero/principles, capability flow and roadmap. No additional owner code review is recommended for four relative path changes with exact-content parity. The owner's current instruction already approves publication; editorial review remains optional. This website deployment does not establish AEOS v2 release or audit-workflow qualification.
