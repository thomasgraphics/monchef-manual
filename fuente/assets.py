import json, os, subprocess, zipfile, struct, glob, shutil
from fontTools.ttLib import TTFont
SITE = '/home/claude/site'
D = f'{SITE}/descargas'
d = json.load(open('/home/claude/build/data.json'))
C = dict(rojo='#CE294A', vino='#4D272D', verde='#B9D096', arroz='#DAAF7B', cacao='#1C060A', crema='#F8EFE5', blanco='#FFFFFF')
SCHEMES = {
    'color':  dict(l=C['rojo'], b=C['vino'], g=C['arroz'], bg=C['crema']),
    'blanco': dict(l=C['blanco'], b=C['blanco'], g=C['blanco'], bg=C['rojo']),
    'rojo':   dict(l=C['rojo'], b=C['rojo'], g=C['rojo'], bg=C['crema']),
    'vino':   dict(l=C['vino'], b=C['vino'], g=C['vino'], bg=C['crema']),
    'cacao':  dict(l=C['cacao'], b=C['cacao'], g=C['cacao'], bg=C['blanco']),
}
MARKS = {'principal': 'principal', 'secundaria': 'secundaria', 'icono1': 'icono-1', 'icono2': 'icono-2', 'icono3': 'icono-3'}

def logo_svg(g, sc, pad=0, bg=None):
    W, H = g['w'] + 2 * pad, g['h'] + 2 * pad
    ps = ''.join(f'<path d="{p["d"]}" fill="{sc[p["r"]]}"{" fill-rule=\"evenodd\"" if p["eo"] else ""}/>' for p in g['parts'])
    bgr = f'<rect x="{-pad}" y="{-pad}" width="{W}" height="{H}" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-pad} {-pad} {W:.2f} {H:.2f}" width="{W:.2f}" height="{H:.2f}">{bgr}{ps}</svg>'

def sh(*a): subprocess.run(a, check=True)

manifest = {}
for key, slug in MARKS.items():
    g = d['logos'][key]
    out = f'{D}/logos/{slug}'; os.makedirs(out, exist_ok=True)
    for sk, sc in SCHEMES.items():
        base = f'{out}/monchef_{slug}_{sk}'
        open(base + '.svg', 'w').write(logo_svg(g, sc))
        sh('rsvg-convert', '-f', 'pdf', base + '.svg', '-o', base + '.pdf')
        sh('rsvg-convert', '-w', '2400', base + '.svg', '-o', base + '.png')
        pad = max(g['w'], g['h']) * 0.18
        open('/tmp/jpg.svg', 'w').write(logo_svg(g, sc, pad, sc['bg']))
        sh('rsvg-convert', '-w', '2400', '/tmp/jpg.svg', '-o', '/tmp/jpg.png')
        sh('ffmpeg', '-loglevel', 'error', '-y', '-i', '/tmp/jpg.png', '-q:v', '2', base + '.jpg')

# ---------- pattern tiles ----------
P = d['pattern']; G = P['grid']
TW, TH = G['colW'] * 2, G['rowH'] * 2
PAT = {
    'arroz': dict(bg=C['arroz'], m=C['rojo'], c=C['verde']),
    'rojo':  dict(bg=C['rojo'], m=C['blanco'], c=C['verde']),
    'vino':  dict(bg=C['vino'], m=C['rojo'], c=C['arroz']),
    'crema': dict(bg=C['crema'], m=C['vino'], c=C['verde']),
}
def motif(k, x, y, col):
    m = P[k]
    return f'<g transform="translate({x + m["x"]:.2f} {y + m["y"]:.2f})">' + ''.join(
        f'<path d="{p["d"]}" fill="{col}"{" fill-rule=\"evenodd\"" if p["eo"] else ""}/>' for p in m['parts']) + '</g>'
