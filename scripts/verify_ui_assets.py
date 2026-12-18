"""Validate canonical icon assets without changing the portfolio application."""
from pathlib import Path
import json, hashlib, struct, xml.etree.ElementTree as ET
root = Path(__file__).resolve().parents[1]
index = json.loads((root/'assets/ui/asset-index.json').read_text(encoding='utf-8'))
required_roles = {'technical-game-design','level-design','gameplay-development','creative-leadership','technical-animation','product-ownership'}
assert {entry['id'] for entry in index['entries'] if entry['family']=='roles'} == required_roles
assert len(index['entries']) == 13
allowed = {'svg','path','circle','rect','g'}
seen = set()
for entry in index['entries']:
    path = root / entry['path']
    if entry['family']=='roles':
        blob = path.read_bytes()
        assert blob[:8] == b'\x89PNG\r\n\x1a\n' and blob[12:16] == b'IHDR'
        assert struct.unpack('>II', blob[16:24]) == (entry['width'], entry['height']) == (512, 512)
        assert blob[25] in (4, 6) or b'tRNS' in blob, 'Role PNG must support alpha'
        assert entry['format'] == 'png' and path.parent == root/'assets/ui/icons'
        digest = hashlib.sha256(blob).hexdigest()
        assert digest not in seen, 'Duplicate role PNG'
        seen.add(digest)
        path = root / entry['legacyVectorPath']
    source = path.read_text(encoding='utf-8')
    assert len(source.encode('utf-8')) < 2048, entry['path']
    svg = ET.fromstring(source)
    assert svg.attrib['viewBox']=='0 0 24 24' and svg.attrib['stroke-width']=='2.25'
    assert svg.attrib['stroke']=='currentColor'
    assert 'width' not in svg.attrib and 'height' not in svg.attrib
    assert len(list(svg)) > 0
    for node in svg.iter():
        assert node.tag.split('}')[-1] in allowed, entry['path']
        assert not (node.text or '').strip(), 'No baked text'
        for key,value in node.attrib.items():
            assert not key.startswith('on') and not key.endswith('href')
            assert 'data:' not in value and 'url(' not in value
    digest=hashlib.sha256(source.encode()).hexdigest()
    assert digest not in seen, 'Do not duplicate SVGs under aliases'
    seen.add(digest)
assert index['aliases']['previous']=='arrow-left' and index['aliases']['next']=='arrow-right'
assert not list((root/'assets/ui').rglob('*previous*.svg'))
assert not list((root/'assets/ui').rglob('*next*.svg'))
print('Six transparent canonical PNGs and 13 action/legacy SVGs passed format and XML, viewBox, weight, currentColor, complexity, no-raster/text/script/external-resource and duplicate/alias checks.')
