"""Promote the frozen V4 source through explicit reversible relocations."""
from pathlib import Path
import hashlib
import json
import subprocess
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT.parent / 'ai-car-explainer'
PIN = '92c118aebddaf0ea60f7a9a1d696d6adffdc9b4e'
BASE = '20d6d7e32b159c443cedddaca0b7658165f1f1e0'
E = ROOT / 'docs/evidence/model-risk-v4-publication-20261203'


def sha(data):
    return hashlib.sha256(data).hexdigest()


def blob(path):
    data = subprocess.check_output(['git', 'show', PIN + ':' + path], cwd=SOURCE)
    assert data == (SOURCE / path).read_bytes(), path
    return data


def main():
    assert subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=ROOT, text=True).strip() == BASE
    subprocess.run(['git', 'diff', '--exit-code', BASE], cwd=ROOT, check=True)
    assert not (E / 'release-baseline.json').exists(), 'Single-use promotion; reconcile before retrying'
    old_baseline = json.loads((E / 'baseline.json').read_text())
    manifest = json.loads((ROOT / 'model-risk/provenance.json').read_text())
    for path, digest in old_baseline['files'].items():
        if path.startswith('model-risk/'):
            assert sha((ROOT / path).read_bytes()) == digest, path
    names = subprocess.check_output(['git', 'ls-tree', '-r', '--name-only', BASE], cwd=ROOT, text=True).splitlines()
    baseline = {'baseline': BASE, 'initial_baseline': old_baseline['baseline'],
                'reason': 'Fast-forwarded the isolated release to preserve concurrent approved AEOS publication and its closure; Model Risk bytes unchanged.',
                'files': {p: sha((ROOT / p).read_bytes()) for p in names}, 'live_routes': {}}
    for route in old_baseline['live_routes']:
        req = urllib.request.Request('https://busera.github.io/' + route,
                                     headers={'Cache-Control': 'no-cache', 'User-Agent': 'PA-Model-Risk-publication-check'})
        with urllib.request.urlopen(req, timeout=30) as response:
            data = response.read()
            baseline['live_routes'][route] = {'sha256': sha(data), 'url': response.url, 'status': response.status}
        if route == 'model-risk/':
            assert data == (ROOT / 'model-risk/index.html').read_bytes()
    edits = []
    page = blob('previews/model-risk-v4/index.html').decode()
    for old, new, count in [
        ('href="styles.css"', 'href="v4.css"', 1),
        ('src="motion.js"', 'src="v4-motion.js"', 1),
        ('src="../../three/page-controls.js"', 'src="page-controls.js"', 1),
        ('href="../../three/car.html#explore"', 'href="car.html#explore"', 2),
        ('href="../model-risk-v3/index.html"', 'href="v3.html"', 1),
        ('Compare the V3 edition', 'Compare the previous edition', 1),
        ('Model risk | Under the hood · V4', 'Understanding AI model risks | Under the hood', 1),
        ('Model risk · Local V4 study', 'Model risk', 1),
        ('<a href="#main">', '<a class="portfolio-return" href="../#ai-and-audit" data-theme-link>← Back to portfolio</a><a href="#main">', 1),
    ]:
        assert page.count(old) == count, (old, page.count(old))
        page = page.replace(old, new)
        edits.append({'old': old, 'new': new, 'count': count})
    restored = page
    for edit in reversed(edits):
        assert restored.count(edit['new']) == edit['count'], edit
        restored = restored.replace(edit['new'], edit['old'])
    assert restored.encode() == blob('previews/model-risk-v4/index.html')
    outputs = {'v3.html': (ROOT / 'model-risk/index.html').read_bytes(), 'index.html': page.encode()}
    records = manifest['files']
    records['v3.html'] = dict(records['index.html'])
    manifest['html_edits']['v3.html'] = manifest['html_edits']['index.html']
    manifest['html_edits']['index.html'] = edits
    records['index.html'] = {'source': 'previews/model-risk-v4/index.html', 'source_sha256': sha(restored.encode())}
    for dest, source in [('v4.css', 'styles.css'), ('v4-motion.js', 'motion.js')]:
        data = blob('previews/model-risk-v4/' + source)
        outputs[dest] = data
        records[dest] = {'source': 'previews/model-risk-v4/' + source, 'source_sha256': sha(data)}
    for asset in sorted((SOURCE / 'previews/model-risk-v4/Assets').glob('*.svg')):
        path = 'assets/sketch-v4/' + asset.name
        data = blob('previews/model-risk-v4/Assets/' + asset.name)
        outputs[path] = data
        records[path] = {'source': 'previews/model-risk-v4/Assets/' + asset.name, 'source_sha256': sha(data)}
    assert len([p for p in outputs if p.endswith('.svg')]) == 12
    for path, data in outputs.items():
        records[path]['sha256'] = sha(data)
    manifest.update(source_commit=PIN, publication='Owner approved Model Risk-only commit/publication; README.md owns deployment state.',
                    reuse='Exact frozen V4 CSS/motion/art with reversible HTML relocation. V3, previous main, car, shared controller and all older resources retained.')
    art = {'source_commit': PIN, 'method': 'Original authored SVG paths, irregular graphite-style outlines, sparse hatching and blue washes; no image-model inference.',
           'references': 'Two owner-supplied visual references informed style only; no reference image or third-party artwork copied.',
           'meaning': 'Illustrative objects; labels and explanations are HTML, not generated evidence.',
           'files': {p: records[p] for p in records if p.startswith('assets/sketch-v4/')}}
    # Guards complete before any derived runtime file is written.
    (E / 'release-baseline.json').write_text(json.dumps(baseline, indent=2) + '\n')
    for path, data in outputs.items():
        target = ROOT / 'model-risk' / path
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
    (ROOT / 'model-risk/provenance.json').write_text(json.dumps(manifest, indent=2) + '\n')
    (ROOT / 'model-risk/sketch-v4-provenance.json').write_text(json.dumps(art, indent=2) + '\n')
    candidate = {'baseline': BASE, 'source_commit': PIN, 'publication_scope': 'Model Risk V4 main only; preserved V3 at v3.html, older previous main and car unchanged.',
                 'builder_route': 'Direct PA for deterministic packaging/tests; Pi/Codex overhead not justified, OpenCode parked.',
                 'branch': 'publish/model-risk-v4-20261203', 'pages_binding': {'build_type': 'legacy', 'source': {'branch': 'main', 'path': '/'}},
                 'files': {'model-risk/' + name: rec['sha256'] for name, rec in records.items()},
                 'source_checks_reused': 'Nine source contracts; ten width/theme states, actual native reading/navigation, print/no-JS; original artwork and unchanged finite effects verified by identity.',
                 'limits': ['No new dependency, inference, telemetry, route or settings change.', 'Chromium viewport/media emulation, not Safari/physical-device qualification.']}
    for name in ['provenance.json', 'image-provenance.json', 'sketch-v4-provenance.json']:
        candidate['files']['model-risk/' + name] = sha((ROOT / 'model-risk' / name).read_bytes())
    (E / 'candidate.json').write_text(json.dumps(candidate, indent=2) + '\n')
    print(json.dumps({'source_commit': PIN, 'resource_files': len(candidate['files']), 'generated_runtime_outputs': len(outputs), 'preserved_live_routes': len(baseline['live_routes']) - 1}))


if __name__ == '__main__':
    main()
