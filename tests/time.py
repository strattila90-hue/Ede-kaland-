# Időgép: 88 km/h 5 mp -> 8 idősík (krétakor, kőkorszak, 1888, 1944, 1975, Filmváros 1995, 2126, nanokor 2500) időüzemanyaggal és feladatokkal -> vissza 2026-ba; autó dizájnok.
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
        await pg.wait_for_timeout(5500)
        if await pg.evaluate("TM.era!=='past'||!!TM.fx"):bad.append('üzemanyag nélkül továbbugrott a múltból')
        # borostyán felvétele (időüzemanyag + pénz)
        m0=await pg.evaluate("G.trip.money")
        await pg.evaluate("const a=TM.ents.find(e=>e.k==='item');P.lane=a.lane;P.y=LANE[a.lane];P.dist=a.x-150;P.cruise=60;P.kmh=60;")
        await pg.wait_for_timeout(2500)
        if await pg.evaluate("G.trip.money")<=m0 or await pg.evaluate("TM.fuel")<1:bad.append('nem lehetett borostyánt felvenni')
        # T-rex: lassan harap
        await pg.evaluate("P.dist=REX_AT+200;P.kmh=40;P.cruise=40;")
        await pg.wait_for_function("TM.rex&&TM.rex.x>P.dist-260",timeout=12000);await pg.screenshot(path=OUT+'time_rex.png')
        await pg.wait_for_function("TM.rex&&TM.rex.bite>0",timeout=12000);await pg.screenshot(path=OUT+'time_bite.png')
        hp=await pg.evaluate("G.trip.hp");print('T-rex harapás után hp:',hp)
        if hp>=100:bad.append('a T-rex nem harapott')
        # 3) végig az idősíkokon: mindegyikben kép, feladat-ellenőrzés, aztán megvan az üzemanyag -> tovább
        async def go(to,tmo=25000):
            await pg.evaluate("TM.fuel=3;P.kmh=92;P.cruise=90;G.trip.hp=100;")
            # a lassú korabeli járművet (postakocsi, veterán autó, teherautó) meg kell előzni, különben nincs meg a 88 km/h
            for _ in range(tmo//250):
                if await pg.evaluate("TM.era===%r&&!TM.fx"%to):break
                await pg.evaluate("""(()=>{if(TM.fx||P.sub!=='drive')return;const busy=l=>TM.ents.some(e=>e.k==='veh'&&e.lane===l&&e.x-P.dist>-60&&e.x-P.dist<260);
                  if(busy(P.lane)){const l=[1,2,0].find(l=>l!==P.lane&&!busy(l));if(l!==undefined){P.lane=l;P.y=LANE[l];P.vy=0;}}})()""")
                await pg.wait_for_timeout(250)
            await pg.wait_for_function("TM.era===%r&&!TM.fx"%to,timeout=2000)
            await pg.wait_for_timeout(1600);await pg.screenshot(path=OUT+'time_'+to+'.png')
        for to in ['stone','west','ww2','s70','s90','future','nano']:
            await go(to)
            fu=await pg.evaluate("[TM.fuel,ERA[TM.era].it,TM.ents.filter(e=>e.k==='item').length]");print(to,'üzemanyag, tárgy, darab:',fu)
            await pg.evaluate("G.trip.mood=3;G.trip.food=80")
            if fu[0]>1 or fu[2]<5:bad.append(to+': nem jó a kezdő üzemanyag / tárgyak')
            # tárgy felvétele (nanokorban a felhők szándékosan elnyelik a nanomagot – a felvétel próbája alatt ne legyenek)
            await pg.evaluate("if(TM.era==='nano'){TM.ents=TM.ents.filter(e=>e.k!=='swarm');TM.dynCD=1e6;}const a=TM.ents.find(e=>e.k==='item');P.lane=a.lane;P.y=LANE[a.lane];P.dist=a.x-150;P.cruise=60;P.kmh=60;")
            await pg.wait_for_timeout(2400)
            if await pg.evaluate("TM.fuel")<1:bad.append(to+': nem lehetett tárgyat felvenni')
            await pg.evaluate("if(TM.era==='nano')TM.dynCD=120")
            # kapcsolat: megállás mellette a felső sávban, Enter
            nb=await pg.evaluate("(()=>{const n=TM.ents.find(e=>e.k==='npc'&&e.st===0);P.lane=0;P.y=LANE[0];P.vy=0;P.dist=n.x-112-50;P.kmh=0;P.cruise=0;return [n.c.kind,TM.fuel,G.trip.mood];})()")
            await pg.wait_for_timeout(400);await pg.screenshot(path=OUT+'time_'+to+'_npc.png')
            await pg.evaluate("K.enterKey=true")
            try:await pg.wait_for_function("TM.ents.some(e=>e.k==='npc'&&e.st===1&&e.t>130)",timeout=4000);await pg.screenshot(path=OUT+'time_'+to+'_talk.png')
            except Exception:bad.append(to+': nem indult el a beszélgetés ('+nb[0]+')')
            try:await pg.wait_for_function("TM.ents.some(e=>e.k==='npc'&&e.st===2)",timeout=9000)
            except Exception:bad.append(to+': nem fejeződött be a kapcsolat ('+nb[0]+')')
            na=await pg.evaluate("[TM.fuel,G.trip.mood,TM.ents.filter(e=>e.k==='walker').length]");print(to,'kapcsolat',nb,'->',na)
            await pg.evaluate("P.kmh=60;P.cruise=60;")
            if to=='stone':
                await pg.evaluate("TM.ents=TM.ents.filter(e=>e.k!=='item');P.lane=1;P.y=LANE[1];P.dist=TM.herd.x-1300;P.kmh=70;P.cruise=70;")
                await pg.wait_for_function("TM.herd.st===1&&P.dist+112>=TM.herd.x-3",timeout=12000);await pg.wait_for_timeout(500);await pg.screenshot(path=OUT+'time_stone_herd.png')
                st=await pg.evaluate("[P.kmh,P.dist+112<=TM.herd.x+1]");print('mamut előtt:',st)
                if st[0]>1 or not st[1]:bad.append('a mamutcsorda nem állította meg az autót')
                await pg.wait_for_function("TM.herd.st===2",timeout=12000)
            if to=='west':
                await pg.wait_for_function("TM.ents.some(e=>e.k==='weed'&&e.x-P.dist<W)",timeout=8000);await pg.screenshot(path=OUT+'time_west_weed.png')
            if to=='ww2':
                await pg.evaluate("TM.ents=TM.ents.filter(e=>e.k!=='item');TM.fuel=2;for(const e of TM.ents)if(e.k==='beam')e.cd=0;P.lightMode=2;P.kmh=0;P.cruise=0;")
                try:await pg.wait_for_function("(()=>{const b=TM.ents.find(e=>e.k==='beam');P.dist=b.x-56;P.kmh=0;return TM.fuel<2;})()",timeout=4000)
                except Exception:pass
                f2=await pg.evaluate("TM.fuel");await pg.screenshot(path=OUT+'time_ww2_beam.png')
                if f2!=1:bad.append('1944: a fénycsóva nem vett el kannát égő lámpánál')
                await pg.evaluate("P.lightMode=0;for(const e of TM.ents)if(e.k==='beam')e.cd=0;TM.fuel=2;");await pg.wait_for_timeout(600)
                if await pg.evaluate("TM.fuel")!=2:bad.append('1944: lekapcsolt lámpánál is elvett kannát')
            if to=='s70':
                await pg.evaluate("TM.ents.push({k:'oldcar',x:P.dist+260,lane:P.lane,y:LANE[P.lane]+0.04,kmh:40,col:'#e0a030',w:96,ang:0});P.kmh=90;P.cruise=90;")
                await pg.wait_for_timeout(1500);await pg.screenshot(path=OUT+'time_s70_car.png')
                if await pg.evaluate("P.kmh")>45:bad.append('1975: átment a lassú autón')
                await pg.evaluate("TM.ents=TM.ents.filter(e=>e.k!=='oldcar');TM.dynCD=1e9;")
            if to=='s90':
                await pg.evaluate("P.dist=TM.stunt.x0-400;P.kmh=70;P.cruise=70;TM.fuel=1;")
                await pg.wait_for_function("TM.stunt.done",timeout=15000);await pg.screenshot(path=OUT+'time_s90_stunt.png')
                if await pg.evaluate("TM.stunt.res")!=1 or await pg.evaluate("TM.fuel")!=2:bad.append('Filmváros: a jó tempójú jelenet nem adott tekercset')
            if to=='future':
                await pg.evaluate("TM.svc=false;G.trip.hp=60;G.trip.fuel=10;P.dist=TM.gateX-260;P.kmh=60;P.cruise=60;")
                await pg.wait_for_function("TM.svc",timeout=8000);await pg.screenshot(path=OUT+'time_gate.png')
                r=await pg.evaluate("[G.trip.hp,Math.round(G.trip.fuel)]");print('nano-szerviz után hp, benzin:',r)
                if r[0]!=100 or r[1]<55:bad.append('a nano-szerviz nem javított')
            if to=='nano':
                await pg.wait_for_function("TM.ents.some(e=>e.k==='swarm'&&e.x-P.dist<W)",timeout=12000);await pg.screenshot(path=OUT+'time_nano_swarm.png')
        # 4) üzemanyaggal az időkapun át haza: végigért a láncon
        await pg.evaluate("TM.fuel=3;P.dist=TM.portX-500;P.kmh=70;P.cruise=70;")
        await pg.wait_for_timeout(700);await pg.screenshot(path=OUT+'time_portal.png')
        await pg.wait_for_function("TM.era==='now'&&!TM.fx",timeout=12000)
        back=await pg.evaluate("[P.dist,TM.armed,!!PROF.tm.past,!!PROF.tm.future,ents.length,PROF.tm.at,PROF.stats.tmAll|0,!!PROF.awards.tmAll]");print('vissza 2026-ban:',back,'indulás:',round(leg0))
        if abs(back[0]-leg0)>2500:bad.append('nem ugyanott folytatódott a szakasz')
        if not back[1]:bad.append('hazatérés után nem maradt élesítve')
        await pg.wait_for_timeout(5500)
        if await pg.evaluate("TM.era!=='now'||!!TM.fx"):bad.append('hazatérés után 80 alá lassítás nélkül újra elugrott')
        if not(back[2] and back[3]):bad.append('nincs feljegyezve a múlt / jövő')
        if back[5]!=0 or back[6]<1 or not back[7]:bad.append('a teljes út nincs elszámolva')
        await pg.wait_for_timeout(1500);await pg.screenshot(path=OUT+'time_home.png')
        # üzemanyag nélkül az idősík végén haza, és legközelebb onnan folytatja
        await pg.evaluate(CLR+"PROF.tm.at=3;TM.armed=true;TM.cool=false;P.kmh=95;P.cruise=90;G.trip.hp=100;")
        await pg.wait_for_function("TM.era==='ww2'&&!TM.fx",timeout=20000)
        await pg.evaluate("TM.fuel=1;P.dist=TM.portX-400;P.kmh=70;P.cruise=70;")
        await pg.wait_for_function("TM.era==='now'&&!TM.fx",timeout=15000)
        if await pg.evaluate("[PROF.tm.at,nextOf('now')]")!=[3,'ww2']:bad.append('kevés üzemanyagnál nem ugyanonnan folytatná')
        await pg.evaluate("PROF.tm.at=0")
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
