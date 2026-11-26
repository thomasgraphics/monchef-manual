import pymupdf as fitz, json, sys
doc=fitz.open('/home/claude/src/monchef.pdf')
def hexc(f): return '#%02X%02X%02X'%tuple(round(x*255) for x in f)
def f2(v): 
    s=('%.2f'%v).rstrip('0').rstrip('.'); return '0' if s=='-0' else s
def path_d(dd,ox,oy):
    d=[];cur=None
    for it in dd['items']:
        k=it[0]
        if k=='re':
            r=it[1]; d.append(f"M{f2(r.x0-ox)} {f2(r.y0-oy)}H{f2(r.x1-ox)}V{f2(r.y1-oy)}H{f2(r.x0-ox)}Z"); cur=None; continue
        if k=='qu':
            q=it[1]; pts=[q.ul,q.ur,q.lr,q.ll]; d.append('M'+' L'.join(f"{f2(p.x-ox)} {f2(p.y-oy)}" for p in pts)+'Z'); cur=None; continue
        p0=it[1]
        if cur is None or abs(cur.x-p0.x)>1e-3 or abs(cur.y-p0.y)>1e-3:
            if d and cur is not None and dd.get('closePath'): d.append('Z')
            d.append(f"M{f2(p0.x-ox)} {f2(p0.y-oy)}")
        if k=='l': p=it[2]; d.append(f"L{f2(p.x-ox)} {f2(p.y-oy)}"); cur=p
        elif k=='c': c1,c2,p=it[2],it[3],it[4]; d.append(f"C{f2(c1.x-ox)} {f2(c1.y-oy)} {f2(c2.x-ox)} {f2(c2.y-oy)} {f2(p.x-ox)} {f2(p.y-oy)}"); cur=p
    if dd.get('closePath'): d.append('Z')
    return ''.join(d)
def grab(page, idxs, pad=0):
    dr=doc[page].get_drawings(); sel=[dr[i] for i in idxs]
    r=fitz.Rect(sel[0]['rect'])
    for s in sel[1:]: r|=s['rect']
    ox,oy=r.x0-pad,r.y0-pad
    parts=[]
    for s in sel:
        r2=s['rect'];parts.append({'d':path_d(s,ox,oy),'fill':hexc(s['fill']),'eo':bool(s.get('even_odd')),'b':[round(r2.x0-ox,1),round(r2.y0-oy,1),round(r2.x1-ox,1),round(r2.y1-oy,1)]})
    return {'w':round(r.width+2*pad,2),'h':round(r.height+2*pad,2),'parts':parts}
R=lambda a,b: list(range(a,b+1))
L={
 'imagotipo':grab(1,R(42,55)),
 'principal':grab(3,R(5,18)),
 'secundaria':grab(4,R(30,43)),
 'icono1':grab(5,R(24,33)),
 'icono2':grab(5,R(34,43)),
 'icono3':grab(5,R(44,59)),
}
json.dump(L,open('/home/claude/build/logos.json','w'))
def svg(g,fills=None):
    ps=''.join(f'<path d="{p["d"]}" fill="{(fills or {}).get(p["fill"],p["fill"])}"{" fill-rule=\"evenodd\"" if p["eo"] else ""}/>' for p in g['parts'])
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {g["w"]} {g["h"]}">{ps}</svg>'
import os; os.makedirs('/home/claude/build/check',exist_ok=True)
for k,g in L.items():
    open(f'/home/claude/build/check/{k}.svg','w').write(svg(g)); print(k,g['w'],g['h'],len(g['parts']))

# ---- pattern motifs, origin-anchored ----
def grab_o(page, idxs, ox, oy):
    dr=doc[page].get_drawings(); sel=[dr[i] for i in idxs]
    r=fitz.Rect(sel[0]['rect'])
    for s in sel[1:]: r|=s['rect']
    return {'x':round(r.x0-ox,2),'y':round(r.y0-oy,2),'w':round(r.width,2),'h':round(r.height,2),
            'parts':[{'d':path_d(s,r.x0,r.y0),'eo':bool(s.get('even_odd')),'fill':hexc(s['fill'])} for s in sel]}
P={'A':grab_o(2,R(1,10),709,-47),'B':grab_o(2,R(25,40),66,-47),'C':grab_o(2,R(11,17),356,-4),
   'grid':{'colW':643.5,'rowH':227.5,'row1':216,'rowOffX':310,'cx':290,'cy':43,'c1x':-43}}
json.dump(P,open('/home/claude/build/pattern.json','w'))
T=grab(12,R(54,69)); json.dump(T,open('/home/claude/build/tg.json','w'))
open('/home/claude/build/check/tg.svg','w').write(svg(T))
print(P['A']['x'],P['A']['y'],P['B']['x'],P['B']['y'],P['C'], T['w'],T['h'])
