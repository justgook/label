"""Generate just the browser assets and the same catalogue used by the USB app."""
from pathlib import Path
import hashlib
import json
import shutil
import labels
import vectors

ROOT = Path(__file__).resolve().parent

def build():
    source, target = ROOT/'dist', ROOT/'_site'
    target.mkdir(exist_ok=True)
    assets = ('app.js', 'history.js', 'links.js', 'web.js', 'usb.js', 'brand.svg', 'ui.css')
    for name in assets:
        shutil.copyfile(source/name, target/name)
    html = (source/'index.html').read_text(encoding='utf-8')
    marker = '<script defer src="./app.js">'
    if html.count(marker) != 1:
        raise ValueError('Missing app entry point')
    html = html.replace(marker, '<script defer src="./usb.js"></script><script defer src="./web.js"></script>'+marker)
    html = html.replace('Labelbench — PT-P710BT', 'Labelbench — Hardware labels')
    data = dict(labels.catalogue(), ratios=vectors.RATIOS,
                paper={t:labels.paper_height(t) for t in labels.DOTS},
                icons={k:vectors.icon_svg(k) for k in vectors.SOURCES})
    (target/'catalogue.json').write_text(json.dumps(data, separators=(',',':')),encoding='utf-8')
    # Pages can cache JS independently from index.html. Use a new URL when an
    # asset changes, while keeping unchanged artwork in the browser cache.
    def versioned(name):
        version = hashlib.sha256((target/name).read_bytes()).hexdigest()[:16]
        return f'./{name}?v={version}'
    for name in assets:
        html = html.replace('./'+name, versioned(name))
    html = html.replace('<html ', f'<html data-catalogue="{versioned("catalogue.json")}" ', 1)
    (target/'index.html').write_text(html, encoding='utf-8')
    print(f"Built {len(data['parts'])} categories with {len(data['connectors'])} connector variants")

if __name__ == '__main__':
    build()
