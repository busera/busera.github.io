# Model Risk

## Current integration, unpublished

The accepted two-page explainer is packaged here for the intended route https://busera.github.io/model-risk/. The profile has one matching entry after AEOS and AIRUM under AI and Audit. Publication is not yet approved or attempted.

[Main explanation](index.html) contains eight risk examples, visual maps, context and use, and comparisons. [Car analogy](car.html) retains its existing renderer and native fallback. Both pages link back to the portfolio. No content redesign or new runtime/dependency is included; the inherited noindex marker remains during local integration.

Source and exact transformations are pinned in [provenance.json](provenance.json). The editable source is the separate ai-car-explainer repository; promote a newly reviewed commit for future updates rather than editing this frozen package independently. Local copied assets and the pinned Three.js modules/license make this folder independent of that source worktree or any changing remote resource. [Dependency provenance](DEPENDENCIES.json) retains the original acquisition record.

The profile's [delivery record](../docs/profile-white-proposal.md) owns current integration acceptance, preview limitations, evidence and publication. Verification command: `node --test tests/profile-proposal.test.mjs tests/model-risk.test.mjs` from the repository root. No Jekyll tooling, package or model was installed. Next: approve publication of the profile entry and these two pages through the existing Pages route. The local profile-to-explainer/car/back journey and focused checks have passed; see the linked delivery record and evidence.
