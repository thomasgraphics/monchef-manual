import asyncio, sys, json
from playwright.async_api import async_playwright
W=int(sys.argv[1]); H=int(sys.argv[2]); tag=sys.argv[3]; SHOTS=len(sys.argv)>4
MOB=W<700
AUDIT_JS=r"""
(sl)=>{
 const s=document.getElementById(sl), R=s.getBoundingClientRect(), cs=getComputedStyle(s);
 const box={l:R.left+parseFloat(cs.paddingLeft)-2,r:R.right-parseFloat(cs.paddingRight)+30,t:R.top+parseFloat(cs.paddingTop)-14,b:R.bottom-parseFloat(cs.paddingBottom)+4};
 const out=[],ov=[];
 const vis=e=>{const st=getComputedStyle(e);return st.visibility!=='hidden'&&st.display!=='none'&&+st.opacity>0.05};
 const skip=e=>e.closest('.ghost,canvas,.hero canvas,#exFig svg,.lab,.tt .w,.pat-stage svg,.app svg,.three canvas,.qz-fb,.us .vis>svg,.us .vis .fake,.us .vis img,.stage .lg');
 if(sl!=='inicio')for(const e of s.querySelectorAll('*')){ if(skip(e)||!vis(e))continue; const r=e.getBoundingClientRect(); if(r.width<2||r.height<2)continue;
   if(r.left<box.l-1||r.right>box.r+1||r.top<box.t-1||r.bottom>box.b+1){ if(!e.closest('[data-scroll]')) out.push((e.id||e.className||e.tagName).toString().slice(0,40)+` [${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.right)},${Math.round(r.bottom)}] box[${Math.round(box.l)},${Math.round(box.t)},${Math.round(box.r)},${Math.round(box.b)}]`) } }
 const txt=[...s.querySelectorAll('h1,h2,h3,h4,p,button,label,a,small,b,dt,dd,code,output,.badge,.lab,figcaption,.kick,span')].filter(e=>vis(e)&&!e.closest('.sr,.ghost,.qz-fb,[data-scroll]')&&e.getBoundingClientRect().width>2);
 for(let i=0;i<txt.length;i++)for(let j=i+1;j<txt.length;j++){const a=txt[i],b=txt[j]; if(a.contains(b)||b.contains(a))continue; const x=a.getBoundingClientRect(),y=b.getBoundingClientRect(); const ix=Math.min(x.right,y.right)-Math.max(x.left,y.left), iy=Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top); if(ix>3&&iy>3) ov.push(`${(a.id||a.tagName)}:"${a.textContent.trim().slice(0,22)}" ✕ ${(b.id||b.tagName)}:"${b.textContent.trim().slice(0,22)}" (${Math.round(ix)}x${Math.round(iy)})`)}
 // header overlap: content above header bottom
 const hb=document.getElementById('top').getBoundingClientRect().bottom; const first=[...s.querySelectorAll('.kick,.tt,.head')].map(e=>e.getBoundingClientRect().top).filter(Boolean); const hdr=first.length&&Math.min(...first)<hb&&sl!=='inicio'?['contenido bajo la barra superior']:[];
 return {out:out.slice(0,8),ov:ov.slice(0,8),hdr, h:Math.round(s.getBoundingClientRect().height)};
}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
        ctx=await b.new_context(viewport={'width':W,'height':H},has_touch=MOB,is_mobile=MOB)
        pg=await ctx.new_page(); errs=[]
        pg.on('pageerror',lambda e: errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
        await pg.route('**/three.min.js',lambda r: r.fulfill(path='/home/claude/build/three.min.js',content_type='application/javascript'))
        await pg.add_init_script("try{sessionStorage.setItem('mc-intro','1')}catch(e){}")
        await pg.goto('http://localhost:8765/index.html'); await pg.wait_for_timeout(1200)
        ids=await pg.evaluate("[...document.querySelectorAll('.slide')].map(s=>s.id)")
        rep={}
        # navegación con la perilla
        nav=[]
        if not MOB:
            await pg.mouse.move(W/2,H/2)
            for k in range(len(ids)-1):
                before=await pg.evaluate("Math.round(scrollY)")
                await pg.mouse.wheel(0,120); await pg.wait_for_timeout(1500)
                after=await pg.evaluate("[Math.round(scrollY), document.getElementById('count').textContent]")
                nav.append(after[1])
            rep['wheel']=nav
            await pg.keyboard.press('Home'); await pg.wait_for_timeout(1500)
        for i,sid in enumerate(ids):
            await pg.evaluate(f"scrollTo(0,document.getElementById('{sid}').offsetTop)"); await pg.wait_for_timeout(1900 if sid in('iconos','imagotipo') else 1300)
            if sid=='imagotipo': await pg.wait_for_timeout(2200)
            r=await pg.evaluate(AUDIT_JS,sid); rep[sid]=r
            if SHOTS: await pg.screenshot(path=f'/home/claude/test/audit/{tag}_{i+1:02d}_{sid}.png')
        rep['errors']=errs
        print(json.dumps(rep,ensure_ascii=False,indent=1))
        await b.close()
asyncio.run(main())
