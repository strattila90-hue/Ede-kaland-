# Időgép: 88 km/h 5 mp -> krétakor (T-rex, borostyán, láva) -> 2126 (nano-szerviz, időkapu) -> vissza 2026-ba; autó dizájnok.
# Elvárt: "HIBÁK 0", ERR [] (képek: tests/out/time_*.png)
import os,asyncio
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL='file://'+ROOT+'/index.html'
OUT=os.path.join(ROOT,'tests','out')+os.sep
os.makedirs(OUT,exist_ok=True)
from playwright.async_api import async_playwright
CLR="ents=[];nextSpawn=1e12;P.evCD=99999;P.chaseCD=1e9;for(const l of LEG.lights)l.passed=true;"
START="localStorage.setItem('cv-keys-seen','1');G.trip=newTrip();G.trip.vig={HU:1,AT:1,CZ:1,SI:1};startLeg(%d);P.boarding=-1;P.walk=[];P.hide={};P.door=0;G.banner=0;P.evCD=99999;G.introSeen=true;"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**({'executable_path':'/opt/pw-browsers/chromium'} if os.path.exists('/opt/pw-browsers/chromium') else {}))
        ctx=await b.new_context(viewport={'width':852,'height':393},device_scale_factor=2);pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(e.stack))
        await pg.goto(URL);await pg.wait_for_function("window.LAZY_DONE&&typeof TM!=='undefined'",timeout=20000)
        bad=[]
        # 1) családi dizájnnal 100 km/h-n semmi sem történik
        await pg.evaluate(START%1+CLR+"DSG='family';P.dist=3000;P.kmh=100;P.cruise=100;")
        await pg.wait_for_timeout(6000)
        if await pg.evaluate("TM.era!=='now'||!!TM.fx"):bad.append('családi autóval is elindult')
        # 2) Kronosz: töltés, indulás
        print('állapot:',await pg.evaluate("[P.sub,P.kmh,TM.era,G.trip.hp]"))
        await pg.evaluate(CLR+"DSG='kronos';TM.armed=true;TM.hold=0;P.kmh=92;P.cruise=90;G.trip.hp=100;")
        await pg.wait_for_function("TM.hold>200",timeout=9000);await pg.screenshot(path=OUT+'time_charge.png')
        leg0=await pg.evaluate("P.dist")
        await pg.wait_for_function("TM.fx&&TM.fx.t>30",timeout=6000);await pg.screenshot(path=OUT+'time_jump.png')
        await pg.wait_for_function("TM.fx&&TM.fx.t>70",timeout=4000);await pg.screenshot(path=OUT+'time_trails.png')
        await pg.wait_for_function("TM.fx&&TM.fx.tun&&TM.fx.t>170",timeout=4000);await pg.screenshot(path=OUT+'time_tunnel.png')
        await pg.wait_for_function("TM.era==='past'&&!TM.fx",timeout=6000)
        await pg.wait_for_timeout(1500);await pg.screenshot(path=OUT+'time_past.png')
        await pg.wait_for_timeout(5000)
        if await pg.evaluate("TM.era!=='past'||!!TM.fx"):bad.append('1 km előtt továbbugrott a múltból')
        # borostyán felvétele
        m0=await pg.evaluate("G.trip.money")
        await pg.evaluate("const a=TM.ents.find(e=>e.k==='amber');P.lane=a.lane;P.y=LANE[a.lane];P.dist=a.x-150;P.cruise=60;P.kmh=60;")
        await pg.wait_for_timeout(2500)
        if await pg.evaluate("G.trip.money")<=m0:bad.append('nem lehetett borostyánt felvenni')
        # T-rex: lassan harap
        await pg.evaluate("P.dist=0.82*TM_PXK;P.kmh=40;P.cruise=40;")
        await pg.wait_for_function("TM.rex&&TM.rex.x>P.dist-260",timeout=12000);await pg.screenshot(path=OUT+'time_rex.png')
        await pg.wait_for_function("TM.rex&&TM.rex.bite>0",timeout=12000);await pg.screenshot(path=OUT+'time_bite.png')
        hp=await pg.evaluate("G.trip.hp");print('T-rex harapás után hp:',hp)
        if hp>=100:bad.append('a T-rex nem harapott')
        # 3) tovább a jövőbe
        await pg.evaluate("P.kmh=92;P.cruise=90;G.trip.hp=60;G.trip.fuel=10;")
        await pg.wait_for_function("TM.era==='future'&&!TM.fx",timeout=25000)
        await pg.wait_for_timeout(1200);await pg.screenshot(path=OUT+'time_future.png')
        await pg.evaluate("P.dist=TM.gateX-260;P.kmh=60;P.cruise=60;")
        await pg.wait_for_function("TM.svc",timeout=8000);await pg.screenshot(path=OUT+'time_gate.png')
        r=await pg.evaluate("[G.trip.hp,Math.round(G.trip.fuel)]");print('nano-szerviz után hp, benzin:',r)
        if r[0]!=100 or r[1]<55:bad.append('a nano-szerviz nem javított')
        # 4) időkapu: haza
        await pg.evaluate("P.dist=TM.portX-500;P.kmh=70;P.cruise=70;")
        await pg.wait_for_timeout(700);await pg.screenshot(path=OUT+'time_portal.png')
        await pg.wait_for_function("TM.era==='now'&&!TM.fx",timeout=12000)
        back=await pg.evaluate("[P.dist,TM.armed,!!PROF.tm.past,!!PROF.tm.future,ents.length]");print('vissza 2026-ban:',back,'indulás:',round(leg0))
        if abs(back[0]-leg0)>2500:bad.append('nem ugyanott folytatódott a szakasz')
        if back[1]:bad.append('hazatérés után élesítve maradt')
        if not(back[2] and back[3]):bad.append('nincs feljegyezve a múlt / jövő')
        await pg.wait_for_timeout(1500);await pg.screenshot(path=OUT+'time_home.png')
        # 5) dizájnok: szafari és lebegő
        names=await pg.evaluate("(()=>{const o=[];for(let i=0;i<4;i++){tmNextDesign();o.push(DSG);}return o;})()");print('dizájnok:',names)
        if not('safari' in names and 'hover' in names):bad.append('nem nyíltak meg az új dizájnok')
        await pg.evaluate(CLR+"DSG='safari';P.kmh=60;P.cruise=60");await pg.wait_for_timeout(800);await pg.screenshot(path=OUT+'time_safari.png')
        await pg.evaluate("DSG='hover';TM.armed=false");await pg.wait_for_timeout(800);await pg.screenshot(path=OUT+'time_hover.png')
        # mentés korszak közben: a szakaszbeli helyet menti
        await pg.evaluate(CLR+"DSG='kronos';TM.armed=true;P.kmh=95;P.cruise=90;G.trip.hp=100;")
        await pg.wait_for_function("TM.era==='past'&&!TM.fx",timeout=20000)
        await pg.evaluate("P.dist=500;save(P.dist)");sv=await pg.evaluate("[G.save.dist,TM.legDist]")
        if abs(sv[0]-sv[1])>1:bad.append('korszak közben rossz helyet mentett')
        # éjjel a jelenben
        await pg.evaluate(START%2+CLR+"LEGS[2].time='night';DSG='kronos';TM.armed=true;P.dist=2000;P.kmh=95;P.cruise=90;P.lightMode=2")
        await pg.wait_for_function("TM.fx&&TM.fx.t>35",timeout=9000);await pg.screenshot(path=OUT+'time_night.png');await pg.evaluate("LEGS[2].time='day'")
        await pg.evaluate("openGPS()");await pg.wait_for_timeout(500);await pg.evaluate("closeGPS()")
        print('HIBÁK',len(bad));[print(' -',x) for x in bad]
        print('ERR',errs[:3]);await b.close()
asyncio.run(main())
