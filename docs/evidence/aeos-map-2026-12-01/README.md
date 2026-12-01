# AEOS reference entry and document map

## Scope and acceptance

Owner requested the prominent end-page full-reference link, corrected complete graph and a less busy reference; approved the proposed three-level structure with “commit and publish”. Existing palette/type, document semantics, smaller diagrams, startup and all original record bodies remain unchanged. The only existing controller change adds the map to the theme-carry allowlist.

The map is authored explanatory navigation, not a view of running AEOS. Its single layout source is `aeos/v2/document-map.json`; rebuild with `python3 scripts/build-aeos-document-map.py`, verify with `--check`. Source identity is the accepted website baseline, not a new product-model revision. Both node boxes and routes scale together from the original pre-typography geometry, eliminating the old 17px boundary drift without shrinking type.

## Verification

- [Focused contracts](tests.txt): current map coverage and affected entry/type/retired-route checks; historical activation reconstruction now explicitly reads its historical commit. New current contracts separately assert exact baseline reconstruction outside the named page deltas.
- [Layout](layout.json): three pages at five widths/two themes; map boxes match their coordinate source and all card text fits. [Corrected CTA](cta-corrected.json) supersedes only the overview closing-section layout observations in the initial sweep.
- [Journey](journey.json): real overview → reference → map path, all fourteen document links opening their exact record, browser Back, keyboard theme/reload, native disclosure and no-JS reading. [Keyboard trace](trace.json) verifies the connected-edge emphasis.
- [Fallbacks](fallbacks.json): reduced motion, print and restored media state. Narrow map access retains a readable panning canvas and an alternate native relationship list.
- Screenshots: `overview-desktop.png`, `overview-phone.png`, `reference-entry.png`, `map-desktop.png`, `map-phone.png`. Parent visual observations: final desktop CTA has readable full-width cards and prominent primary button; phone CTA is contained; desktop map has attached endpoints and no observed third-card collision; phone EWP card is contained. Dense crossings/vertical long-route labels remain a limitation addressed by focus tracing and the list, not a claim of owner aesthetic acceptance.

## Diagnosed corrections and limits

One product correction: the new CTA inherited a two-column `.closing` grid, squeezing its graphic into 515px. Scoped `display:block` restores full-width composition; all ten CTA width/theme states were rechecked. The initial screenshot flag of a clipped caption was not confirmed as literal out-of-card text by measurement; the inherited composition itself was undesirable and corrected.

Probe-only corrections: a long HTML line was truncated by the read tool, so an assertion stopped before replacing it and an exact-source extraction supplied the block; an undefined optional CTA property was omitted from JSON, so the layout sweep resumed from its saved passing state; a boolean/string assertion stopped after the complete fourteen-link sweep and keyboard/reload passed, so JSON booleans were used thereafter; programmatic focus after pointer use did not establish `:focus-visible`, so the tracing check used a real Tab event. No website/controller change was made to satisfy those probe errors, and the complete link sweep was not replayed.

The broad historical AEOS suite has known inherited failures and is not the acceptance gate for this scoped wave; no broad-suite pass is claimed. Chromium emulation is not Safari/physical-device or full accessibility certification. No new dependency, model/API use, telemetry, backend, storage or Pages setting. Publication is bound to the exact source/run/live identities in [live.json](live.json), [live-browser.json](live-browser.json) and [verification.json](verification.json); the closure deploy is verified after its commit rather than self-pinned.

## Recommended owner review

Open the end of the overview, then the dedicated document map. Inspect the new reference button's prominence and use a document card to return to its details. These are optional visual checks; no additional owner code review is recommended for the bounded presentation change with exact content/relationship preservation checks.
