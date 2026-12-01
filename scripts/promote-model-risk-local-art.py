"""Package the accepted local-art checkpoint without serving its source tree."""
from pathlib import Path
import hashlib
import json
import posixpath
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path('/Users/busera/Developer/ai-car-explainer')
PIN = '848aad6e234f26705523a41e1abddf24171cb93e'
BASE = '38ba45866fa5f509bdad0cf7cc349205605ac318'
EVIDENCE = ROOT / 'docs/evidence/model-risk-local-art-publication-2026-12-01'
BACKUP = ROOT / '_backups/model-risk-local-art-2026-12-01'


def blob(path):
    return subprocess.check_output(['git', 'show', PIN + ':' + path], cwd=SOURCE)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def main():
    # A diagnosed URL-order correction may resume only against verified before-images.
    import argparse
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--resume-verified-backup', action='store_true')
    resume = parser.parse_args().resume_verified_backup
    if resume:
        saved = json.loads((BACKUP / 'manifest.json').read_text())
        assert saved['baseline'] == BASE
        for name, sha in saved['files'].items():
            data = (BACKUP / name).read_bytes()
            assert digest(data) == sha
            assert data == subprocess.check_output(['git', 'show', BASE + ':' + name], cwd=ROOT)
        assert set(subprocess.check_output(['git', 'diff', '--name-only'], cwd=ROOT, text=True).splitlines()) <= {'model-risk/car.html'}
    else:
        BACKUP.mkdir(parents=True, exist_ok=False)
        before = {}
        for name in ('model-risk/index.html', 'model-risk/car.html',
                     'model-risk/provenance.json', 'model-risk/README.md',
                     'tests/model-risk.test.mjs'):
            data = (ROOT / name).read_bytes()
            assert data == subprocess.check_output(['git', 'show', BASE + ':' + name], cwd=ROOT)
            target = BACKUP / name
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(data)
            before[name] = digest(data)
        (BACKUP / 'manifest.json').write_text(json.dumps({'baseline': BASE, 'files': before}, indent=2) + '\n')
    manifest = json.loads((ROOT / 'model-risk/provenance.json').read_text())
    manifest.update(source_commit=PIN, publication='Owner approved commit and publication; README.md owns deployment state.',
                    reuse='Exact accepted source assets; HTML changes only declared relocation/backlink transforms. No source tree or image-generation runtime is a website dependency.')
    manifest['html_edits'] = {}
    records = manifest['files']
    records['index.html']['source'] = 'previews/model-risk-local-art/index.html'
    records['assets/site-density.css'] = {'source': 'assets/site-density.css'}
    records['visual-first.css'] = {'source': 'previews/model-risk-visual/styles.css'}
    records['local-art.css'] = {'source': 'previews/model-risk-local-art/styles.css'}
    source_html = blob(records['index.html']['source']).decode()
    images = sorted(set(re.findall(r'src="(Assets/generated-v1/[^\"]+\.webp)"', source_html)))
    assert len(images) == 12
    for source_name in images:
        name = source_name.replace('Assets/', 'assets/', 1)
        records[name] = {'source': 'previews/model-risk-local-art/' + source_name}
    for name, record in records.items():
        data = blob(record['source'])
        record['source_sha256'] = digest(data)
        if name in ('index.html', 'car.html'):
            text = data.decode()
            edits = []
            # Relocate the preview's own styles before introducing the canonical styles.css URL.
            refs = sorted(set(re.findall(r'(?:href|src)="([^\"]+)"', text)), key=lambda ref: (ref != 'styles.css', ref))
            for ref in refs:
                destination = None
                if name == 'index.html':
                    if ref == 'styles.css': destination = 'local-art.css'
                    elif ref == '../model-risk-visual/styles.css': destination = 'visual-first.css'
                    elif ref.startswith('Assets/generated-v1/'): destination = ref.replace('Assets/', 'assets/', 1)
                    elif ref.startswith('../../three/'):
                        destination = posixpath.normpath(ref[len('../../three/'):])
                        if destination.startswith('../'): destination = destination[3:]
                else:
                    if ref.startswith('../assets/'): destination = ref[3:]
                    elif ref == '../styles.css': destination = 'styles.css'
                if destination and destination != ref:
                    # Whole quoted values prevent a prefix rewrite from touching another URL.
                    old, new = '="' + ref + '"', '="' + destination + '"'
                    count = text.count(old)
                    assert count
                    text = text.replace(old, new)
                    edits.append({'old': old, 'new': new, 'count': count})
            old = '<a href="#main">'
            new = '<a class="portfolio-return" href="../#ai-and-audit">\u2190 Back to portfolio</a>' + old
            assert text.count(old) == 1
            text = text.replace(old, new)
            edits.append({'old': old, 'new': new, 'count': 1})
            restored = text
            for edit in reversed(edits):
                assert restored.count(edit['new']) == edit['count'], (name, edit)
                restored = restored.replace(edit['new'], edit['old'])
            assert restored.encode() == data
            manifest['html_edits'][name] = edits
            data = text.encode()
        target = ROOT / 'model-risk' / name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
        record['sha256'] = digest(data)
    # Publish only selected illustrative images and minimal provenance, not native logs/prompts.
    art = {'model': 'OpenMOSS-Team/MOSS-Image-SFT BF16', 'runtime': 'mflux 0.24.0',
           'processing': 'Local generation; deterministic transparent WebP export.',
           'source_commit': PIN, 'native_size': [512, 512], 'export_size': [384, 384],
           'steps': 50, 'guidance': 3,
           'rights': 'Local model card declares Apache-2.0. No model weights distributed. Model licensing is not an output-rights warranty; original conceptual objects, no source photo, brand or third-party artwork copied.',
           'meaning': 'Illustrative objects only. Labels, explanations and relationships are HTML, not generated evidence.',
           'files': {name.replace('Assets/', 'assets/', 1): records[name.replace('Assets/', 'assets/', 1)] for name in images}}
    (ROOT / 'model-risk/image-provenance.json').write_text(json.dumps(art, indent=2) + '\n')
    (ROOT / 'model-risk/provenance.json').write_text(json.dumps(manifest, indent=2) + '\n')
    EVIDENCE.mkdir(parents=True, exist_ok=True)
    candidate = {'baseline': BASE, 'source_commit': PIN, 'checkpoint_density_branch': 'draft/site-density-2026-12-01',
                 'publication_scope': 'Existing Model Risk main/car URLs, selected local-art and density assets only. Other websites/density revision excluded.',
                 'pages_binding': {'build_type': 'legacy', 'source': {'branch': 'main', 'path': '/'}},
                 'files': {'model-risk/' + name: rec['sha256'] for name, rec in records.items()},
                 'source_evidence': 'ai-car-explainer@' + PIN + ':docs/evidence/local-generated-graphics/verification.json',
                 'source_checks_reused': 'Eight source contracts, eight layout/theme states, image inspection and interaction/fallback records, preserved by exact asset identity and reversible HTML relocation.',
                 'limits': ['No new inference, dependencies, shared skill changes or Pages settings.', 'No Safari/physical-device qualification; uniform 0.8 rendering includes small labels.']}
    candidate['files']['model-risk/image-provenance.json'] = digest((ROOT / 'model-risk/image-provenance.json').read_bytes())
    (EVIDENCE / 'candidate.json').write_text(json.dumps(candidate, indent=2) + '\n')
    print('Packaged', len(candidate['files']), 'files from', PIN, 'with reversible HTML relocation.')


if __name__ == '__main__':
    main()
