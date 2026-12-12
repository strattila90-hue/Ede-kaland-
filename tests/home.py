# Választható kiinduló város: mind a 19 magyar városból felépül az első és az utolsó szakasz (hossz, domborzat, GPS-pontok), a "Ki utazik?"
# ablakban kiválasztott város indul el, a mentés és újratöltés után is megmarad, és rövid vezetés közben nincs hiba.
# Elvárt: "HIBÁK 0", ERR [] (képek: tests/out/home_*.png)
import os,asyncio
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL='file://'+ROOT+'/index.html'
OUT=os.path.join(ROOT,'tests','out')+os.sep
os.makedirs(OUT,exist_ok=True)
from playwright.async_api import async_playwright
CHECK="""(n=>{setHome(n);const bad=[];for(const i of [0,LEGS.length-1]){const L=LEGS[i];
 if(L.pts.some(p=>!p||!isFinite(p[0])||!isFinite(p[1])))bad.push(i+': hiányzó koordináta '+L.path.filter(p=>!GEOC[p]).join(','));
 const lg=buildLeg(i,1);if(!isFinite(lg.len)||lg.len<=0)bad.push(i+': hossz '+lg.len);
 if(lg.el&&Array.from(lg.el).some(v=>!isFinite(v)))bad.push(i+': domborzat NaN');
 const nm=i?L.segs[L.segs.length-1][1]:L.segs[0][1];if(nm!==n)bad.push(i+': a szakasz '+(i?'vége':'eleje')+' nem '+n+' hanem '+nm);}
 if(LIVE_XY[0]!==GEOC[n]||LIVE_XY[LIVE_XY.length-1]!==GEOC[n])bad.push('GPS-pont');
 return {km:[LEGS[0].km,LEGS[LEGS.length-1].km],bad};})"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**({'executable_path':'/opt/pw-browsers/chromium'} if os.path.exists('/opt/pw-browsers/chromium') else {}))
        ctx=await b.new_context(viewport={'width':852,'height':393},device_scale_factor=1,has_touch=True);pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(e.stack))
        await pg.goto(URL);await pg.evaluate("localStorage.clear()");await pg.reload()
        await pg.wait_for_function("window.LAZY_DONE&&window.APP_OK",timeout=20000)
        bad=[]
        homes=await pg.evaluate("HOME_LIST")
        for n in homes:
            r=await pg.evaluate(CHECK+"(%r)"%n);print(n,r['km'],r['bad'] or 'rendben');bad+=[n+' '+x for x in r['bad']]
        # a "Ki utazik?" ablakból Szeged
        await pg.evaluate("setHome('Komárom');openCrew(true)");await pg.wait_for_timeout(400)
        await pg.select_option('#homeSel','Szeged');await pg.screenshot(path=OUT+'home_crew.png')
        await pg.click('#crew .cgo');await pg.wait_for_timeout(800)
        st=await pg.evaluate("[G.state,G.trip&&G.trip.home,HOME,LEGS[0].from,LEGS[LEGS.length-1].to,PROF.home]");print('indulás:',st)
        if st[1:]!=['Szeged','Szeged','Szeged','Szeged (haza)','Szeged']:bad.append('a választott város nem indult el: '+str(st))
        await pg.screenshot(path=OUT+'home_map.png')
        await pg.evaluate("localStorage.setItem('cv-keys-seen','1');startLeg(0);P.boarding=-1;P.walk=[];P.hide={};P.door=0;G.banner=0;P.evCD=99999;G.introSeen=true;G.state='play';K.gas=true;")
        await pg.wait_for_timeout(4000);await pg.screenshot(path=OUT+'home_drive.png')
        d=await pg.evaluate("[P.dist,G.state]");print('vezetés:',d)
        if not d[0]>0:bad.append('nem halad: '+str(d))
        await pg.evaluate("save(P.dist)");await pg.reload();await pg.wait_for_function("window.LAZY_DONE&&window.APP_OK",timeout=20000)
        st=await pg.evaluate("[HOME,LEGS[0].from,G.save&&G.save.trip.home]");print('újratöltés után:',st)
        if st!=['Szeged','Szeged','Szeged']:bad.append('újratöltés után elveszett: '+str(st))
        # utolsó szakasz vége: a hazaérkezés felirata
        await pg.evaluate("G.trip=G.save.trip;startLeg(LEGS.length-1);P.boarding=-1;P.walk=[];P.hide={};P.door=0;G.banner=0;P.evCD=99999;G.introSeen=true;G.state='play';ents=[];nextSpawn=1e12;P.dist=LEG.len-150;")
        await pg.wait_for_timeout(1200);await pg.screenshot(path=OUT+'home_arrive.png')
        print('HIBÁK',len(bad));[print(' -',x) for x in bad]
        print('ERR',errs[:3]);await b.close()
asyncio.run(main())
