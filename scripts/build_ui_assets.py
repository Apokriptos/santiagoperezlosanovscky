"""Build canonical UI metadata, vector fallbacks, and standalone asset review."""
from pathlib import Path
import json
from html import escape

ROOT = Path(__file__).resolve().parents[1]
roles = {
 'technical-game-design': ('Technical Game Design', '<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M7.1 5.2h9.8c2.5 0 4.2 1.8 4.8 4.4l1.1 6.1c.5 2.8-2.1 4.3-4.1 2.4l-3.2-3H8.5l-3.2 3c-2 1.9-4.6.4-4.1-2.4l1.1-6.1c.5-2.6 2.3-4.4 4.8-4.4Zm-.9 3.2v2.1H4.1v2h2.1v2.1h2v-2.1h2.1v-2H8.2V8.4Zm10.3.1a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6Zm2.9 3a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6Z"/>'),
 'level-design': ('Level Design', '<g fill="none" stroke-width="1.9" stroke-linejoin="miter" stroke-linecap="square"><path d="M3 12.5 9 9l6 3.5v6L9 22l-6-3.5v-6Zm0 0L9 16l6-3.5M9 16v6"/><path d="M9 9V5.5L15 2l6 3.5v6L15 15v-2.5M9 5.5 15 9l6-3.5M15 9v3.5"/></g><path d="m9 5.5 6-3.5 6 3.5-6 3.5Z" fill="currentColor" stroke="none"/>'),
 'gameplay-development': ('Gameplay Development', '<path fill="none" stroke-linecap="square" stroke-linejoin="miter" d="m7.4 5.5-5.2 6.5 5.2 6.5m9.2-13 5.2 6.5-5.2 6.5"/><path fill="currentColor" stroke="none" d="M13.4 4.5 8.9 12h3.4l-1.7 7.5 5.1-8.8h-3.6l1.3-6.2Z"/>'),
 'creative-leadership': ('Creative Leadership', '<path d="M9.5 2.4a10 10 0 0 0-7.1 7.1m0 5a10 10 0 0 0 7.1 7.1m5 0a10 10 0 0 0 7.1-7.1m0-5a10 10 0 0 0-7.1-7.1" stroke-width="2.25" stroke-linecap="square"/><path fill="currentColor" fill-rule="evenodd" stroke="none" d="m17.8 6.2-3.6 8-8 3.6 3.6-8 8-3.6ZM12 10.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z"/>'),
 'technical-animation': ('Technical Animation', '<g stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="m4.2 7.5 5 2.7 5.1-3 4.5 1.3M9.2 10.2l1.2 4.3 5.6 2.8 2.2 3.1m-7.8-5.9-4.7 3.1-2.7 3.2"/></g><g fill="currentColor" stroke="none"><circle cx="9.4" cy="5.2" r="2.6"/><circle cx="4.2" cy="7.5" r="1.5"/><circle cx="9.2" cy="10.2" r="1.6"/><circle cx="10.4" cy="14.5" r="1.65"/><circle cx="16" cy="17.3" r="1.45"/><circle cx="5.7" cy="17.6" r="1.45"/><path d="m19.2 5.7 2.8 2.8-2.8 2.8-2.8-2.8Z"/></g>'),
 'product-ownership': ('Product Ownership', '<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M8.2 2.8h7.6l.8 2H21V22H3V4.8h4.4l.8-2ZM5.3 7.1v12.6h13.4V7.1h-3.6l-.8-2H9.7l-.8 2H5.3Z"/><path d="m7.1 10.3 1.2 1.2 2-2.3m-3.2 6.6 1.2 1.2 2-2.3m2.6-4.3H17m-4.1 5.5H17" stroke-width="1.85" stroke-linecap="square" stroke-linejoin="miter"/>'),
}
role_pngs = {
 'technical-game-design': 'gamedesign.png', 'level-design': 'leveldesign.png',
 'gameplay-development': 'dev.png', 'creative-leadership': 'leadership.png',
 'technical-animation': 'animation.png', 'product-ownership': 'productowner.png',
}
# Arrow/download/info/folder paths normalize the existing projectIcon vocabulary.
# Navigation aliases share the same files rather than creating duplicate glyphs.
actions = {
 'arrow-right': ('Arrow right / Next', '<path d="M4 12h16m-6-6 6 6-6 6"/>'),
 'arrow-left': ('Arrow left / Previous', '<path d="M20 12H4m6-6-6 6 6 6"/>'),
 'play': ('Play', '<path d="m7 4 13 8-13 8Z" fill="currentColor" stroke="none"/>'),
 'download': ('Download', '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>'),
 'external-link': ('External link', '<path d="M14 3h7v7M21 3 10 14M10 4H4v16h16v-6"/>'),
 'info': ('Information', '<path d="M12 11v6m0-11v1M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0"/>'),
 'folder': ('Folder / generic provider destination', '<path d="M3 7V4h6l3 3h9v13H3Z"/>'),
}

