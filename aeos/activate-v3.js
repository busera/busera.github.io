/* Compatibility entries open V3; retained V2 remains directly accessible. */
(() => {
  const referenceIds = new Set(["controls", "doc-cr", "doc-dashboard", "doc-definition-title", "doc-ecr", "doc-evidence", "doc-ewp", "doc-ewpSr", "doc-fieldwork-title", "doc-matrix", "doc-reporting-title", "doc-sr", "doc-status", "doc-tod", "doc-toe", "doc-tpTod", "doc-tpToe", "doc-weekly", "doc-wp", "document-overview", "engagement-lifecycle", "evidence-graph", "faq-title", "graph-title", "lifecycle", "methods", "methods-title", "overview-cr", "overview-dashboard", "overview-ecr", "overview-evidence", "overview-ewp", "overview-ewpSr", "overview-matrix", "overview-pan-hint", "overview-sr", "overview-title", "overview-tod", "overview-toe", "overview-tpTod", "overview-tpToe", "overview-weekly", "overview-wp", "ref-motion", "ref-progress", "requirements", "review-flow", "review-flow-title", "roadmap", "roadmap-title", "setup", "setup-title", "startup-process", "startup-title", "support", "support-step-1", "support-step-2", "support-step-3", "support-step-4", "support-step-5", "support-step-6", "support-title", "theme-color", "walkthrough", "what-it-is"]);
  const aliases = {"overview-title": "what-it-is", "relationship-summary": "evidence-graph", "demo-title": "walkthrough", "work-title": "lifecycle", "controls-title": "controls", "requirements-title": "requirements", "diagram-dialog-current-scope": "support", "diagram-dialog-operating-model": "what-it-is", "diagram-dialog-lifecycle": "lifecycle", "diagram-dialog-guardrails": "controls", "diagram-dialog-components": "setup", "diagram-dialog-current-scope-title": "support", "diagram-dialog-operating-model-title": "what-it-is", "diagram-dialog-lifecycle-title": "lifecycle", "diagram-dialog-guardrails-title": "controls", "diagram-dialog-components-title": "setup"};
  const landingAliases = {"workflow": "walkthrough", "explorer": "walkthrough", "details": "questions", "full-reference": "closing-title"};
  const fragment = location.hash.slice(1);
  const landing = Object.prototype.hasOwnProperty.call(landingAliases, fragment);
  const mapped = landing ? landingAliases[fragment] : Object.prototype.hasOwnProperty.call(aliases, fragment) ? aliases[fragment] : fragment;
  const target = new URL(!landing && referenceIds.has(mapped) ? '/aeos/v3/reference.html' : '/aeos/v3/', location.href);
  target.search = location.search;
  target.hash = mapped;
  location.replace(target.href);
})();
