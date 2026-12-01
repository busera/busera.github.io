"""Render the native linked document map from its single layout source.

No network or runtime dependencies. Use --check to verify committed output.
"""
import argparse
from html import escape
import json
from math import atan2, degrees, hypot
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FOLDER = ROOT / "aeos/v2"


def render():
    model = json.loads((FOLDER / "document-map.json").read_text())
    nodes = model["nodes"]
    edges = []
    relationships = []
    for edge in model["edges"]:
        source, target, label = (edge[k] for k in ("source", "target", "label"))
        kind = " is-optional" if "cr" in (source, target) else (
            " is-core" if source not in {"ecr", "evidence", "sr", "ewpSr"} else "")
        segments = []
        for (x, y), (xx, yy) in zip(edge["points"], edge["points"][1:]):
            segments.append(f'<span style="--x:{x:g}px;--y:{y:g}px;--length:{hypot(xx-x, yy-y):.4f}px;--angle:{degrees(atan2(yy-y, xx-x)):g}deg"></span>')
        edges.append(f'<div class="overview-edge{kind}" data-overview-from="{source}" data-overview-to="{target}" data-overview-label="{escape(label)}" aria-hidden="true">{"".join(segments)}</div>')
        relationships.append(f'<li><a href="{nodes[source]["href"]}">{escape(nodes[source]["label"])}</a> <span>{escape(label)} →</span> <a href="{nodes[target]["href"]}">{escape(nodes[target]["label"])}</a></li>')
    cards = []
    for key, node in nodes.items():
        cards.append(f'<li class="overview-node {node["class"]}" style="--x:{node["x"]:g}px;--y:{node["y"]:g}px;--w:{node["width"]:g}px;--h:{node["height"]:g}px"><a id="overview-{key}" data-overview-node="{key}" href="{node["href"]}"><span>{escape(node["kind"])}</span><strong>{escape(node["label"])}</strong></a></li>')
    theme_button = '<button class="theme-toggle" id="theme-toggle" type="button" aria-label="Dark mode" aria-pressed="false" title="Switch to dark mode" hidden><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20.9 13.3A9 9 0 0 1 10.7 3.1a9 9 0 1 0 10.2 10.2Z"/></svg></button>'
    return f'''<!DOCTYPE html>
<html lang="en" class="reference-page map-page" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <meta name="theme-color" content="#ffffff">
  <meta name="description" content="Explore how AEOS connects the available work program, evidence, workpapers and reporting. Every document links to its full reference.">
  <title>AEOS | Document map</title>
  <link rel="icon" href="../../images/favicon.ico">
  <script src="theme.js"></script>
  <link rel="stylesheet" href="styles.css">
  <link rel="stylesheet" href="reference.css">
  <link rel="stylesheet" href="document-overview.css">
  <link rel="stylesheet" href="theme.css">
  <link rel="stylesheet" href="typography.css">
  <link rel="stylesheet" href="reference-navigation.css">
  <link rel="stylesheet" href="document-map.css">
  <!-- PRODUCT-PRESENTATION --><link rel="stylesheet" href="../../assets/site-density.css"><link rel="stylesheet" href="../../assets/product-navigation.css"><!-- /PRODUCT-PRESENTATION -->
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <a class="portfolio-return" href="../../#ai-and-audit">← Back to portfolio</a>
  <header class="header ref-header">
    <a class="brand" href="index.html" aria-label="Back to the AEOS overview"><span class="mark">ae/</span><strong>AEOS</strong><span class="ref-edition">Document map</span></a>
    <nav aria-label="Page navigation"><a href="index.html">Overview</a><a href="reference.html">Full reference</a><a href="#relationships">Relationships</a></nav>
    <div class="header-controls">{theme_button}</div>
  </header>
  <main id="main" class="map-wrap">
    <div class="map-heading"><p class="kicker">The complete picture</p><h1>The complete document map.</h1><p class="lead">Trace the links from the available work program to the evidence, papers and reporting. Select any document to read its full reference.</p><a class="text-link" href="reference.html#evidence-graph">Back to the document reference <span aria-hidden="true">↗</span></a></div>
    <section class="doc-overview" id="document-overview" aria-labelledby="overview-title">
      <div class="overview-intro"><h2 id="overview-title">AEOS starts with the available Engagement Work Program.</h2><p>You supply the EWP you already have. Use AEOS to prepare draft stage workpapers for auditor adoption, then carry those adopted procedures into fieldwork. The auditor retains the original EWP.</p><a class="overview-start-link" href="#overview-ewp">Start at the EWP <span aria-hidden="true">↓</span></a></div>
      <div class="overview-key"><span><i class="key-core" aria-hidden="true"></i>Scope, papers &amp; reporting</span><span><i class="key-context" aria-hidden="true"></i>Evidence &amp; requirements</span><span><i class="key-optional" aria-hidden="true"></i>Optional criteria mapping</span></div>
      <p class="overview-pan-hint" id="overview-pan-hint">Hover or keyboard-focus a document to trace its connections. Select it to open the corresponding reference record. On a narrow screen, scroll across the map, or use the relationship list below.</p>
      <div class="overview-scroll" role="region" tabindex="0" aria-label="Complete Audit document relationship overview" aria-describedby="overview-pan-hint">
        <div class="overview-canvas" style="--map-width:{model['canvas']['width']}px;--map-height:{model['canvas']['height']}px">
          {''.join(edges)}
          <div class="overview-annotations" aria-hidden="true"><span style="left:1310.4px;top:595px">Scope + stage results</span><span style="left:1219.4px;top:680px">Criteria mapping</span></div>
          <ul class="overview-nodes" aria-label="Documents">{''.join(cards)}</ul>
        </div>
      </div>
    </section>
    <details class="map-relationships" id="relationships"><summary>Read all 20 document relationships as a list</summary><ul>{''.join(relationships)}</ul></details>
    <div class="map-return"><a class="button primary" href="reference.html#evidence-graph">Read the document reference <span aria-hidden="true">↗</span></a><a class="text-link" href="index.html#full-reference">Back to the overview</a></div>
  </main>
  <footer class="wrap"><span class="footer-brand">ae/ <strong>AEOS</strong></span><p>Independent personal project by Andre Buser.</p><span>AEOS / Independent project</span></footer>
</body>
</html>
'''


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    target = FOLDER / "document-map.html"
    output = render()
    if args.check:
        if target.read_text() != output:
            raise SystemExit("Document map differs from its source; rebuild it.")
        print("Document map matches its source.")
    else:
        target.write_text(output)
        print("Rendered 14 documents and 20 relationships.")


if __name__ == "__main__":
    main()
