import asyncio, sys, json, hashlib
from playwright.async_api import async_playwright
from PIL import Image, ImageChops
import io
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
        ctx=await b.new_context(viewport={'width':1440,'height':900},accept_downloads=True)
        pg=await ctx.new_page(); errs=[]; dls=[]
        pg.on('pageerror',lambda e: errs.append(str(e))); pg.on('download',lambda d: dls.append(d.suggested_filename))
        await pg.route('**/three.min.js',lambda r: r.fulfill(path='/home/claude/build/three.min.js',content_type='application/javascript'))
        await pg.add_init_script("try{sessionStorage.setItem('mc-intro','1')}catch(e){}")
        await pg.goto('http://localhost:8765/index.html'); await pg.wait_for_timeout(1200)
        ids=await pg.evaluate("[...document.querySelectorAll('.slide')].map(s=>s.id)")
        dead=[]; total=0
        for sid in ids:
            await pg.evaluate(f"scrollTo(0,document.getElementById('{sid}').offsetTop)"); await pg.wait_for_timeout(2600 if sid=='iconos' else 1500)
            n=await pg.evaluate(f"""(()=>{{const s=document.getElementById('{sid}');const els=[...s.querySelectorAll('button,input,textarea,a[href]')].filter(e=>{{const r=e.getBoundingClientRect();const st=getComputedStyle(e);return r.width>0&&r.height>0&&st.visibility!=='hidden'&&!e.disabled&&r.top>=0&&r.bottom<=innerHeight}});els.forEach((e,i)=>e.dataset.au=i);return els.length}})()""")
            for i in range(n):
                el=pg.locator(f'#{sid} [data-au="{i}"]')
                if await el.count()!=1: continue
                info=await el.evaluate("e=>({t:e.tagName,type:e.type||'',txt:(e.textContent||e.getAttribute('aria-label')||e.id||'').trim().slice(0,28),href:e.getAttribute('href')||'',id:e.id})")
                if info['href'].startswith('http'): continue
                total+=1
                sel=f'#{sid}'
                before_dom=await pg.evaluate(f"(()=>{{const s=document.querySelector('{sel}');return s.innerHTML.length+'|'+[...s.querySelectorAll('*')].map(e=>e.className.baseVal!==undefined?e.className.baseVal:e.className).join(',').length+'|'+s.innerHTML.slice(0,0)+[...s.querySelectorAll('[style]')].map(e=>e.getAttribute('style')).join(';')+[...s.querySelectorAll('.on,.fixed,:checked')].length+'|'+scrollY}})()")
                shot1=await pg.screenshot()
                ndl=len(dls)
                try:
                    if info['t']=='INPUT' and info['type']=='range':
                        await el.focus(); await pg.keyboard.press('ArrowRight'); await pg.keyboard.press('ArrowRight'); await pg.keyboard.press('ArrowRight')
                    elif info['t']=='TEXTAREA':
                        await el.click(); await pg.keyboard.type(' OK')
                    elif info['t']=='INPUT' and info['type']=='checkbox':
                        await el.click(force=True)
                    else:
                        await el.click(timeout=3000)
                except Exception as ex:
                    dead.append(f"{sid}: {info['txt']} (no clicable: {str(ex)[:60]})"); continue
                await pg.wait_for_timeout(900)
                after_dom=await pg.evaluate(f"(()=>{{const s=document.querySelector('{sel}');return s.innerHTML.length+'|'+[...s.querySelectorAll('*')].map(e=>e.className.baseVal!==undefined?e.className.baseVal:e.className).join(',').length+'|'+[...s.querySelectorAll('[style]')].map(e=>e.getAttribute('style')).join(';')+[...s.querySelectorAll('.on,.fixed,:checked')].length+'|'+scrollY}})()")
                toast=await pg.evaluate("document.getElementById('toast').classList.contains('on')||document.getElementById('carta').classList.contains('open')")
                shot2=await pg.screenshot()
                diff=ImageChops.difference(Image.open(io.BytesIO(shot1)).convert('L'),Image.open(io.BytesIO(shot2)).convert('L')).point(lambda v:255 if v>24 else 0).histogram()[255]
                changed = before_dom!=after_dom or toast or len(dls)>ndl or diff>800
                if not changed: dead.append(f"{sid}: {info['t']} «{info['txt']}» sin efecto (px {diff})")
                if await pg.evaluate("document.getElementById('carta').classList.contains('open')"):
                    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(700)
                cur=await pg.evaluate(f"Math.abs(scrollY-document.getElementById('{sid}').offsetTop)")
                if cur>5: await pg.evaluate(f"scrollTo(0,document.getElementById('{sid}').offsetTop)"); await pg.wait_for_timeout(1400)
        print(json.dumps({'probados':total,'sin_efecto':dead,'descargas':len(dls),'errores':errs},ensure_ascii=False,indent=1))
        await b.close()
asyncio.run(main())
