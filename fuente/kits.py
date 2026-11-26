import os, zipfile, json, re
D='/home/claude/site/descargas'; K=f'{D}/kits'; os.makedirs(K,exist_ok=True)
LEEME='''MONCHEF · KIT DE MARCA
Manual de marca interactivo · V 1.0 · 2026
Marca y manual diseñados por ThomGraphics — thomgraphics.com

CARPETAS
  logos/        Marca principal, secundaria e íconos 1, 2 y 3
  patron/       Módulo repetible del patrón (SVG y PNG)
  paleta/       Paleta en ASE (Adobe), CSS, JSON y design tokens
  tipografias/  Montserrat (OFL). Mosean requiere licencia de Perfectype.
  intros/       Intros animadas MP4 de 5 s, 1080p, 16:9 y 9:16

FORMATOS
  SVG  Vectorial. Web, Figma, Illustrator.
  PDF  Vectorial. Imprenta y documentos.
  PNG  Fondo transparente, 2400 px.
  JPG  Con fondo de la paleta, 2400 px.

COLORES DE LOS LOGOS
  color   Rojo Monchef #CE294A · Vino #4D272D · Arroz tostado #DAAF7B (fondos claros)
  blanco  Para fondos rojo, vino o cacao
  rojo / vino / cacao  Versiones a una tinta

USO
  Principal: siempre que sea posible. Secundaria: publicidad y redes sociales.
  No cambiar colores, distribución ni tipografía; no deformar; no usar en baja resolución ni con efectos.
'''
def mk(name, folders):
    p=f'{K}/{name}.zip'
    with zipfile.ZipFile(p,'w',zipfile.ZIP_DEFLATED) as z:
        z.writestr(f'{name}/LEEME.txt',LEEME)
        for f in folders:
            for root,_,fs in os.walk(f'{D}/{f}'):
                for fn in sorted(fs):
                    full=os.path.join(root,fn)
                    z.write(full,f'{name}/'+os.path.relpath(full,D),compress_type=zipfile.ZIP_STORED if fn.endswith(('.mp4','.zip','.png','.jpg')) else zipfile.ZIP_DEFLATED)
    return os.path.getsize(p)
S={'logos':mk('monchef-kit-logos',['logos']),'intros':mk('monchef-kit-intros',['intros']),'completo':mk('monchef-kit-completo',['logos','patron','paleta','tipografias','intros'])}
a=open('/home/claude/site/assets/app.js').read()
a=re.sub(r'const SIZES = /\*SIZES\*/\{[^}]*\};','const SIZES = /*SIZES*/'+json.dumps(S)+';',a)
open('/home/claude/site/assets/app.js','w').write(a); print(S)