def svg(body, role=False):
    color = ' color="#fff9ed"' if role else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"{color}>{body}</svg>\n'

entries = []
for family, collection in [('roles', roles), ('actions', actions)]:
    for key, (label, body) in collection.items():
        prefix = 'ui_role_icon_' if family == 'roles' else 'ui_action_'
        path = ROOT / 'assets/ui' / family / f'{prefix}{key}.svg'
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(svg(body, family == 'roles'), encoding='utf-8')
        if family == 'roles':
            png = ROOT / 'assets/ui/icons' / role_pngs[key]
            png_bytes = png.read_bytes()
            if png_bytes[:8] != b'\x89PNG\r\n\x1a\n':
                raise ValueError(f'Invalid role PNG: {png}')
            entries.append({'id': key, 'family': family, 'label': label, 'path': png.relative_to(ROOT).as_posix(), 'format': 'png', 'width': 512, 'height': 512, 'legacyVectorPath': path.relative_to(ROOT).as_posix()})
        else:
            entries.append({'id': key, 'family': family, 'label': label, 'path': path.relative_to(ROOT).as_posix(), 'viewBox': '0 0 24 24'})
index = {'version': 2, 'viewBox': '0 0 24 24', 'strokeWidth': 2.25, 'entries': entries,
         'aliases': {'previous': 'arrow-left', 'next': 'arrow-right', 'controller': 'technical-game-design', 'gamepad': 'technical-game-design'},
         'usage': 'Role PNGs use alpha masks, preserving the host color. Role SVGs are retained as legacy vectors. Action SVGs retain the 24-unit viewBox.'}
