import asyncio, base64, subprocess, os
from playwright.async_api import async_playwright
OUT='/home/claude/site/descargas/intros'; os.makedirs(OUT,exist_ok=True)
FPS=30; DUR=5.0
async def one(pg,id,bg,fmt):
    W,H=(1920,1080) if fmt=='16x9' else (1080,1920)
    out=f'{OUT}/monchef_intro_{id}_{bg}_{fmt}.mp4'
    ff=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate',str(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',out],stdin=subprocess.PIPE)
    for i in range(int(FPS*DUR)):
        u=await pg.evaluate(f"frame('{id}','{bg}',{i/FPS},{W},{H})")
        ff.stdin.write(base64.b64decode(u.split(',',1)[1]))
    ff.stdin.close(); ff.wait(); print(out, os.path.getsize(out)//1024,'KB',flush=True)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--allow-file-access-from-files'])
        pg=await b.new_page(); await pg.goto('file:///home/claude/site/_introtest.html')
        await pg.evaluate("()=>{window.frame=(id,bg,t,W,H)=>{const c=document.getElementById('c');if(c.width!==W||c.height!==H){c.width=W;c.height=H}const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);MCIntros.draw(x,W,H,t,id,bg);return c.toDataURL('image/jpeg',0.95)}}")
        for id in ['salteado','lluvia','patron']:
            for bg in ['verde','rojo']:
                for fmt in ['16x9','9x16']:
                    await one(pg,id,bg,fmt)
        await b.close()
asyncio.run(main())
