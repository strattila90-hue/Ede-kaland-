# Távoli megálló a GPS-ről: a térképen egy 10-25 km-re lévő megálló ikonjára kattintva Apa autopilótája odavisz és megáll; a haladási sáv jobb szélén látszik a cél.
# Elvárt: "HIBÁK 0", ERR [] (képek: tests/out/gpsstop_*.png)
import os,asyncio
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL='file://'+ROOT+'/index.html'
OUT=os.path.join(ROOT,'tests','out')+os.sep
os.makedirs(OUT,exist_ok=True)
from playwright.async_api import async_playwright
START="localStorage.setItem('cv-keys-seen','1');G.trip=newTrip();G.trip.vig={HU:1,AT:1,CZ:1,SI:1};startLeg(%d);P.boarding=-1;P.walk=[];P.hide={};P.door=0;G.banner=0;P.evCD=99999;G.introSeen=true;P.chaseCD=1e9;"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**({'executable_path':'/opt/pw-browsers/chromium'} if os.path.exists('/opt/pw-browsers/chromium') else {}))
        ctx=await b.new_context(viewport={'width':852,'height':393},device_scale_factor=2);pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(e.stack))
        await pg.goto(URL);await pg.wait_for_function("window.LAZY_DONE&&typeof openGPS==='function'",timeout=20000)
        bad=[]
        for leg in [1,4]:
            await pg.evaluate(START%leg+"P.dist=LEG.len*0.2;P.kmh=80;")
            await pg.wait_for_timeout(500)
            await pg.evaluate("openGPS()");await pg.wait_for_timeout(600)
            # nagyítás, amíg a 10-25 km-es megálló ikonja kirajzolódik
            tgt=None
            for _ in range(6):
                tgt=await pg.evaluate("""(()=>{const fk=pxToKm(LEG,P.dist+112);const h=(GV.hits||[]).filter(h=>{const d=pxToKm(LEG,h.p.x)-fk;return d>10&&d<25;})[0];
                  if(!h)return null;const r=$('gpsc').getBoundingClientRect();return {x:r.left+h.x,y:r.top+h.y,t:h.p.type,d:pxToKm(LEG,h.p.x)-fk,i:LEG.pois.indexOf(h.p)};})()""")
                if tgt:break
                await pg.evaluate("gpsZoomBtn(1/1.4)");await pg.wait_for_timeout(500)
            print(leg,'cél:',tgt)
            if not tgt:bad.append('%d: nincs 10-25 km-es megálló a térképen'%leg);continue
            await pg.screenshot(path=OUT+'gpsstop_map%d.png'%leg)
            await pg.mouse.click(tgt['x'],tgt['y']);await pg.wait_for_timeout(400)
            st=await pg.evaluate("[GV.open,!!P.auto,P.auto&&LEG.pois.indexOf(P.auto.p),G.paused]");print(' kattintás után (GPS nyitva, auto, poi, szünet):',st)
            if st[0] or not st[1] or st[2]!=tgt['i'] or st[3]:bad.append('%d: a kattintás nem állította be a megállást'%leg);continue
            await pg.wait_for_timeout(1500);await pg.screenshot(path=OUT+'gpsstop_drive%d.png'%leg)
            if await pg.evaluate("!upcoming().some(o=>o.sel)"):bad.append('%d: a haladási sávon nem látszik a cél'%leg)
            # gyorsítás: közel visszük, az autopilóta fejezze be
            await pg.evaluate("ents=[];nextSpawn=1e12;")
            await pg.evaluate("(()=>{const tx=P.auto.tx;let d=P.dist;while(kmBetween(LEG,d,tx)>1.2)d+=200;P.dist=d;for(const l of LEG.lights)l.passed=true;})()")
            try:await pg.wait_for_function("!P.auto",timeout=90000)
            except Exception:bad.append('%d: nem ért oda'%leg);continue
            await pg.wait_for_timeout(1500);r=await pg.evaluate("[P.sub,Math.round(P.kmh),G.state]");print(' megérkezés:',r)
            await pg.screenshot(path=OUT+'gpsstop_stop%d.png'%leg)
            if r[1]>2:bad.append('%d: nem állt meg'%leg)
        print('HIBÁK',len(bad));[print(' -',x) for x in bad]
        print('ERR',errs[:3]);await b.close()
asyncio.run(main())