(ROOT / 'assets/ui/asset-index.json').write_text(json.dumps(index, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
role_cards = []
for key, (label, body) in roles.items():
    file = role_pngs[key]
    sizes = ''.join(f'<div class="sample"><span class="plate" style="--size:{size}px"><span class="role-mask" style="--glyph:url(../assets/ui/icons/{file})"></span></span><small>{size}px</small></div>' for size in [16,24,32,48,64])
    role_cards.append(f'<article><h2>{escape(label)}</h2><div class="sizes">{sizes}</div><code>{escape(file)}</code></article>')
action_cards = []
for key, (label, body) in actions.items():
    samples = ''.join(f'<div class="sample"><span class="action-plate {theme}" style="--size:{size}px">{svg(body)}</span><small>{size}px</small></div>' for theme,size in [('ink',16),('ink',24),('paper',32),('red',48)])
    action_cards.append(f'<article><h2>{escape(label)}</h2><div class="sizes">{samples}</div><code>ui_action_{key}.svg</code></article>')
html = '''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Reusable UI icon pack — review sheet</title>
<style>
:root {color-scheme:light;--paper:#fff9ed;--ink:#191918;--red:#bc1118}*{box-sizing:border-box}body{margin:0;padding:32px;background:#f1eadc;color:var(--ink);font:15px/1.5 Arial,sans-serif}main{max-width:1400px;margin:auto}header{border-bottom:3px solid var(--ink);padding-bottom:18px;margin-bottom:24px}h1{font-size:30px;margin:0 0 8px}header p{margin:4px 0}.flag{display:inline-block;background:var(--ink);color:var(--paper);padding:3px 9px;font-size:12px;font-weight:700;letter-spacing:.08em}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin:16px 0 28px}article{border:1px solid #b1a48f;background:var(--paper);padding:18px;min-width:0}h2{font-size:16px;margin:0 0 14px}.sizes{display:flex;align-items:center;justify-content:space-between;gap:10px}.sample{display:flex;flex-direction:column;align-items:center;gap:6px}.plate,.action-plate{display:grid;place-items:center;width:calc(var(--size) + 16px);height:calc(var(--size) + 16px);background:var(--ink);color:var(--paper)}svg{display:block;width:var(--size);height:var(--size)}.role-mask{display:block;width:var(--size);height:var(--size);background:currentColor;mask:var(--glyph) center/contain no-repeat}.paper{background:#eee4d2;color:var(--ink)}.red{background:var(--red);color:var(--paper)}code{display:block;margin-top:16px;font-size:10px;overflow-wrap:anywhere;color:#5b5144}small{font-size:10px}h3{margin:28px 0 8px;font-size:20px}aside{padding:18px;border-left:4px solid var(--red);background:var(--paper)}p{max-width:95ch}@media(max-width:900px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:600px){body{padding:16px}.grid{grid-template-columns:1fr}}
</style><main><header><span class="flag">ASSET PASS 01 · REVIEW ONLY</span><h1>Reusable role and action icons</h1><p>Six supplied role PNGs · seven action SVGs · role vectors retained</p><p>Standalone asset review. No portfolio screen, route, hierarchy or professional content has been implemented or changed.</p></header>
<h3 id="role-icons">Role icons · cream on black · 16 / 24 / 32 / 48 / 64px</h3><section class="grid">ROLE_CARDS</section>
<h3 id="action-icons">Functional icons · currentColor on ink, paper and red</h3><section class="grid">ACTION_CARDS</section>
<aside><strong>Reuse rules</strong><p>Previous = arrow-left. Next = arrow-right. Controller/gamepad = Technical Game Design glyph with the host color. Folder is a neutral destination glyph, not a provider logo. Role PNGs are used as alpha masks.</p><p>All panels, plates, buttons, markers, slash shapes and simple halftone patterns remain component geometry. No additional decorative vector asset is justified in this pass.</p></aside></main></html>'''.replace('ROLE_CARDS',''.join(role_cards)).replace('ACTION_CARDS',''.join(action_cards))
(ROOT / 'docs/ui-asset-preview.html').write_text(html + '\n', encoding='utf-8')
# Runtime lookup is generated from the same index. SVG geometry stays in its files.
runtime = "// Generated by scripts/build_ui_assets.py from assets/ui/asset-index.json.\n"
runtime += "import { escape } from './html.js';\n"
runtime += "export const iconAssets = Object.freeze(" + json.dumps({e['id']:e['path'] for e in entries},indent=2) + ");\n"
runtime += "const roleIconIds = new Set(" + json.dumps(list(roles)) + ");\n"
runtime += "export const iconAliases = Object.freeze(" + json.dumps(index['aliases'],indent=2) + ");\n"
runtime += r'''const assetRoot = new URL('../', import.meta.url);
export function iconAsset(name) {
  const id = String(name).replace(/^(ui_role_icon_|ui_action_)/,'').replace(/\.svg$/,'');
  const key = iconAliases[id] || id;
  if (!Object.hasOwn(iconAssets,key)) throw new RangeError('Unknown UI icon: '+name);
  return new URL(iconAssets[key],assetRoot).href;
}
export function icon(name, { className = '' } = {}) {
  return `<span class="ui-icon ${escape(className)}" style="--ui-icon-url:url(&quot;${escape(iconAsset(name))}&quot;)" aria-hidden="true"></span>`;
}
export function hasRoleIcon(roleId) { return roleIconIds.has(roleId); }
export function roleIcon(roleId, options = {}) {
  if (!hasRoleIcon(roleId)) throw new RangeError('Unknown role icon: '+roleId);
  return icon(roleId,{className:'ui-role-icon '+(options.className || '')});
}
'''
(ROOT/'src/ui-icons.js').write_text(runtime,encoding='utf-8')
print(f'Built {len(entries)} canonical icon entries, vector fallbacks, review sheet and runtime lookup')

if __name__ == '__main__':
    pass