def pattern_tile(sc):
    out = []
    for r in range(-1, 3):
        y = (r // 2) * TH + (G['row1'] if r % 2 else 0)
        yc = (r // 2) * TH + (G['row1'] if r % 2 else 0) + G['cy']
        for c in range(-1, 4):
            x = c * G['colW'] + (G['rowOffX'] if r % 2 else 0)
            typ = 'B' if (c + r) % 2 == 0 else 'A'
            out.append(motif(typ, x, y, sc['m']))
            cx = c * G['colW'] + (G['rowOffX'] + G['c1x'] - G['rowOffX'] if r % 2 else G['cx'])
            out.append(motif('C', cx, yc, sc['c']))
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {TW} {TH}" width="{TW}" height="{TH}"><rect width="{TW}" height="{TH}" fill="{sc["bg"]}"/>{"".join(out)}</svg>'
os.makedirs(f'{D}/patron', exist_ok=True)
for k, sc in PAT.items():
    base = f'{D}/patron/monchef_patron_{k}'
    open(base + '.svg', 'w').write(pattern_tile(sc))
    sh('rsvg-convert', '-w', '2574', base + '.svg', '-o', base + '.png')

# ---------- palette ----------
os.makedirs(f'{D}/paleta', exist_ok=True)
PAL = [
    ('Rojo Monchef', 'primario', '#CE294A', (206, 41, 74), (13, 94, 59, 3)),
    ('Vino', 'primario', '#4D272D', (77, 39, 45), (45, 76, 52, 66)),
    ('Verde hoja', 'primario', '#B9D096', (185, 208, 150), (34, 5, 51, 0)),
    ('Arroz tostado', 'secundario', '#DAAF7B', (218, 175, 123), (14, 32, 55, 3)),
    ('Cacao', 'secundario', '#1C060A', (28, 6, 10), (68, 83, 58, 90)),
]
slug = lambda n: n.lower().replace(' ', '-')
css = ':root {\n' + ''.join(f'  --mc-{slug(n)}: {h}; /* {t} · RGB {r[0]} {r[1]} {r[2]} · CMYK {c[0]} {c[1]} {c[2]} {c[3]} */\n' for n, t, h, r, c in PAL) + \
      "  --mc-font-titulo: 'Mosean', 'Montserrat', sans-serif;\n  --mc-font-texto: 'Montserrat', system-ui, sans-serif;\n}\n"
open(f'{D}/paleta/monchef_paleta.css', 'w').write(css)
json.dump([dict(nombre=n, grupo=t, hex=h, rgb=r, cmyk=c) for n, t, h, r, c in PAL], open(f'{D}/paleta/monchef_paleta.json', 'w'), ensure_ascii=False, indent=2)
tokens = {'color': {'primario': {}, 'secundario': {}}, 'font': {
    'titulo': {'$type': 'fontFamily', '$value': ['Mosean', 'Montserrat', 'sans-serif']},
    'texto': {'$type': 'fontFamily', '$value': ['Montserrat', 'sans-serif']}}}
for n, t, h, r, c in PAL:
    tokens['color'][t][slug(n)] = {'$type': 'color', '$value': h, '$description': f'RGB {r[0]},{r[1]},{r[2]} · CMYK {c[0]},{c[1]},{c[2]},{c[3]}'}
json.dump(tokens, open(f'{D}/paleta/monchef_tokens.json', 'w'), ensure_ascii=False, indent=2)
# ASE
def ase_str(s):
    s += '\0'; return struct.pack('>H', len(s)) + s.encode('utf-16-be')
blocks = b''
gname = ase_str('Monchef')
blocks += struct.pack('>HI', 0xC001, len(gname)) + gname
for n, t, h, r, c in PAL:
    body = ase_str(n) + b'RGB ' + struct.pack('>fff', *[v / 255 for v in r]) + struct.pack('>H', 0)
    blocks += struct.pack('>HI', 0x0001, len(body)) + body
blocks += struct.pack('>HI', 0xC002, 0)
open(f'{D}/paleta/monchef_paleta.ase', 'wb').write(b'ASEF' + struct.pack('>HHI', 1, 0, len(PAL) + 2) + blocks)

# ---------- fonts ----------
os.makedirs(f'{D}/tipografias', exist_ok=True)
FS = '/home/claude/npmtmp/fontsource-montserrat-5.3.0/package/files'
names = {100: 'Thin', 200: 'ExtraLight', 300: 'Light', 400: 'Regular', 500: 'Medium', 600: 'SemiBold', 700: 'Bold', 800: 'ExtraBold', 900: 'Black'}
LEEME_F = '''MONCHEF · TIPOGRAFÍAS

Montserrat (texto) — 18 estilos, TTF. Licencia SIL Open Font License 1.1 (OFL.txt).
Juego de caracteres latino: cubre español completo (ñ, tildes, ¿¡).

Mosean (títulos) — NO incluida. Es una fuente de Perfectype con licencia propia:
adquiere la licencia con el autor antes de instalarla en equipos o usarla en producción.
'''
with zipfile.ZipFile(f'{D}/tipografias/monchef_tipografias.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    for w, nm in names.items():
        for st in ('normal', 'italic'):
            f = TTFont(f'{FS}/montserrat-latin-{w}-{st}.woff2'); f.flavor = None
            tag = nm if st == 'normal' else ('Italic' if w == 400 else nm + 'Italic')
            p = f'/tmp/Montserrat-{tag}.ttf'; f.save(p)
            z.write(p, f'monchef_tipografias/Montserrat/Montserrat-{tag}.ttf')
    z.writestr('monchef_tipografias/Montserrat/OFL.txt', open('/home/claude/npmtmp/fontsource-montserrat-5.3.0/package/LICENSE').read())
    z.writestr('monchef_tipografias/LEEME.txt', LEEME_F)
print('ok')
