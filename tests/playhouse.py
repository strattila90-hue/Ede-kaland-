# Játszóház: az autopilóta odavisz és megáll, a boltlapon a bowling, a labdafürdő és a trambulin elindul, és mindhárom végigjátszható (gépi koppintással).
# Elvárt: "HIBÁK 0", ERR [] (képek: tests/out/play_*.png)
import os,asyncio
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL='file://'+ROOT+'/index.html'
OUT=os.path.join(ROOT,'tests','out')+os.sep
os.makedirs(OUT,exist_ok=True)
from playwright.async_api import async_playwright
START="localStorage.setItem('cv-keys-seen','1');G.trip=newTrip();G.trip.vig={HU:1,AT:1,CZ:1,SI:1,HR:1};startLeg(%d);P.boarding=-1;P.walk=[];P.hide={};P.door=0;G.banner=0;P.evCD=99999;G.introSeen=true;P.chaseCD=1e9;ents=[];nextSpawn=1e12;"
# gépi játékos: bowlingnál középre céloz és közepes erővel dob, labdafürdőben a kért színt választja, trambulinon a landolás előtt koppint
BOT="""(()=>{const m=MG;if(!m)return 'kész';if(m.phase!=='play'){if(m.rt>40)K.enterP=true;return m.res;}
 if(m.type==='bowl'){if(m.st==='aim'&&Math.abs(m.ball.y-BW.y)<2&&m.ball.y>BW.y)K.enterP=true;if(m.st==='power'&&Math.abs(m.pow-0.7)<0.05)K.enterP=true;}
 else if(m.type==='pit'){if(m.t%10===0)K.num=m.tg+1;}
 else if(m.type==='tramp'){if(m.v<0&&m.h/Math.max(0.1,-m.v)<6&&m.t-m.tapT>14)K.enterP=true;}
 return '';})()"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**({'executable_path':'/opt/pw-browsers/chromium'} if os.path.exists('/opt/pw-browsers/chromium') else {}))
        ctx=await b.new_context(viewport={'width':852,'height':393},device_scale_factor=2);pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(e.stack))
        await pg.goto(URL);await pg.wait_for_function("window.LAZY_DONE",timeout=20000)
        bad=[]
        n=await pg.evaluate("(()=>{localStorage.setItem('cv-keys-seen','1');let n=0;for(let i=0;i<LEGS.length;i++){G.trip=newTrip();startLeg(i);n+=LEG.pois.filter(p=>p.type==='jatszo').length;}return n;})()")
        print('játszóházak a teljes úton:',n)
        if n<10:bad.append('kevés játszóház: %d'%n)
        # odavezetés autopilótával egy külföldi (német) játszóházhoz
        leg=await pg.evaluate("(()=>{for(let i=0;i<LEGS.length;i++){G.trip=newTrip();startLeg(i);if(LEG.pois.some(p=>p.type==='jatszo'&&poiCC(p)==='DE'))return i;}return -1;})()")
        await pg.evaluate(START%leg+"(()=>{const p=LEG.pois.find(p=>p.type==='jatszo'&&poiCC(p)==='DE');P.dist=stopTarget(p)-900;P.kmh=40;P.lane=1;P.y=LANE[1];startAuto(p);})()")
        try:await pg.wait_for_function("P.sub==='shop'",timeout=40000)
        except Exception:pass
        sub=await pg.evaluate("P.sub+'/'+(P.shop&&P.shop.type)");print('megállás:',sub)
        if sub!='shop/jatszo':bad.append('nem állt meg a játszóháznál: '+sub)
        await pg.evaluate("P.shop&&(P.shop.page=0)");await pg.wait_for_timeout(300);await pg.screenshot(path=OUT+'play_shop.png')
        mood0=await pg.evaluate("G.trip.mood=2")
        for i,(nm,k) in enumerate([('bowl',1),('pit',2),('tramp',3)]):
            await pg.evaluate("K.num=%d"%k);await pg.wait_for_timeout(300)
            t=await pg.evaluate("MG&&MG.type");print('indul:',nm,t)
            if t!=nm:bad.append('nem indult: '+nm);continue
            shot=False;res=''
            for j in range(1400):
                r=await pg.evaluate(BOT)
                if r=='kész':break
                if r:res=r
                if not shot and j==60:await pg.screenshot(path=OUT+'play_%s.png'%nm);shot=True
                await pg.wait_for_timeout(16)
            if await pg.evaluate("!!MG"):bad.append('nem ért véget: '+nm)
            msg=await pg.evaluate("P.shop&&P.shop.msg");print('  eredmény:',res,'| bolti üzenet:',msg)
            if not res:bad.append('nincs eredmény: '+nm)
        print('kedv:',await pg.evaluate("G.trip.mood"))
        await pg.evaluate("K.enterKey=true");await pg.wait_for_timeout(400)
        if await pg.evaluate("P.sub")!='drive':bad.append('nem indult tovább')
        print('HIBÁK',len(bad),bad);print('ERR',errs);await b.close()
asyncio.run(main())
