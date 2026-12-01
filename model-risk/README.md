# Model Risk

## Current centre-label spacing correction

Published at https://busera.github.io/model-risk/#graph-weaknesses. The centre engine label has larger gaps, a text inset and more vertical room at narrower widths, without reducing font sizes or changing the wording. Source 48151b9 is promoted in product a991087; successful exact-source Pages run 46608143520 and the build API confirm deployment. Only model-risk-expansion.css changes at runtime; HTML, other graphs, car, shared theme and profile are unchanged. [Spacing verification](../docs/evidence/model-risk-label-fit-2026-12-01/verification.json) binds the source, live identities, ten source geometry states, focused tests and live controls/fallback checks. This closure changes only documentation/evidence; its deployment and clean synchronized Git are verified after the commit.

## Historical — initial publication and verification

**Website: https://busera.github.io/model-risk/**

[Car analogy](https://busera.github.io/model-risk/car.html) is linked from the main page. The profile includes one matching Model Risk entry after AEOS and AIRUM. Both pages link back to the portfolio.

The owner accepted the Tailscale preview and explicitly requested publication, clarifying that the website should be online. Accepted package source `75759d11b876ac810d1405878b9369130ae6c4cf` deployed through the existing legacy Pages `main:/` route in successful run `46605292067`; the Pages build API names the same commit. [Publication verification](../docs/evidence/model-risk-publication-2026-12-01/verification.json) owns live-resource identities, native profile preservation, interactions and preview-evidence reuse. This closure changes documentation/evidence only, not the tested product files.

The main explanation contains eight risk examples, visual maps, context/use and comparisons. No content redesign, new runtime or dependency was needed. All nineteen packaged resources match the accepted files; thirty earlier native profile records and the AEOS/AIRUM pages are unchanged. The inherited noindex marker discourages compliant search indexing, but the website is accessible and linked from the profile. It is not private or access-controlled.

[Provenance](provenance.json) pins the original `ai-car-explainer` source and explicit path/backlink transformations. Future content updates should promote a newly reviewed source commit rather than independently editing this package. All assets and the pinned Three.js modules/license are local copies; deployment has no dependency on the editable source worktree or remote display resources. [Dependency provenance](DEPENDENCIES.json) retains the acquisition record.

Focused command: `node --test tests/profile-proposal.test.mjs tests/model-risk.test.mjs` from the repository root. Thirteen focused contracts and the actual live profile → main → car → main → profile journey passed, with theme/keyboard, native disclosure, no-JS and reduced-motion checks. Prior full layout review is reused by asset identity; native published desktop/phone entry captures were inspected. Native Jekyll is now verified by the exact-source Pages build, without a local installation. Safari, physical devices and full accessibility certification remain outside scope. Temporary integration/Tailscale preview servers are retired after the live checks. Next: use the published website.
