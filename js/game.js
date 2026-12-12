'use strict';
/* =========================================================
   JÁTÉKMENET – vezetés, futómű, fogyasztás, készletek, események,
   tankolás, kerékcsere, képernyők
   ========================================================= */
const G={state:'title',leg:0,t:0,st:0,menu:0,paused:false,shake:0,flash:0,thunder:0,bolt:0,banner:0,save:null,trip:null,msg:null};
let P=null,LEG=null,ents=[],parts=[],drops=[],lights=[];
const CATS={fuel:['Tankolás','#ffcf33'],food:['Élelmiszer, ital','#5bd06a'],baby:['Baba','#7fd1ff'],fun:['Gyerekek, szórakozás','#ff9fc4'],road:['Matrica, útdíj','#9fb0ff'],
 lodging:['Szállás','#c79bff'],service:['Autó, segélyszolgálat','#ffb347'],fine:['Bírság','#ff6b6b'],lottery:['Sorsjegy','#ffd84a'],other:['Egyéb','#cfd6df'],income:['Bevétel','#7cff7c'],start:['Kezdő keret','#ffffff']};
function book(amt,cat,label){const T=G.trip;amt=Math.round(amt);if(!amt)return;if(cat==='fine'&&PROF.easy){flash('Könnyű mód: most nem kaptunk bírságot.','#9fd8ff',140);return;}
 if(amt<0){stat('spent',-amt);if(cat==='fine'){stat('fines');T.fineLeg=G.leg;}if(cat==='fuel')stat('refuels');}T.money=Math.round(T.money+amt);T.log=T.log||[];
 const d=new Date(),pad=n=>String(n).padStart(2,'0');if(T.money<0&&T.money-amt>=0)setTimeout(()=>flash('Elfogyott a pénz: mínuszba mentél (bankkártya-hitel).','#ff8a8a',280),400);G.lastTx={a:amt,t:0};T.log.push({a:amt,c:cat,l:label,b:T.money,km:Math.round(T.km*10)/10,leg:G.leg,d:d.getFullYear()+'.'+pad(d.getMonth()+1)+'.'+pad(d.getDate())+'. '+pad(d.getHours())+':'+pad(d.getMinutes())});
 if(amt<0){if(cat==='fuel')T.spentFuel+=-amt;else if(cat==='fine')T.fines+=-amt;else T.spentShop+=-amt;}else if(cat!=='start')T.earned=(T.earned||0)+amt;
 if(T.log.length>500)T.log.splice(1,T.log.length-500);}
function fixLog(T){T.money=Math.round(T.money);if(!T.log||!T.log.length){T.log=[{a:500000,c:'start',l:'Kezdő keret',b:500000,km:0,leg:0,d:''}];
 const d=T.money-500000;if(d)T.log.push({a:d,c:'other',l:'Korábbi mentés összesítve (régi verzió)',b:T.money,km:Math.round(T.km*10)/10,leg:T.leg||0,d:''});}return T;}
function ledgerTotals(T){const o={};let sum=0;for(const e of T.log||[]){sum+=e.a;if(e.c!=='start')o[e.c]=(o[e.c]||0)+e.a;}return {cats:o,sum:sum};}
function newTrip(){return {log:[{a:500000,c:'start',l:'Kezdő keret',b:500000,km:0,leg:0,d:''}],km:0,fuel:38,fuelUsed:0,money:500000,vig:{},noVig:{},earned:0,food:85,baby:90,spare:true,mood:5,hp:100,airbag:0,spentFuel:0,spentShop:0,fines:0,photos:0,home:HOME};}
/* ---- mentési helyek (3) és profil (album, rekordok, beállítások helyenként) ---- */
let SLOT=1;try{SLOT=Math.min(3,Math.max(1,+localStorage.getItem('cv-slot')||1));}catch(e){}
function saveKey(n){n=n||SLOT;return n===1?'csaladi-vakacio-v2':'csaladi-vakacio-v2-s'+n;}
function profKey(n){return 'cv-prof-'+(n||SLOT);}
function loadProf(n){let p=null;try{p=JSON.parse(localStorage.getItem(profKey(n))||'null');}catch(e){}if(!p||typeof p!=='object'||Array.isArray(p))p={};p.album=p.album||{};p.stats=p.stats||{};p.awards=p.awards||{};if(!p.name)p.name=(n||SLOT)+'. utazás';return p;}
let PROF=loadProf();
function saveProf(){try{localStorage.setItem(profKey(),JSON.stringify(PROF));}catch(e){}}
/* ---- útinapló (statisztika) és kitüntetések, mentési helyenként ---- */
function stat(k,v){PROF.stats[k]=(PROF.stats[k]||0)+(v===undefined?1:v);}
const AWARDS=[
 ['leg1','flag','Elindultunk!','Az első szakasz teljesítve',s=>s.legs>=1],['half','mountain','Félúton','11 szakasz teljesítve',s=>s.legs>=11],['europe','medal','Európa-bajnok','Az egész körút, vissza haza',s=>s.wins>=1],
 ['km1000','road','Ezer kilométer','1 000 km az úton',s=>s.km>=1000],['km5000','globe','Ötezer kilométer','5 000 km az úton',s=>s.km>=5000],
 ['clean','halo','Példás sofőr','Egy szakasz bírság nélkül',s=>s.cleanLegs>=1],['clean5','police','Szabálytisztelő','5 szakasz bírság nélkül',s=>s.cleanLegs>=5],
 ['wash3','bubbles','Csillogó autó','3 autómosás',s=>s.washes>=3],['rest5','basket','Piknikbajnok','5 pihenő',s=>s.rests>=5],['shop10','cart','Nagybevásárlás','10 boltlátogatás',s=>s.shops>=10],
 ['fix1','wrench','Kerékcserélő','Egy defekt megjavítva',s=>s.fixes>=1],['fast','wind','Száguldó család','130 km/h-val az autópályán',s=>s.vmax>=130],
 ['album10','image','Képeslapgyűjtő','10 képeslap az albumban',(s,p)=>Object.keys(p.album).length>=10],['album22','books','Teljes album','Mind a 22 képeslap',(s,p)=>Object.keys(p.album).length>=22],
 ['hour','timer','Egy óra az úton','Egy óra játék',s=>s.playS>=3600],
 ['tmPast','dino','Dínók között','Időutazás a krétakorba',s=>s.tmPast>=1],['tmFut','ufo','A jövő utasa','Időutazás 2126-ba',s=>s.tmFut>=1],['amber','amber','Borostyánvadász','10 borostyán a krétakorból',s=>s.amber>=10],['tmAll','hourglass','Időutazó család','Mind a 8 idősík egy úton, haza 2026-ba',s=>s.tmAll>=1]];
function checkAwards(){let got=0;for(const a of AWARDS)if(!PROF.awards[a[0]]&&a[4](PROF.stats,PROF)){PROF.awards[a[0]]=Date.now();got++;
  setTimeout(()=>{flash('Új kitüntetés: '+a[2]+'!','#ffd84a',260);try{SFX.win();}catch(e){}},got*1600);elog('info','Kitüntetés: '+a[2]);}
 if(got)saveProf();}
/* akkukímélő mód: legfeljebb kb. 30 kép/mp és kisebb felbontás */
let BATT=false;try{BATT=localStorage.getItem('cv-batt')==='1';}catch(e){}
function setBatt(on){BATT=!!on;try{localStorage.setItem('cv-batt',BATT?'1':'0');}catch(e){}if(QT!==null)applyQ(true);}
function readSave(n){try{return JSON.parse(localStorage.getItem(saveKey(n))||'null');}catch(e){return null;}}
function setSlot(n){SLOT=n;try{localStorage.setItem('cv-slot',String(n));}catch(e){}PROF=loadProf();G.save=loadSave();G.menu=0;}
function loadSave(){try{const sv=JSON.parse(localStorage.getItem(saveKey())||'null');if(sv&&!sv.routeV){// régi (12 szakaszos) mentés átállítása az új, egész Európát bejáró útvonalra
  const OLD=['Komárom','Siófok','Keszthely','Bécs','Prága','Berlin','Amszterdam','Párizs','Barcelona','Nizza','Velence','Salzburg'],nf=OLD[sv.leg]||'Komárom';let k=LEGS.findIndex(L=>L.from.split(',')[0]===nf);if(k<0)k=LEGS.length-1;if(k!==sv.leg)sv.dist=0;sv.leg=k;sv.routeV=2;}
  if(sv&&sv.leg>=LEGS.length)sv.leg=LEGS.length-1;setHome(sv&&sv.trip&&sv.trip.home||PROF.home);return sv;}catch(e){return null;}}
function save(dist){try{saveProf();}catch(e){}if(typeof TM!=='undefined'&&TM.legDist!=null&&G.state==='play')dist=TM.legDist;try{if(G.trip)G.trip.savedAt=Date.now();localStorage.setItem(saveKey(),JSON.stringify({leg:G.leg,trip:G.trip,dist:dist||0,km:dist&&typeof LEG!=='undefined'&&LEG?pxToKm(LEG,dist):0,ts:G.ts,routeV:2}));G.save=loadSave();}catch(e){}}
G.save=loadSave();G.ts=1;try{G.ts=+localStorage.getItem('csaladi-vakacio-ts')||1;}catch(e){}if(G.ts!==1)G.ts=5;// legfeljebb 5x (a régi 20x is 5x lesz)
const TS_OPTS=[[1,'Normál (1x)'],[5,'Gyorsított (5x)']];
const WHO=['apa','anya','anna','petra','atti'],WHO_X={apa:68,anya:63,anna:42,petra:33,atti:27};
/* ki utazik: Apa mindig (ő vezet), a többiek az új játék előtt választhatók (G.trip.crew) */
const CREW_RX={anya:/\bany[aáu]/i,anna:/\bann[aá]/i,petra:/\bpetr[aá]/i,atti:/\batti/i};
function crewList(){return WHO.filter(crewHas);}
function say(txt,who){who=who||'anna';if(!crewHas(who)){const alt=['anya','anna','petra'].filter(crewHas);who=alt.length?pick(alt):'apa';}for(const k in CREW_RX)if(!crewHas(k)&&CREW_RX[k].test(txt))return;P.bub={txt:txt,who:who||'anna',t:170};if(!G.paused&&G.state==='play')speak(txt,who||'anna',true);}
function flash(msg,col,dur){G.msg={txt:msg,col:col||'#ffd84a',t:dur||200};}
/* ha egy felirat nem fér ki maxW szélességben, két sorba törik a szóközök mentén (tárolva, hogy ne számolja minden képkockán) */
const WRC=new Map();function wrapTxt(s,maxW){const key=maxW+'|'+s;let r=WRC.get(key);if(r)return r;r=[s];
 if(textW(s.toUpperCase())+10>maxW){const ws=s.split(' ');let bd=1e9;for(let i=1;i<ws.length;i++){const a=ws.slice(0,i).join(' '),b=ws.slice(i).join(' '),d=Math.max(textW(a.toUpperCase()),textW(b.toUpperCase()));if(d<bd){bd=d;r=[a,b];}}}
 if(WRC.size>40)WRC.clear();WRC.set(key,r);return r;}
function seg(){return segAtIn(LEG.segs,P.dist+PX+40);}
function legKm(){return Math.min(LEGS[G.leg].km,Math.max(0,pxToKm(LEG,P.dist)));}
function distStr(km){return km<1?fmt(km*1000)+' m':fmt(km,1)+' km';}

/* ---------- indulás ---------- */
function startLeg(i,resume){if(typeof FINE!=='undefined'&&FINE&&!isTouch){let seen=false;try{seen=localStorage.getItem('cv-keys-seen')==='1';localStorage.setItem('cv-keys-seen','1');}catch(e){}if(!seen)setTimeout(()=>{if(G.state==='play'&&!G.paused&&!G.gps&&!G.ledger&&!G.elogOpen&&!MG&&typeof openKeys==='function')openKeys();},1600);}if(typeof elog==='function')elog('info','Szakasz indul: '+(i+1)+'. '+LEGS[i].from.split(',')[0]+' > '+LEGS[i].to+(resume?' (folytatás)':''));G.leg=i;GPS_HD=null;LEG=buildLeg(i,G.ts);const L=LEGS[i];const dark=L.time!=='day'||['rain','storm','fog','snow'].includes(L.weather);
 P={dist:resume?kmToPx(LEG,Math.min(resume,LEGS[i].km-0.05)):0,kmh:0,lane:i===0&&!resume?0:1,y:LANE[i===0&&!resume?0:1],ang:0,blink:0,inv:0,haz:false,lightMode:dark?2:1,fogF:['fog','snow'].includes(L.weather),fogR:L.weather==='fog',rev:false,doorsOpen:false,saveT:0,
  yF:0,vF:0,yR:0,vR:0,wF:0,wR:0,flat:null,sub:'drive',fix:0,pump:null,ev:null,evCD:3600,famCD:9000,chat:600,bub:null,arriving:false,arriveT:0,door:0,hide:{},walk:[],stopT:0,
  boarding:i===0&&!resume?0:-1,instCons:0,avgKm:0,avgL:0,lastSeg:null,hungerT:0,brake:false,gasF:0,engineOff:false};
 if(i===0&&!resume){P.hide={apa:1,anya:1,anna:1,petra:1,atti:1};P.door=1;
  P.walk=[{w:'apa',x:PX+30,y:ROADT+6,tx:PX+60,t:0},{w:'anya',x:PX+20,y:ROADT+4,tx:PX+52,t:0},{w:'anna',x:PX+8,y:ROADT+8,tx:PX+40,t:0},{w:'petra',x:PX-2,y:ROADT+7,tx:PX+32,t:0}].filter(w=>crewHas(w.w));}
 if(typeof tmReset==='function')tmReset();ents=[];parts=[];G.state='play';G.banner=240;G.paused=false;G.flash=0;G.msg=null;nextSpawn=P.dist+500;if(resume)G.banner=200;
 drops=[];if(['rain','storm','snow'].includes(L.weather)){const n=L.weather==='storm'?190:L.weather==='rain'?130:110;for(let k=0;k<n;k++)drops.push({x:rnd(0,W+80),y:rnd(-H,H),v:L.weather==='snow'?rnd(0.6,1.4):rnd(6,9),ph:rnd(0,7)});}}
let nextSpawn=0;

/* ---------- út profil a futóműhöz ---------- */
function vnoise(x){const i=Math.floor(x),f=x-i,a=hsh(i*7+3),b=hsh(i*7+10);const u=f*f*(3-2*f);return a+(b-a)*u-0.5;}
const QAMP={good:0.12,medium:0.55,bad:1.35,cobble:0.5};
function roadH(x){const s=segAtIn(LEG.segs,x),A=QAMP[s.q];let h=vnoise(x/14)*A*1.4+vnoise(x/5)*A*0.5;if(s.q==='cobble')h+=Math.sin(x*1.4)*0.32;return h;}

/* ---------- forgalom és akadályok ---------- */
/* autópályán a felső sáv mindig szabad: oda nem kerül forgalom, akadály vagy kátyú */
function isMW(x){const s=segAtIn(LEG.segs,x);return !!s&&s.type==='motorway';}
function trafPick(s){return pick(s.serp?['hatch','moto','hatch','van']:/* a hágón kamion és busz nem járhat */s.type==='motorway'?['hatch','truck','van','hatch','bus','camper','moto','truck']:s.type==='town'?['hatch','van','bus','hatch','moto']:s.type==='village'?['tractor','hatch','van','moto']:['hatch','van','truck','tractor','moto']);}
function trafKmh(tp,lim){return tp==='tractor'?25:tp==='truck'?Math.min(85,lim*0.85):tp==='bus'?Math.min(100,lim*0.85):tp==='moto'?lim*rnd(0.9,1.1):lim*rnd(0.72,0.95);}
/* hátulról érkező forgalom: álló vagy lassú autónk mellett is folyamatos a forgalom (a mi sávunkba nem tesz autót) */
function backSpawn(){if(P.arriving||P.kmh>40||P.dist<400||P.dist>LEG.len-600)return;P.bkT=(P.bkT===undefined?rnd(60,180):P.bkT)-1;if(P.bkT>0)return;
 const s=seg(),mw=s.type==='motorway';P.bkT=mw?rnd(100,220):s.type==='town'?rnd(140,280):rnd(200,400);
 const tp=trafPick(s),w=TW[tp],x=P.dist-PX-w-30;
 const ls=(mw?[1,2]:[0,1,2]).filter(l=>Math.abs(LANE[l]-P.y)>9&&!ents.some(e=>e.kind==='traffic'&&e.lane===l&&e.x<x+w+140&&e.x+(e.w||0)>x-80));if(!ls.length)return;
 let lane=pick(ls);if(mw&&(tp==='truck'||tp==='bus'||tp==='camper')&&ls.includes(1))lane=1;
 const kmh=trafKmh(tp,s.limit);ents.push({kind:'traffic',tp:tp,x:x,lane:lane,y:LANE[lane],ty:LANE[lane],w:w,h:TH[tp],kmh:kmh,base:kmh,cur:kmh,col:pick(TCOLS)});}
/* megállás közben (tankolás, bolt, mosó, pihenő, defekt) is megy a forgalom, de nekünk nem ütközik */
function idleTraffic(){backSpawn();updEnts(true);}
function spawnAt(x){const s=segAtIn(LEG.segs,x),L=LEGS[G.leg],r=Math.random(),mw=s.type==='motorway';let lane=mw?1+((Math.random()*2)|0):(Math.random()*3)|0;
 for(const p of LEG.pois)if(p.type!=='veda'&&Math.abs(x-p.x-60)<320)return;
 if(x>LEG.len-400)return;
 const trafP=s.type==='motorway'?0.55:s.type==='town'?0.35:0.3;
 if(r<trafP){if(ents.some(e=>e.kind==='traffic'&&e.lane===lane&&x<e.x+e.w+180&&x+420>e.x))return;
  const tp=trafPick(s),lim=s.limit;/* a kamion, a busz és a lakóautó az autópályán a lassú (külső) sávot tartja */
  if(mw&&(tp==='truck'||tp==='bus'||tp==='camper')&&lane!==1&&Math.random()<0.85&&!ents.some(e=>e.kind==='traffic'&&e.lane===1&&x<e.x+e.w+180&&x+420>e.x))lane=1;
  const kmh=trafKmh(tp,lim);
  ents.push({kind:'traffic',tp:tp,x:x,lane:lane,y:LANE[lane],ty:LANE[lane],w:TW[tp],h:TH[tp],kmh:kmh,base:kmh,col:pick(TCOLS)});return;}
 const wet=L.weather==='rain'||L.weather==='storm',holeP=s.type!=='town'?0:s.q==='bad'?0.12:s.q==='medium'?0.06:s.q==='cobble'?0.05:0.02;
 if(Math.random()<holeP){ents.push({kind:'hole',x:x,lane:lane,y:LANE[lane],w:24});return;}
 if(wet&&Math.random()<0.1){ents.push({kind:'puddle',x:x,lane:lane,y:LANE[lane],w:24});return;}
 const wp=!animalTime(L)||tunAt(LEG,x)?0:s.type==='country'?0.3:s.type==='village'?0.14:0;
 if(Math.random()<wp){let tp;if(s.type==='village'&&Math.random()<0.6)tp=pick(['sheep','cow','sheep']);else tp=['alps','pyr','apen'].includes(L.region)?pick(['deer','deer','fox','hare']):pick(['deer','boar','fox','hare','deer','hare']);
  const fromBottom=Math.random()<0.4&&tp!=='cow';const sp={cow:0.28,sheep:0.36,deer:0.55,boar:0.42,fox:0.6,hare:0.75}[tp];
  ents.push({kind:'animal',tp:tp,x:x+120,y:fromBottom?ROADB+8:ROADT+2,vy:fromBottom?-sp:sp,w:{cow:32,boar:24,deer:24,sheep:22,fox:18,hare:12}[tp],step:0,wild:['deer','boar','fox','hare'].includes(tp),dir:fromBottom?-1:1});}}

function drawObstacle(g,e,sx,t){const gy=e.y;let x=sx,y=gy;if(e.fly){x+=e.fx;y+=e.fz;}
 if(e.kind==='cone'){ell(g,'rgba(0,0,0,0.25)',x+7,gy,7,1.8);frr(g,'#e8661c',x,y-2,14,2,0.8);g.fillStyle=lg(g,x,0,x+14,0,[[0,'#ff9a4a'],[1,'#d8551a']]);g.beginPath();g.moveTo(x+3,y-2);g.lineTo(x+6.4,y-15);g.quadraticCurveTo(x+7,y-16,x+7.6,y-15);g.lineTo(x+11,y-2);g.closePath();g.fill();frr(g,'#fff',x+4.4,y-8,5.2,2,0.6);frr(g,'#fff',x+5.4,y-12,3.2,1.2,0.5);}
 else if(e.kind==='hole'){ell(g,'#2a2c31',x+12,gy,12,3);ell(g,'#141519',x+12,gy+0.6,9,2);ell(g,'rgba(255,255,255,0.08)',x+12,gy-1.6,10,0.8);}
 else if(e.kind==='puddle'){ell(g,'#4f7fae',x+12,gy,13,3);ell(g,'rgba(200,225,250,0.6)',x+9,gy-1,5,0.8);}
 else if(e.kind==='scene')drawScene(g,e,sx,t);
 else if(e.kind==='debris'){/* törmelék: üvegszilánk, műanyag- és lökhárító-darabok, olajfolt (egyszer megrajzolt kép) */
  sprite(g,'deb|'+e.seed+'|'+(e.big|0),x-10,gy-12,(e.big?90:60),18,null,(q)=>{const n=e.big?26:14,w=e.big?80:50;ell(q,'rgba(20,20,24,0.45)',10+w*0.5,11,w*0.42,3.2);ell(q,'rgba(90,60,120,0.18)',10+w*0.45,11,w*0.2,1.4);
   for(let k=0;k<n;k++){const h=hsh(e.seed*31+k*7),h2=hsh(e.seed*17+k*13),px=10+h*w,py=8+h2*7;
    if(k%3===0){q.fillStyle=k%2?'rgba(225,245,255,0.9)':'rgba(160,210,235,0.85)';q.beginPath();q.moveTo(px,py);q.lineTo(px+1.6,py-0.6);q.lineTo(px+0.8,py+0.9);q.closePath();q.fill();}
    else if(k%3===1)R(q,['#1b1f26','#3a3f47','#c62a35','#ffaa22'][k%4],px,py,1.2+h2*2.4,0.9);else R(q,'#5a5f66',px,py,2.2,1.2);}
   if(e.big){frr(q,'#2c333c',14,9,22,3,1.2);q.strokeStyle='#9aa3ad';q.lineWidth=0.8;q.beginPath();q.ellipse(w-6,11,4,1.6,0,0,TAU);q.stroke();}});}
 else if(e.kind==='radar'){/* háromlábú traffipax a padkán, mellette a rendőr */const hx=x+6,hy=gy-17;
  line(g,'#2b3038',hx,hy,hx-6,gy,1.1);line(g,'#2b3038',hx,hy,hx+6,gy,1.1);line(g,'#3a414b',hx,hy,hx+1.5,gy+2.2,1.1);line(g,'#2b3038',hx-3,gy-8,hx+3,gy-8,0.6);
  frr(g,'#3a414b',hx-1.4,hy-2,2.8,3,0.5);frr(g,lg(g,0,hy-9,0,hy-1,[[0,'#59626d'],[1,'#2a3038']]),hx-6,hy-9,11,7,1.2);frr(g,'#d5dbe1',hx-4,hy-8,6,1.2,0.4);
  disc(g,'#14181d',hx-6,hy-5.5,2.6);disc(g,'#355b7a',hx-6.3,hy-5.8,1.5);disc(g,'rgba(255,255,255,0.6)',hx-6.8,hy-6.3,0.5);
  const led=((t>>4)&1)?'#ff3b3b':'#6a1414';disc(g,led,hx+3.4,hy-7.6,0.7);
  if(e.flash>0){e.flash--;glow(g,hx-7,hy-5.5,22+e.flash,'rgba(255,255,255,'+(0.35+e.flash/30)+')');disc(g,'#ffffff',hx-6,hy-5.5,2.6);}
  copPerson(g,x+20,gy-0.5,t,-1);}
 else if(e.kind==='sign'){line(g,'#7d858d',x+6,gy,x+6,gy-16,1.2);g.fillStyle='#ffcc00';g.beginPath();g.moveTo(x+6,gy-30);g.lineTo(x+14,gy-17);g.lineTo(x-2,gy-17);g.closePath();g.fill();g.strokeStyle='#d32f2f';g.lineWidth=1.2;g.stroke();text(g,'!',x+4.6,gy-26,'#111',0.7,'left',null);}}
/* baleseti helyszín szereplői: forgalmat irányító rendőr, tűzoltók tömlővel, mentősök, sérültek (hordágyon és fóliatakaróban) */
function fireman(g,x,gy,t,mode,dir){person(g,x,gy,'tuzolto',t,mode,{dir:dir||1});const H=170/100*(112/CAR.len),cx=x+H*0.06;R(g,'#ffd84a',cx-H*0.08,gy-H*0.6,H*0.16,1.2);R(g,'#c9d1db',cx-H*0.08,gy-H*0.56,H*0.16,0.8);R(g,'#ffd84a',cx-H*0.04,gy-H*0.3,H*0.08,1);
 g.fillStyle='#e6c21a';g.beginPath();g.arc(cx+H*0.01,gy-H*0.93,H*0.085,Math.PI,TAU);g.fill();R(g,'#c7a514',cx-H*0.1,gy-H*0.935,H*0.2,1.2);}
function drawScene(g,e,sx,t){const gy=e.y,ly=e.ly,H=170/100*(112/CAR.len),wa=e.wa;
 // forgalomirányító rendőr a bóják után
 copPerson(g,sx+128,gy,t,-1,'wave');
 // tömlő a tűzoltóautótól a sugárcsőig, a tűzoltó a roncs felé fordul
 const rx=sx+150+TW.fire-58-18,nx=sx+394;g.strokeStyle='#d8c9a3';g.lineWidth=1.6;g.beginPath();g.moveTo(rx,ly-12);g.quadraticCurveTo(rx+10,gy+4,sx+340,gy+2);g.quadraticCurveTo(sx+372,gy,nx-14,gy-H*0.5);g.stroke();
 fireman(g,sx+372,gy,t,'work',1);line(g,'#3a414b',nx-12,gy-H*0.5,nx,ly-17,1.6);
 fireman(g,sx+330,gy+2,t,(t>>6)&1?'stand':'carry',1);
 // a második roncs mellett ülő sérült fóliatakaróban, mellette térdelő mentős
 const ix=sx+640;person(g,ix,gy+2,'serult',t,'kneel',{dir:-1});g.fillStyle='#e6c25a';g.beginPath();g.moveTo(ix-6,gy-H*0.82);g.lineTo(ix+8,gy-H*0.8);g.lineTo(ix+10,gy-H*0.28);g.lineTo(ix-8,gy-H*0.28);g.closePath();g.fill();
 R(g,'rgba(255,255,255,0.5)',ix-4,gy-H*0.76,1.2,H*0.4);R(g,'#ffffff',ix-2,gy-H*1.02,H*0.17,1.6);
 person(g,ix-22,gy+3,'mentos',t,'kneel',{hand:[ix-10,gy-H*0.6]});
 // hordágy a mentő hátuljánál, rajta fekvő sérült takaróval
 const bx=sx+690,by=gy-6;line(g,'#9aa3ad',bx+2,by,bx+2,gy+2,1);line(g,'#9aa3ad',bx+40,by,bx+40,gy+2,1);disc(g,'#2a2f36',bx+2,gy+2,1.4);disc(g,'#2a2f36',bx+40,gy+2,1.4);R(g,'#c9d1db',bx-2,by-1,46,2);
 g.save();g.translate(bx+1,by-1.5);g.rotate(Math.PI/2);person(g,0,0,'serult',t,'stand');g.restore();frr(g,'#ff8a3c',bx+4,by-6,30,5,2);R(g,'#ffffff',bx+4,by-6,30,1);
 person(g,bx+54,gy+1,'mentos',t,'work',{dir:-1});}
/* segítség: Apa kiszáll, odamegy, kezet fog a bajba jutott autóssal, majd visszaül */
function drawHandshake(g,t){const ev=P.ev,f=ev.hs,he=ents.find(e=>e.help&&e.x===ev.x);if(!he)return;const ex=he.x-P.dist+PX,gy=P.y+5;
 const sx=ev.side<0?ex-12:ex+he.w+12,door=PX+62,mx=ev.side<0?Math.min(sx-14,(door+sx)/2+20):Math.max(sx+14,PX+20),k=f<55?f/55:f<140?1:Math.max(0,1-(f-140)/55),ax=lerp(door,mx,k);
 const walking=(f<55||f>140)&&k>0&&k<1;person(g,sx,gy,'idegen',t,f<55?'wave':'stand',{dir:ax<sx?-1:1});if(k>0.02)person(g,ax,gy,'apa',t,walking?'walk':'stand',{dir:ax<sx?1:-1});
 if(f>=55&&f<140){const H=177/100*(112/CAR.len),H2=170/100*(112/CAR.len),c1=ax+H*0.06,c2=sx+H2*0.06,cx=(c1+c2)/2,cy=gy-H*0.52+Math.sin(f*0.35)*1.6;
  line(g,FAM.apa.shirt,c1+(c2>c1?2:-2),gy-H*0.78,cx,cy,H*0.05);line(g,FAM.idegen.shirt,c2+(c1>c2?2:-2),gy-H2*0.78,cx,cy,H2*0.05);disc(g,FAM.apa.skin,cx,cy,1.6);
  ev.bub={x:cx,y:gy-H-10-Math.min(6,(f-55)*0.3)+scrDy(cx)};}else ev.bub=null;}
/* kézfogás ikon (saját rajz, nem emoji: minden eszközön ugyanúgy látszik) */
function hsIcon(g,x,y,k){g.save();g.translate(x,y);g.scale(k,k);frr(g,'#3f7fd9',-17,-4,9,8,2);frr(g,'#4f9a5a',8,-4,9,8,2);
 g.fillStyle='#f3c8a0';g.beginPath();g.moveTo(-9,-4);g.lineTo(2,-6);g.quadraticCurveTo(7,-5,6,-1);g.lineTo(-1,1);g.lineTo(-9,4);g.closePath();g.fill();
 g.fillStyle='#e2ad84';g.beginPath();g.moveTo(9,-3);g.lineTo(-2,-2);g.quadraticCurveTo(-7,1,-4,4);g.lineTo(3,5);g.lineTo(9,4);g.closePath();g.fill();
 g.strokeStyle='rgba(90,50,30,0.6)';g.lineWidth=0.6;for(let k2=0;k2<3;k2++){g.beginPath();g.moveTo(-3+k2*2.4,-1+k2*0.4);g.lineTo(-1+k2*2.4,3.5);g.stroke();}g.restore();}
/* SEGÍTEK gomb (kézfogás) a HUD-on, ha a bajba jutott autó mögött vagy előtt állunk */
function drawHelpBtn(g){G.helpBtn=null;if(P&&P.ev&&P.ev.type==='help'&&P.ev.hs&&P.ev.bub){const b=P.ev.bub;frr(g,'rgba(8,11,18,0.78)',b.x-30,b.y-9,60,17,7);hsIcon(g,b.x-18,b.y-0.5,0.55);text(g,'KÖSZI!',b.x+7,b.y-4.5,'#bff5cf',1,'center',null);}if(!P||P.sub!=='drive'||!P.ev||P.ev.type!=='help'||P.ev.hs||!P.ev.near)return;const w=118,h=26,x=W/2-w/2,y=128,pu=0.5+0.5*Math.sin(G.t*0.15);
 frr(g,'rgba(8,11,18,0.55)',x-2,y-2,w+4,h+4,9);frr(g,'#2e8b57',x,y,w,h,8);g.strokeStyle='rgba(191,245,207,'+(0.5+pu*0.5)+')';g.lineWidth=1.2;rrect(g,x,y,w,h,8);g.stroke();
 hsIcon(g,x+22,y+13,1);text(g,'SEGÍTEK',W/2+14,y+8,'#ffffff',1.3,'center',null);G.helpBtn=[x-8,y-8,w+16,h+16];}
/* rendőr sapkával és láthatósági mellénnyel (dir: 1 jobbra, -1 balra néz) */
function copPerson(g,x,gy,t,dir,mode){person(g,x,gy,'rendor',t,mode||'stand',{dir:dir});const H=170/100*(112/CAR.len),cx=x+H*0.06;
 frr(g,'#e7f06a',cx-H*0.08,gy-H*0.8,H*0.16,H*0.27,1);R(g,'#c9d1db',cx-H*0.08,gy-H*0.66,H*0.16,0.9);R(g,'#c9d1db',cx-H*0.08,gy-H*0.58,H*0.16,0.9);
 frr(g,'#1d2c4b',cx-H*0.07,gy-H*0.995,H*0.15,H*0.06,0.8);R(g,'#11192b',dir<0?cx-H*0.12:cx+H*0.04,gy-H*0.945,H*0.09,0.9);R(g,'#ffd84a',cx-0.6,gy-H*0.98,1.2,1);}
/* állatok csak sötétben: alkonyat (napnyugta) után, egészen reggel 6-ig */
function animalTime(L){if(L.time==='night')return true;const h=L.localTime?+String(L.localTime).slice(0,2):12;return h<6;} // naplemente (dusk) még nem: csak utána, éjjel, és hajnalban 6 óráig
function drawAnimal(g,e,sx,t){const gy=e.y,x=sx,st=Math.sin((e.step||0)*0.25)*1.4,night=LEGS[G.leg].time==='night'||LEGS[G.leg].time==='dusk';
 const eye=(ex,ey)=>{disc(g,night?'#fff8a8':'#1a1a1a',ex,ey,0.6);if(night&&P.lightMode>=2)glow(g,ex,ey,4,'rgba(255,250,170,0.9)');};
 if(e.tp==='boar'){ell(g,'rgba(0,0,0,0.25)',x+12,gy,13,2);g.fillStyle='#4a3b30';g.beginPath();g.ellipse(x+11,gy-9,11,6.5,0,0,TAU);g.fill();R(g,'#3a2d24',x+3,gy-15,14,2.4);
  for(const lx of [4,8,15,19])line(g,'#2e241d',x+lx,gy-5,x+lx+(lx<12?st:-st),gy,1.5);g.fillStyle='#4a3b30';g.beginPath();g.moveTo(x+19,gy-14);g.lineTo(x+27,gy-8);g.lineTo(x+26,gy-5);g.lineTo(x+18,gy-6);g.closePath();g.fill();
  frr(g,'#6b5446',x+25.4,gy-8,2.4,3,1);line(g,'#f2ede0',x+24,gy-6,x+25.6,gy-8.6,0.7);line(g,'#2e241d',x+19.5,gy-14,x+19,gy-17,1);eye(x+22,gy-11);return;}
 if(e.tp==='fox'){ell(g,'rgba(0,0,0,0.2)',x+9,gy,10,1.5);frr(g,'#d9692a',x+3,gy-10,13,5.4,2.6);for(const lx of [5,8,12,15])line(g,'#2a2018',x+lx,gy-5,x+lx+(lx<10?st:-st),gy,1);
  g.strokeStyle='#d9692a';g.lineWidth=3.2;g.lineCap='round';g.beginPath();g.moveTo(x+3,gy-8);g.quadraticCurveTo(x-4,gy-9,x-6,gy-4);g.stroke();disc(g,'#ffffff',x-6,gy-4,1.4);
  g.fillStyle='#d9692a';g.beginPath();g.moveTo(x+14,gy-11);g.lineTo(x+21,gy-8.5);g.lineTo(x+15,gy-6);g.closePath();g.fill();R(g,'#f6efe4',x+15,gy-8,4,1.6);
  g.fillStyle='#b84f1c';g.beginPath();g.moveTo(x+14,gy-11);g.lineTo(x+15,gy-15);g.lineTo(x+17,gy-11);g.fill();eye(x+17.5,gy-9.6);disc(g,'#1a1a1a',x+21,gy-8.5,0.6);return;}
 if(e.tp==='hare'){const hop=Math.abs(Math.sin((e.step||0)*0.3))*3;ell(g,'rgba(0,0,0,0.2)',x+6,gy,6,1.2);g.fillStyle='#8c7458';g.beginPath();g.ellipse(x+6,gy-4.5-hop,5.4,3.6,0,0,TAU);g.fill();
  disc(g,'#8c7458',x+11,gy-7-hop,2.4);disc(g,'#f2ede0',x+1,gy-5-hop,1.2);g.fillStyle='#7a6248';g.beginPath();g.ellipse(x+10.4,gy-12-hop,0.9,3.6,-0.2,0,TAU);g.fill();g.beginPath();g.ellipse(x+12,gy-12-hop,0.9,3.4,0.15,0,TAU);g.fill();eye(x+12,gy-7.6-hop);return;}
 if(e.tp==='sheep'){ell(g,'rgba(0,0,0,0.22)',x+9,gy,9,1.8);line(g,'#2a2a2a',x+4,gy-5,x+4+st,gy,1.6);line(g,'#2a2a2a',x+13,gy-5,x+13-st,gy,1.6);disc(g,'#f2f2ee',x+8,gy-10,6);disc(g,'#f2f2ee',x+3.6,gy-9,4);disc(g,'#f2f2ee',x+12.4,gy-9,4);frr(g,'#2a2a2a',x+14,gy-14.6,5.4,5,2);disc(g,'#fff',x+17,gy-13,0.5);}
 else if(e.tp==='cow'){ell(g,'rgba(0,0,0,0.22)',x+15,gy,15,2.6);frr(g,'#f4f1ea',x+2,gy-20,25,12,4);disc(g,'#2a2a2a',x+9,gy-16,3);disc(g,'#2a2a2a',x+20,gy-12,2.6);
  for(const lx of [4,9,19,24])line(g,'#e8e3d6',x+lx,gy-9,x+lx+(lx<12?st:-st),gy,2);frr(g,'#f4f1ea',x+25,gy-25,8,8,2.5);frr(g,'#f3a7b0',x+29,gy-20,4.4,3.4,1.5);disc(g,'#2a2a2a',x+28,gy-22.6,0.5);}
 else{ell(g,'rgba(0,0,0,0.22)',x+12,gy,12,2);frr(g,'#9a6a3c',x+2,gy-17,20,8,4);for(const lx of [4,8,16,20])line(g,'#7a5230',x+lx,gy-10,x+lx+(lx<12?st:-st),gy,1.3);
  line(g,'#9a6a3c',x+19,gy-14,x+23,gy-22,3);frr(g,'#9a6a3c',x+21,gy-25,6,4.4,2);disc(g,'#ffffff',x+3,gy-14,1.4);
  line(g,'#5a3d22',x+22,gy-25,x+20,gy-31,0.7);line(g,'#5a3d22',x+24,gy-25,x+26,gy-31,0.7);
  eye(x+25,gy-23.6);}}
function triangle(g,x,gy){g.save();g.translate(x,gy);g.scale(1.4,1.4);g.translate(-x,-gy);triangle0(g,x,gy);g.restore();}
function triangle0(g,x,gy){line(g,'#555',x,gy,x+2,gy-2,0.6);g.strokeStyle='#e53935';g.lineWidth=1.3;g.beginPath();g.moveTo(x-4,gy-1);g.lineTo(x+4,gy-1);g.lineTo(x,gy-8);g.closePath();g.stroke();}

/* ---------- események ---------- */
const EVDEF={
 baby:{msg:'Kis Atti sír, éhes! Állj meg a szélső sávban!',who:'anya',stop:180,time:1700,out:['anya','atti']},
 sick:{msg:'Petrának rossz! Gyorsan állj meg a szélső sávban!',who:'anya',stop:240,time:1000,out:['petra','anya']},
 pee:{msg:'Annának pisilni kell! Állj meg a szélső sávban vagy a kútnál!',who:'anna',stop:150,time:2000,out:['anna','apa']}};
function startEvent(){const s=seg(),L=LEGS[G.leg],r=Math.random();let type;
 const famOK=!(P.famCD>0);if(famOK&&r<0.09)type='baby';else if(famOK&&r<0.14)type='sick';else if(famOK&&r<0.21)type='pee';else if(r<0.4)type='police';else if(r<0.6)type='help';else if(r<0.72)type='crash';else if(r<0.84&&s.type==='motorway')type='jam';else type='works';
 if((type==='baby'&&!crewHas('atti'))||(type==='sick'&&!crewHas('petra'))||(type==='pee'&&!crewHas('anna')))type='help';
 if(type==='baby'||type==='sick'||type==='pee')P.famCD=18000;
 if(type==='baby'||type==='sick'||type==='pee'){const d=EVDEF[type];P.ev={type:type,t:d.time,stopT:0};say(type==='baby'?'Atti nagyon sír!':type==='sick'?'Anya, rosszul vagyok...':'Apa, pisilni kell!',d.who);if(type==='baby')SFX.cry();return;}
 if(type==='police'){/* v2.43: a rendőr az út szélén (a padkán / járdán) áll, nem a sávban; mellette háromlábú traffipax. Kb. 600 m-rel előre jelez. */
  const x=P.dist+112+0.6/LEG.kmPerPx,py=ROADT-1;ents.push({kind:'traffic',tp:'police',x:x,lane:-1,y:py,ty:py,w:TW.police,h:TH.police,kmh:0,base:0,col:'#ffffff',parked:true,radar:true,beacon:false});
  ents.push({kind:'radar',x:x+TW.police+14,lane:-1,y:ROADT-0.5,w:12});P.ev={type:'police',t:99999,x:x+TW.police+14,warn:0};
  SFX.click();tone(990,0.09,'sine',0.06);tone(1320,0.09,'sine',0.06,0.12);flash('Rendőri traffipax kb. 600 m múlva! Max '+s.limit+' km/h','#7fb2ff',300);say(pick(['Apa, előttünk rendőr méri a sebességet!','Vigyázz, traffipaxos rendőr lesz az út szélén!','Lassíts, ott a rendőr!']),pick(['anya','anna']));return;}
 if(type==='jam'){const x=P.dist+W+80,mw=isMW(x);for(let k=0;k<12;k++){const tp=pick(['hatch','van','truck','hatch']),lane=mw?1+(k%2):k%3;ents.push({kind:'traffic',tp:tp,x:x+Math.floor(k/3)*(TW[tp]+30)+lane*12,lane:lane,y:LANE[lane],ty:LANE[lane],w:TW[tp],h:TH[tp],kmh:12,base:12,col:pick(TCOLS),jam:true});}
  P.ev={type:'jam',t:900};flash('Dugó az autópályán! Lassíts!','#ffb347');say('Jaj, dugó...','apa');return;}
 if(type==='help'){const kind=Math.random()<0.5?'jump':'truck',x=P.dist+W+80,tp=kind==='jump'?pick(['hatch','van']):'truck',mw=isMW(x),hy=mw?ROADT+5:LANE[0]-3;ents.push({kind:'traffic',tp:tp,x:x,lane:mw?-1:0,y:hy,ty:hy,w:TW[tp],h:TH[tp],kmh:0,base:0,col:pick(TCOLS),parked:true,help:kind});
  P.ev={type:'help',kind:kind,x:x,t:99999};flash(kind==='jump'?'Lerobbant autó! Állj meg a közelében: SEGÍTEK':'Kamionos bajban! Állj meg a közelében: SEGÍTEK','#7fd1ff',300);return;}
 if(type==='crash'){/* v2.43: élethűbb baleseti helyszín: két összetört autó (az egyik ég), tűzoltóautó oltással, rendőr, mentő a sérültekkel, törmelék, füst; előtte dugó */
  const x=P.dist+112+0.5/LEG.kmPerPx,mw=isMW(x),lane=mw?(Math.random()<0.5?1:2):(Math.random()<0.5?0:1),ly=LANE[lane],C=pick(TCOLS),C2=pick(TCOLS);
  const pk=(tp,dx,o)=>{const e=Object.assign({kind:'traffic',tp:tp,x:x+dx,lane:lane,y:ly,ty:ly,w:TW[tp],h:TH[tp],kmh:0,base:0,col:'#ffffff',parked:true,scene:1},o||{});ents.push(e);return e;};
  for(let k=0;k<6;k++)ents.push({kind:'cone',x:x-150+k*24,lane:lane,y:ly+(k%2)*2,w:14});
  pk('police',0);const ft=pk('fire',150);const wa=pk('hatch',410,{col:C,wreck:1,hz:'f',hurt:1,fire:1});
  const wb=pk('van',560,{col:C2,wreck:2,hz:'s',hurt:0.8,y:ly+1,ty:ly+1});pk('ambulance',740);
  ents.push({kind:'scene',x:x,lane:-1,y:ly+6,w:900,ly:ly,lane0:lane,wa:wa,ft:ft,t:0,water:0});
  ents.push({kind:'debris',x:x+505,lane:-1,y:ly+3,w:60,seed:(Math.random()*999)|0,big:1});
  // dugó: a nyitott sáv(ok)ban araszoló autók a helyszín előtt
  const open=(mw?[1,2]:[0,1,2]).filter(l=>l!==lane);let n=0;for(const ln of open)for(let k=0;k<4;k++){const tp=pick(['hatch','van','truck','hatch','bus']),xx=x-900+k*(TW[tp]+40)+ln*30;if(xx<P.dist+W+40)continue;
   ents.push({kind:'traffic',tp:tp,x:xx,lane:ln,y:LANE[ln],ty:LANE[ln],w:TW[tp],h:TH[tp],kmh:10,base:10,col:pick(TCOLS),jam:true});n++;}
  P.ev={type:'crash',x:x,x1:x+900,lane:lane,t:99999};flash('Baleset 500 m múlva! Lassíts, kerüld ki!','#ff8a5a',320);say(pick(['Jaj, ott baleset történt...','Nézd, tűzoltók és mentők!','Remélem, senki nem sérült meg nagyon...']),'anya');SFX.siren();return;}
 if(type==='works'){const x=P.dist+W+60,mw=isMW(x),cl=mw?[1,2]:[0,1];ents.push({kind:'sign',x:x-60,lane:-1,y:ROADT+6,w:0});for(let k=0;k<10;k++)for(const ln of cl)ents.push({kind:'cone',x:x+k*26,lane:ln,y:LANE[ln],w:14});P.ev={type:'works',t:900};flash(mw?'Útépítés! Maradj a felső sávban!':'Útépítés! Menj az alsó sávba!','#ffb347');}}
function evFail(){const d=EVDEF[P.ev.type];G.trip.mood--;flash(P.ev.type==='baby'?'Atti egész úton sírt... (-1 kedv)':P.ev.type==='sick'?'Petra rosszul lett az autóban... (-1 kedv)':'Nem bírta ki... (-1 kedv)','#ff8a8a');P.ev=null;checkMood();}
function evDone(){const ty=P.ev.type;if(ty==='baby'){G.trip.baby=Math.max(0,G.trip.baby-20);flash(G.trip.baby>0?'Atti jóllakott és elaludt. Csend van!':'Elfogyott a bébiétel! Vegyél a kútnál!','#7cff7c');}
 else if(ty==='sick')flash('Petra jobban van, mehetünk tovább.','#7cff7c');else flash('Mindenki megkönnyebbült!','#7cff7c');
 for(const w of EVDEF[ty].out)P.hide[w]=0;P.ev=null;G.trip.photos++;}
// kíméletes kedvrendszer: nincs újrakezdés; 0 szívnél a család nyűgös lesz, és pihenőt kér
function checkMood(){const T=G.trip;if(T.mood<=0){T.mood=0;if(!P.cranky){P.cranky=true;P.crankyT=0;flash('A család nyűgös! Állj félre bárhol a szélső sávban.','#ff8a5a',360);say('Elég volt, álljunk meg egy kicsit!','anya');if(!P.hide.anna)scream(1000,0.6);vib([40,30,40]);}}
 else if(T.mood===1&&!P.warn1){P.warn1=true;flash('Már csak 1 szív! Egy fagyi vagy pihenő jót tenne.','#ffcf33',280);}else if(T.mood>1)P.warn1=false;}
function cheerUp(min,msg){const T=G.trip;const was=P.cranky;P.cranky=false;T.mood=Math.min(5,Math.max(T.mood,min));if(was&&msg)flash(msg,'#7cff7c',240);}
// félreállás bárhol: ha pihenő kell, a szélső sávban megállva a játék pihenőnek veszi
function needRest(){const T=G.trip;return !!P.cranky||(T.driveS||0)>=1500||T.mood<=2;}
function nearLight(){const f=P.dist+112;return LEG.lights.some(l=>Math.abs(l.x-f)<90);}
function startRoadRest(){P.sub='rest';P.rest={t:0,x:P.dist+30,road:true,haz:P.haz};P.haz=true;P.hide={apa:1,anya:1,anna:1,petra:1,atti:1};P.door=0.05;P.rsT=0;SFX.click();vib(15);say('Félreálltunk, nyújtózzunk egy kicsit!','apa');}
function startRest(p){stat('rests');P.sub='rest';P.rest={t:0,x:p.x,vista:p.vista||null};P.hide={apa:1,anya:1,anna:1,petra:1,atti:1};P.door=0.05;SFX.click();vib(15);
 if(p.vista==='sea')say('Tenger! Irány a strand, aztán egy panorámakép!','anna');else if(p.vista==='mt')say('Kilátó! Nézzétek, milyen a panoráma!','apa');else say('Pihenő! Mindenki ki, nyújtózunk!','apa');}
function updRest(){const r=P.rest;r.t++;P.door=r.t<40?Math.min(1,P.door+0.06):Math.max(0,P.door-0.05);
 if((r.t>150&&(K.enterP||TAPD))||r.t>=(r.road?360:480)){if(r.road)P.haz=!!r.haz;const T=G.trip;const was=P.cranky;cheerUp(3);T.mood=Math.min(5,T.mood+1);
  if(P.ev&&['baby','sick','pee'].includes(P.ev.type))evDone();
  const vs=r.vista;if(vs){T.mood=Math.min(5,T.mood+1);T.photos++;}P.hide={};P.door=0;P.sub='drive';P.rest=null;P.stopCD=P.dist;T.photos++;T.driveS=0;if(vs)flash((vs==='sea'?'Strand és tengeri panoráma':'Panoráma a kilátóból')+': +2 kedv, +2 fotó','#7cff7c',240);else flash(was?'Kipihentük magunkat! Kedv: '+T.mood+'/5':'Jólesett a pihenő! (+1 kedv)','#7cff7c',220);SFX.clunk();}}
/* pihenő: a család kiszáll, aztán mindenki a maga módján lazít. Apa nyújtózik, hajlong, guggol, a derekát nyomkodja;
   Anya a padon ül és kávézik (út szélén: csípőre tett kézzel nyújtózik); a gyerekek fogócskáznak, csúszdáznak, ugrálnak.
   A mozdulatok sorban váltják egymást, mindegyik a nyugalmi tartásból indul és oda tér vissza (~114 képkocka). */
const REST_APA=['stretch','bend','squat','backrub','stretch','hips'];
function drawRest(g,t){const r=P.rest,sx=r.x-P.dist+PX,b=ROADT-6,k=Math.min(1,r.t/60),T=r.t,play=!r.road&&!r.vista,out=x=>lerp(PX+60,x,k),A=114;
 // Apa
 {const x=out(play?sx+134:PX+140),a=Math.max(0,T-60),m=k<1?'walk':REST_APA[Math.floor(a/A)%REST_APA.length];person(g,x,b,'apa',k<1?t:a%A,m,{dir:k<1?1:-1});}
 // Anya: a padhoz sétál és leül; az út szélén áll és lazít
 if(play){const bx=sx+40,kk=Math.min(1,Math.max(0,(T-20)/70)),x=lerp(PX+60,bx,kk),a=Math.max(0,T-90);
  person(g,x,b,'anya',kk<1?t:a,kk<1?'walk':Math.floor(a/170)%2?'sit':'drink',{seat:b-11});}
 else{const a=Math.max(0,T-60),m=k<1?'walk':['hips','stretch','stand','backrub'][Math.floor(a/A)%4];person(g,out(PX+118),b,'anya',k<1?t:a%A,m,{dir:-1});}
 // gyerekek: fogócska (Petra Anna nyomában), csúszda, ugrálás
 for(const [w,lag] of [['anna',0],['petra',26]]){if(!crewHas(w))continue;const a=Math.max(0,T-60-lag),cyc=a%330,base=play?sx+64:PX+150;
  if(k<1||T<60+lag){person(g,out(base-10),b,w,t,'walk');continue;}
  if(play&&cyc>=150&&cyc<270){const c=cyc-150;/* csúszda: mászás, ülés a tetején, lecsúszás */
   if(c<40)person(g,sx+82,b-c/40*28,w,t,'walk');else if(c<60)person(g,sx+86,b,w,t,'slide',{seat:b-30});
   else{const u2=Math.min(1,(c-60)/30);person(g,sx+92+u2*20,b,w,t,u2<1?'slide':'jump',{seat:b-29+u2*25});}continue;}
  if(cyc>=270){person(g,base+(lag?14:-6),b,w,cyc,'jump');continue;}
  const x=base+Math.sin(a*0.03)*36,dx=Math.cos(a*0.03);person(g,x,b,w,t,'run',{dir:dx>=0?1:-1});}}

/* ---- panoráma: a megállóban egy széles kép lassan végigpásztáz (egyszer rajzolódik, utána csak másolódik) ---- */
let PANO={};const PANO_W=960,PANO_H=86;
function panoImg(kind){if(PANO[kind])return PANO[kind];const [c,x]=mk(PANO_W,PANO_H,SC),w=PANO_W,h=PANO_H,hz=kind==='sea'?40:58;
 x.fillStyle=lg(x,0,0,0,hz,kind==='sea'?[[0,'#5aa0e0'],[0.7,'#bfe0f5'],[1,'#ffe2b0']]:[[0,'#4f8fd8'],[1,'#cfe6f7']]);x.fillRect(0,0,w,hz+2);
 disc(x,'rgba(255,236,170,0.9)',w*0.62,hz-14,9);disc(x,'rgba(255,250,220,1)',w*0.62,hz-14,6);
 for(let i=0;i<9;i++){const cx=hsh(i*5)*w,cy=8+hsh(i*3)*20;for(let k=0;k<3;k++)ell(x,'rgba(255,255,255,0.85)',cx+k*9,cy+(k===1?-3:0),10,4);}
 if(kind==='sea'){
  for(let i=0;i<5;i++){const cx=hsh(i*11+2)*w,wd=50+hsh(i*7)*120,ht=6+hsh(i*13)*16;x.fillStyle='#8aa4c0';x.beginPath();x.moveTo(cx-wd,hz+1);x.quadraticCurveTo(cx,hz-ht*1.4,cx+wd,hz+1);x.closePath();x.fill();}
  x.fillStyle=lg(x,0,hz,0,h,[[0,'#3d8fd2'],[0.5,'#1f6fb5'],[1,'#17a2a8']]);x.fillRect(0,hz,w,h-hz);
  x.fillStyle='rgba(255,236,170,0.55)';x.beginPath();x.moveTo(w*0.62-6,hz);x.lineTo(w*0.62+6,hz);x.lineTo(w*0.62+40,h);x.lineTo(w*0.62-40,h);x.closePath();x.fill();
  for(let k=0;k<260;k++){const y=hz+2+hsh(k*3)*(h-hz-14),xx=hsh(k*7+1)*w,l=2+(y-hz)*0.25;R(x,'rgba(255,255,255,0.5)',xx,y,l,0.7);}
  // öböl, fok a házakkal, világítótorony, vitorlások
  x.fillStyle='#6f8f5a';x.beginPath();x.moveTo(0,h);x.lineTo(0,hz-8);x.quadraticCurveTo(70,hz-22,150,hz+6);x.quadraticCurveTo(200,h-12,230,h);x.closePath();x.fill();
  for(let k=0;k<12;k++){const hx=12+k*11,hy=hz-14+k*2.2+hsh(k)*3;R(x,['#f2d6a2','#e8a87c','#f4efe2','#e9c46a'][k%4],hx,hy,8,7);R(x,'#c2552f',hx-0.5,hy-1.6,9,1.8);}
  R(x,'#ffffff',176,hz-6,4,14);R(x,'#d32f2f',176,hz-2,4,3);R(x,'#3b3b3b',175,hz-8,6,2);
  x.fillStyle='#7a6e60';x.beginPath();x.moveTo(w-260,h);x.quadraticCurveTo(w-180,hz-26,w-90,hz-30);x.quadraticCurveTo(w-30,hz-20,w,hz-4);x.lineTo(w,h);x.closePath();x.fill();
  x.fillStyle='#5f8a50';x.beginPath();x.moveTo(w-200,hz-14);x.quadraticCurveTo(w-120,hz-36,w-40,hz-24);x.lineTo(w-60,hz-14);x.closePath();x.fill();
  for(let i=0;i<6;i++){const sx=260+i*90+hsh(i)*30,sy=hz+6+hsh(i*3)*22,s=0.8+hsh(i*5)*0.8;x.fillStyle='#ffffff';x.beginPath();x.moveTo(sx,sy);x.lineTo(sx,sy-12*s);x.lineTo(sx+7*s,sy);x.closePath();x.fill();R(x,'#2f3d4c',sx-5*s,sy,13*s,2*s);}
  x.fillStyle='#ecd7a0';x.beginPath();x.moveTo(0,h);x.lineTo(0,h-8);for(let xx=0;xx<=w;xx+=16)x.lineTo(xx,h-9+3*Math.sin(xx*0.02));x.lineTo(w,h);x.closePath();x.fill();R(x,'rgba(255,255,255,0.8)',0,h-10,w,1);
  for(let k=0;k<14;k++)parasol(x,30+k*66+hsh(k)*20,h-1,['#e53935','#1e88e5','#fdd835','#43a047'][k%4]);}
 else{
  const ridge=(col,base,amp,f,sd,snow)=>{x.fillStyle=col;x.beginPath();x.moveTo(0,h);const pts=[];for(let xx=0;xx<=w;xx+=8){const y=base-amp*Math.abs(Math.sin(xx*f+sd))-amp*0.4*Math.sin(xx*f*2.7+sd*2);pts.push([xx,y]);x.lineTo(xx,y);}x.lineTo(w,h);x.closePath();x.fill();
   if(snow){x.save();x.clip();x.fillStyle=lg(x,0,base-amp*1.2,0,base-amp*0.55,[[0,'#ffffff'],[0.8,'#f2f7fc'],[1,'rgba(240,246,252,0)']]);x.fillRect(0,0,w,base-amp*0.55);x.restore();}};
  ridge('#8a9bb8',hz-4,30,0.011,1,true);ridge('#6a80a2',hz+6,24,0.016,4,true);ridge('#5f7f62',hz+22,16,0.022,7,false);ridge('#3f6a45',h-6,10,0.03,2,false);
  for(let k=0;k<5;k++){const vx=120+k*180,vy=h-20+hsh(k)*6;R(x,'#f4efe2',vx,vy,7,5);R(x,'#9a3b2a',vx-0.5,vy-1.6,8,1.8);}
  x.strokeStyle='#d9d2c0';x.lineWidth=1;x.beginPath();for(let xx=0;xx<=w;xx+=6){const y=h-10-6*Math.sin(xx*0.03);xx?x.lineTo(xx,y):x.moveTo(xx,y);}x.stroke();}
 PANO[kind]=c;return c;}
function drawPano(g,r,t){const a=Math.min(1,Math.max(0,(r.t-60)/25))*Math.min(1,Math.max(0,(470-r.t)/25));if(a<=0)return;
 const pw=300,ph=PANO_H,px=(W-pw)/2,py=66,img=panoImg(r.vista),u=Math.min(1,Math.max(0,(r.t-70)/360)),ox=(PANO_W-pw)*(0.5-0.5*Math.cos(u*Math.PI));
 g.save();g.globalAlpha=a;frr(g,'rgba(10,14,22,0.85)',px-4,py-14,pw+8,ph+18,4);text(g,r.vista==='sea'?'TENGERI PANORÁMA':'PANORÁMA A KILÁTÓBÓL',px+2,py-10,'#ffd84a',1,'left',null);
 g.drawImage(img,ox*SC,0,pw*SC,ph*SC,px,py,pw,ph);
 const bx=px+pw-60;R(g,'rgba(255,255,255,0.25)',bx,py-9,56,3);R(g,'#ffffff',bx+ox/(PANO_W-pw)*48,py-10,8,5);
 if(r.t>=250&&r.t<262){g.globalAlpha=a*(1-(r.t-250)/12);R(g,'#ffffff',px,py,pw,ph);}
 if(r.t>=250)text(g,'+1 FOTÓ',px+pw-4,py+ph-10,'#ffffff',1,'right',null);
 if(r.t>150){const tx='KOPPINTS A TOVÁBBHOZ',tw=textW(tx)+10;frr(g,UI_PILL,px+4,py+ph-13,tw,11,5);text(g,tx,px+9,py+ph-11,'#bff5cf',1,'left',null);}
 g.restore();if(r.t===250)SFX.click();}

/* ---------- ütközés ---------- */
function setCruise(v){P.cruise=v;SFX.click();vib(12);flash(v?'Tempomat: '+v+' km/h':'Tempomat kikapcsolva','#9fd8ff',100);}
function yieldAhead(why){let n=0;for(const e of ents){if(e.kind!=='traffic'||e.parked||e.jam)continue;const d=e.x-(P.dist+112);if(e.lane===P.lane&&d>-10&&d<320){const opts=[e.lane-1,e.lane+1].filter(l=>l>=(isMW(e.x)?1:0)&&l<3&&!ents.some(o=>o!==e&&o.kind==='traffic'&&o.lane===l&&Math.abs(o.x-e.x)<150));if(opts.length){e.lane=pick(opts);e.ty=LANE[e.lane];n++;}}}
 if(n)flash(why==='fény'?'Reflektorral jeleztél: az előtted haladó lehúzódik.':'Dudáltál: az előtted haladó lehúzódik.','#9fd8ff',90);}
/* ---- autó sérülése (HP + zónák: f = eleje, s = oldala, r = hátulja), légzsák, kiszakadó kerék, totálkár, tréler, SOS, szerviz ---- */
const hpOf=T=>T.hp===undefined?100:T.hp;
function dzOf(T){if(!T.dz||typeof T.dz!=='object')T.dz={f:0,s:0,r:0};return T.dz;}
const ZONE_NM={f:'eleje',s:'oldala',r:'hátulja'};
/* v2.32: az autó többet kibír (a becsapódás 60%-a számít), és zónánként gyűrődik */
function damage(d,why,zone){const T=G.trip;d=Math.round(d*0.6);if(d<=0||P.sub!=='drive'||PROF.easy)return;zone=zone||'f';const before=hpOf(T);T.hp=Math.max(0,before-d);
 const z=dzOf(T);z[zone]=Math.min(1,z[zone]+d/34);crashFX(zone,d);
 if(d>=13&&!T.airbag&&zone!=='r'&&P.kmh+d>40){T.airbag=1;P.abT=0;SFX.pop();vib([100,50,150]);say('A légzsák kinyílt! Mindenki jól van?','anya');}
 if(T.hp<=0){startTotal();return;}
 if(!T.lostW&&d>=8){const w=zone==='s'?(Math.random()<0.5?'f':'r'):zone,ch=clamp((d-6)/30,0,0.55)*(z[zone]>0.5?1:0.3);if(Math.random()<ch){loseWheel(w);return;}}
 flash('Sérült az autó '+ZONE_NM[zone]+': '+T.hp+'% '+(T.hp<30?'- alig megy, hívd az autómentőt (SOS)!':T.hp<50?'- füstöl a motor!':''),T.hp<30?'#ff6b6b':'#ffb347',220);}
/* becsapódás: üvegszilánkok, műanyag- és fényezésdarabok, por */
function crashFX(zone,d){const x=P.dist+(zone==='f'?108:zone==='r'?4:30+Math.random()*50),y=P.y-(zone==='s'?28:22),dir=zone==='r'?-1:zone==='f'?1:0,n=Math.min(24,6+d),base=P.kmh*KPX*0.6;
 for(let k=0;k<n;k++){const gl=k%3===0;parts.push({type:'dot',x:x+rnd(-4,4),y:y+rnd(-6,8),vx:base+(dir||rnd(-1,1))*rnd(0.5,2.8),vy:rnd(-3.6,-0.8),life:28+(k%12),max:40,col:gl?pick(['#e8f7ff','#a9d8f0','#ffffff']):pick([CP.m,CP.d,'#1b1f26','#2b3037',CP.l]),world:true});}
 for(let k=0;k<4;k++)parts.push({type:'puff',x:x+rnd(-3,3),y:y+6,vx:base*0.5+rnd(-0.4,0.4),vy:rnd(-0.6,-0.2),life:40,max:40,col:'rgba(205,205,205,0.4)',world:true});
 G.shake=Math.max(G.shake||0,Math.min(14,4+d*0.5));for(let k=0;k<3;k++)tone(2300+k*420,0.05,'triangle',0.035,0.04+k*0.05);if(d>10)noise(0.3,0.3,0,2200);}
/* kiszakadó kerék: legurul, pattog, végül eldől; az autó azon a sarkán a kerékagyon csúszik, szikrázik */
function loseWheel(w){const T=G.trip;T.lostW=w;if(P.flat===w)P.flat=null;const wx=P.dist+WHEELS[w==='f'?1:0];
 P.looseW={x:wx,y:P.y-WR,g:P.y,vx:Math.max(1.4,P.kmh*KPX*1.08+0.8),vy:-3.4,ang:P.ang,tip:0,t:0};
 SFX.pop();noise(0.45,0.35,0,1800);vib([120,60,200]);G.shake=Math.max(G.shake||0,10);
 for(let k=0;k<16;k++)parts.push({type:'dot',x:wx+rnd(-3,3),y:P.y-3,vx:rnd(-2.2,1),vy:rnd(-2.8,-0.5),life:22,max:22,col:pick(['#ffd27a','#ffb347','#fff3c4']),world:true});
 say('Jaj, leszakadt a kerék!','anya');flash('Leszakadt az '+(w==='f'?'első':'hátsó')+' kerék! Hívd az autómentőt: SOS','#ffd84a',420);elog('info','Leszakadt kerék');}
function updLooseW(){const q=P.looseW;if(!q)return;q.t++;const gy=q.g-WR;
 if(q.tip<=0){q.x+=q.vx;q.vx*=0.988;q.vy+=0.28;q.y+=q.vy;q.ang+=q.vx/WR;if(q.y>gy){q.y=gy;if(q.vy>1.2){q.vy=-q.vy*0.42;SFX.bump();}else q.vy=0;}if(q.vx<0.35&&q.vy===0){q.tip=0.01;SFX.bump();}}
 else if(q.tip<1)q.tip=Math.min(1,q.tip+0.045);
 const sx=q.x-P.dist+PX;if(sx>W+70||sx<-90||q.t>3000)P.looseW=null;}
function drawLooseW(g){const q=P.looseW;if(!q)return;const x=q.x-P.dist+PX;
 g.fillStyle='rgba(0,0,0,0.3)';g.beginPath();g.ellipse(x,q.g,WR*(0.8+q.tip*0.3),1.6,0,0,TAU);g.fill();
 if(q.tip<=0){wheel(g,x,q.y,q.ang,false);return;}
 g.save();g.translate(x,q.g);g.scale(1,1-q.tip*0.78);g.translate(0,-WR);wheel(g,0,0,q.ang,false);g.restore();}
function hpMax(){const T=G.trip,h=hpOf(T);if(T.lostW)return 25;return h<15?50:h<30?80:h<50?120:CAR.top;}
function startTotal(){stat('totals');elog('info','Totálkár');startTow('total');}
/* tréler: totálkárnál magától jön, SOS-ra hívva is (ugyanaz a felrakodás, a végén szerviz) */
function startTow(why){const T=G.trip;P.towWhy=why;P.inv=0;P.sub='total';P.kmh=0;P.cruise=0;P.auto=null;P.haz=true;P.rev=false;P.tt=0;P.tw={x:W+60,dx:0,tilt:0};P.carOff={x:0,y:0};P.sos=null;
 ents=ents.filter(e=>Math.abs(e.x-P.dist)>W*1.5);const tow=35000+1500*10;
 if(why==='total'){SFX.hit();G.shake=Math.max(G.shake||0,12);vib([200,80,200]);say('Totálkár... Szerencsére mindenki jól van.','apa');
  book(-tow,'service','Tréler: totálkáros autó elszállítása a szervizbe (1 km)');flash('TOTÁLKÁR! Jön a tréler: '+fmt(tow)+' Ft','#ff6b6b',300);}
 else{SFX.siren();say('Hívom az autómentőt, mindjárt itt lesznek.','apa');book(-tow,'service','Autómentő (SOS): tréler a szervizbe (1 km)');flash('SOS: jön a tréler ('+fmt(tow)+' Ft), és bevisz a szervizbe.','#ffd84a',300);}}
function updTotal(){const f=++P.tt,tw=P.tw,ez=u=>u<0?0:u>1?1:u<0.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
 if(f===80)P.hide={apa:1,anya:1,anna:1,petra:1,atti:1};
 if(f>=90&&f<330){tw.x=lerp(W+60,PX+196,ez((f-90)/240));if(f%30===0)tone(1100,0.12,'square',0.05);}
 else if(f>=330&&f<390)tw.tilt=TOW_TILT*ez((f-330)/60);
 else if(f>=390&&f<570){const u=ez((f-390)/180),nx=u*194;P.ang+=(nx-P.carOff.x)/WR;P.carOff.x=nx;if(f%12===0)noise(0.05,0.05,0,700);}
 else if(f>=570&&f<630)tw.tilt=TOW_TILT*(1-ez((f-570)/60));
 else if(f>=630&&f<800){const dx=Math.pow((f-630)/170,2)*W;tw.dx=dx;P.carOff.x=194+dx;}
 P.fadeA=f>=720?Math.min(1,(f-720)/70):0;
 if(f>=800)startRepair();}
/* a javítás ára a sérült zónáktól függ */
function repairParts(total){const T=G.trip,z=dzOf(T),p=[],r5=v=>Math.round(v/500)*500;
 if(total)p.push(['Karosszéria-javítás, fényezés',186000],['Fényszóró, lökhárító, tükör csere',46500]);
 else{if(z.f>0.04)p.push(['Eleje: lökhárító, motorháztető, fényszóró',r5(18000+z.f*120000)]);
  if(z.s>0.04)p.push(['Oldala: ajtók kihúzása, fényezés, oldalablak',r5(15000+z.s*95000)]);
  if(z.r>0.04)p.push(['Hátulja: csomagtérajtó, lámpa, lökhárító',r5(15000+z.r*90000)]);
  if(!p.length&&hpOf(T)<100)p.push(['Átvizsgálás, futómű-beállítás',r5(8000+(100-hpOf(T))*800)]);}
 if(T.lostW)p.push(['Új kerék, kerékagy, kerékcsavarok',52000]);
 if(T.airbag)p.push(['Légzsák és övfeszítő csere',118000]);
 if(!p.length)p.push(['Átvizsgálás',8000]);return p;}
function startRepair(){const T=G.trip,px=1/LEG.kmPerPx,total=P.towWhy!=='sos';P.dist=Math.max(0,P.dist-(total?px:0));P.sub='repair';P.tw=null;P.carOff=null;P.rp={t:0};P.ws=P.dist-34;P.inv=0;P.bub=null;P.skids=[];P.lane=0;P.y=LANE[0];P.vy=0;ents=[];nextSpawn=P.dist+900;P.looseW=null;
 const parts=repairParts(total);for(const [l,c] of parts)book(-c,'service','Szerviz: '+l);P.rp.cost=parts.reduce((a,p)=>a+p[1],0);
 flash((total?'Tréler: vissza a szervizbe.':'A tréler beért a szervizbe.')+' Javítás: '+fmt(P.rp.cost)+' Ft','#ffb347',320);}
function updRepair(){const r=P.rp;r.t++;P.fadeA=Math.max(0,1-r.t/50);if(r.t>60)G.trip.hp=Math.max(G.trip.hp,Math.min(99,Math.round((r.t-60)/300*100)));if(G.trip.hp>60&&G.trip.airbag)G.trip.airbag=0;
 if(r.t>60){const z=dzOf(G.trip),k=0.985;z.f*=k;z.s*=k;z.r*=k;if(r.t===140&&G.trip.lostW){G.trip.lostW=null;SFX.clunk();}}
 if((r.t>150&&(K.enterP||TAPD))||r.t>=420){const T=G.trip;T.hp=100;T.airbag=0;T.dz={f:0,s:0,r:0};T.lostW=null;P.flat=null;P.sub='drive';P.rp=null;P.hide={};P.haz=false;P.door=0;P.ws=null;P.stopCD=P.dist;P.fadeA=0;P.towWhy=null;
  flash('Megjavítva, mint az új! Innen folytatjuk az utat.','#7cff7c',260);say('Végre, mehetünk tovább!','anna');SFX.clunk();}}
/* ---- SOS: sárga gomb, autómentő hívása (tréler, kerék, defekt, benzin, gyorsjavítás) ---- */
function sosOpts(){const T=G.trip,o=[],hp=hpOf(T),rp=repairParts(false).reduce((a,p)=>a+p[1],0);
 o.push({k:'tow',nm:'Tréler a szervizbe',p:50000,d:'Javítás ott: kb. '+fmt(rp)+' Ft'});
 if(T.lostW)o.push({k:'wheel',nm:'Kerék vissza',p:65000,d:'Új csavarok, itt helyben'});
 else if(P.flat)o.push({k:'flat',nm:'Defektjavítás',p:40000,d:'Kerékcsere a helyszínen'});
 if(T.fuel<12)o.push({k:'fuel',nm:'Benzin hozása',p:25000,d:'10 liter a kannából'});
 if(hp<90&&!T.lostW)o.push({k:'quick',nm:'Gyorsjavítás',p:30000,d:'+25% állapot (max. 85%)'});
 if(o.length<2)o.push({k:'check',nm:'Átnézés',p:12000,d:'A szerelő átnézi'});
 return o;}
const sosRow=i=>[PANEL[0]+8,PANEL[1]+50+i*27,PANEL[2]-16,24];
function openSOS(){if(!P||G.state!=='play'||G.paused||MG)return;
 if(P.sub==='sos'){if(P.sos.step!=='menu')return;P.sub=P.sos.from;P.sos=null;P.haz=P.sub!=='drive';SFX.click();return;}
 if(!(P.sub==='drive'||P.sub==='fix')||P.boarding>=0||P.arriving){flash('Most nem lehet autómentőt hívni.','#ffb347',120);return;}
 P.sos={step:'menu',t:0,from:P.sub};P.sub='sos';P.cruise=0;P.auto=null;P.haz=true;P.rev=false;SFX.click();vib(30);say('Hívjuk az autómentőt?','anya');}
function sosGo(o){const T=G.trip,s=P.sos;SFX.cash();
 if(o.k==='tow'){startTow('sos');return;}
 book(-o.p,'service','Autómentő (SOS): '+o.nm);Object.assign(s,{step:'help',t:0,opt:o.k,nm:o.nm,lw:T.lostW,fl:P.flat});P.tw={x:W+60,dx:0,tilt:0};SFX.siren();flash('SOS: úton a szerelő ('+fmt(o.p)+' Ft)','#ffd84a',220);}
function updSOS(){const s=P.sos,T=G.trip;s.t++;
 if(P.kmh>0){P.kmh=Math.max(0,P.kmh-1.6);const px=P.kmh*KPX;P.dist+=px;P.ang+=px/WR;}
 if(s.step==='menu'){const o=sosOpts();for(let i=0;i<o.length;i++)if(K.num===i+1||inRect(TAP,sosRow(i))){sosGo(o[i]);return;}
  if(K.enterKey||inRect(TAP,GO_BTN)){P.sub=s.from;P.sos=null;P.haz=P.sub!=='drive';SFX.click();}return;}
 const f=s.t,tw=P.tw,ez=u=>u<0?0:u>1?1:u<0.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
 if(f<200){tw.x=lerp(W+60,PX+196,ez(f/200));if(f%30===0)tone(1100,0.1,'square',0.04);}
 if(f===205)SFX.clunk();
 if(f>=250&&f<370&&f%13===0)tone(1400,0.03,'square',0.05);
 if(s.opt==='fuel'&&f>=250&&f<370&&f%20===0)noise(0.15,0.04,0,900);
 if(f===330){if(s.opt==='wheel')T.lostW=null;if(s.opt==='flat'){P.flat=null;P.fix=0;P.tow=0;P.hide.apa=0;G.msg=null;}
  if(s.opt==='fuel'){T.fuel=Math.min(CAR.tank,T.fuel+10);P.engineOff=false;G.msg=null;}
  if(s.opt==='quick'){T.hp=Math.max(hpOf(T),Math.min(85,hpOf(T)+25));const z=dzOf(T);z.f*=0.6;z.s*=0.6;z.r*=0.6;}SFX.clunk();}
 if(f>=420)tw.dx=Math.pow((f-420)/150,2)*W;
 if(f>=570){P.tw=null;P.sos=null;P.sub='drive';P.haz=false;P.stopCD=P.dist;
  flash({wheel:'Visszakerült a kerék. Óvatosan tovább!',flat:'Kicserélték a kereket. Mehetünk!',fuel:'10 liter benzin a tankban. Irány a kút!',quick:'Ideiglenes javítás: '+hpOf(T)+'%. A szerviz rendbe teszi.',check:'A szerelő szerint minden rendben. Jó utat!'}[s.opt],'#7cff7c',240);say('Köszönjük a segítséget!','anya');}}
/* szerelő: a szervizautótól a munka helyéig sétál, dolgozik, visszamegy */
function drawMechanic(g,t){const s=P.sos;if(!s||s.step!=='help'||!P.tw)return;const f=s.t,gy=P.y,T=G.trip;
 const work=s.opt==='fuel'?PX+16:s.opt==='wheel'?PX+WHEELS[s.lw==='f'?1:0]+14:s.opt==='flat'?PX+WHEELS[s.fl==='r'?0:1]+14:PX+118;
 const home=P.tw.x+P.tw.dx+6;let x,walk=false,kneel=false,carry=null;
 if(f<205)return;if(f<250){x=lerp(home,work,(f-205)/45);walk=true;}else if(f<370){x=work;kneel=s.opt!=='quick'&&s.opt!=='check'&&s.opt!=='fuel';}else if(f<415){x=lerp(work,home,(f-370)/45);walk=true;}else return;
 if(s.opt==='wheel'&&f<330)carry=1;
 const st=walk?Math.sin(f*0.5)*2.2:0,hy=kneel?6:0,dir=f<250?-1:1;
 // lábak, overall (narancs, fényvisszaverő csík), fej, sapka
 line(g,'#24324a',x-1.2,gy-12+hy,x-1.2-st,gy+(kneel?-2:0),2);line(g,'#24324a',x+1.2,gy-12+hy,x+1.2+st,gy,2);
 frr(g,'#ff8f1f',x-3.6,gy-25+hy,7.2,14,2);R(g,'#e8f0f4',x-3.6,gy-19+hy,7.2,1.2);
 disc(g,'#f1c39a',x,gy-28.5+hy,3.2);frr(g,'#ffd84a',x-3.4,gy-32.6+hy,6.8,2.4,1);R(g,'#ffd84a',x+(dir<0?-5:1.6),gy-30.8+hy,3.4,0.9);
 const ha=kneel?Math.sin(t*0.6)*1.5:0;line(g,'#ff8f1f',x,gy-22+hy,x+dir*5,gy-16+hy+ha,1.6);
 if(kneel&&s.opt!=='fuel')line(g,'#9aa3ad',x+dir*5,gy-16+hy+ha,x+dir*8,gy-14+hy+ha,0.9);
 if(s.opt==='fuel'&&f>=250&&f<370){frr(g,'#d8433b',x-9,gy-20,6,8,1);line(g,'#1b1f26',x-6,gy-20,x-3,gy-26,0.8);}
 if(carry)wheel(g,x+dir*7,gy-12,0,false,7.5);}
/* SOS-panel: állapotjelentés zónánként és a segítség fajtái */
function drawSOSUI(g){const s=P.sos;if(!s||s.step!=='menu')return;const r=PANEL,T=G.trip,z=dzOf(T),hp=hpOf(T);
 frr(g,'rgba(14,14,10,0.95)',r[0],r[1],r[2],r[3],10);g.strokeStyle='#ffd84a';g.lineWidth=1.4;rrect(g,r[0],r[1],r[2],r[3],10);g.stroke();
 frr(g,'#ffd84a',r[0],r[1],r[2],18,10);R(g,'#ffd84a',r[0],r[1]+9,r[2],9);
 for(let k=0;k<r[2];k+=14)R(g,'rgba(0,0,0,0.12)',r[0]+k,r[1]+16,7,2);
 text(g,'SOS - Autómentő',r[0]+10,r[1]+5.5,'#1d1405',1.2,'left',null);text(g,fmt(T.money)+' Ft',r[0]+r[2]-8,r[1]+6,'#3a2a00',1,'right',null);
 const col=v=>v>0.6?'#ff6b6b':v>0.25?'#ffb347':'#7cff7c';
 text(g,'Állapot: '+hp+'%'+(T.lostW?' - nincs kerék':P.flat?' - defekt':T.fuel<3?' - nincs benzin':''),r[0]+10,r[1]+24,hp<30?'#ff6b6b':hp<60?'#ffb347':'#b7ffcf',1,'left',null);
 // kis autó-sziluett: a sérült zónák színezve
 const ax=r[0]+r[2]-92,ay=r[1]+21;frr(g,'#2b3037',ax,ay,84,12,4);frr(g,col(z.r),ax+1,ay+1,16,10,3);frr(g,col(z.s),ax+19,ay+1,46,10,2);frr(g,col(z.f),ax+67,ay+1,16,10,3);
 for(const [wx,k] of [[ax+15,'r'],[ax+68,'f']])disc(g,T.lostW===k?'#ff3b3b':P.flat===k?'#ffb347':'#14171b',wx,ay+12,3);
 text(g,'Eleje '+Math.round(z.f*100)+'%  Oldal '+Math.round(z.s*100)+'%  Hátul '+Math.round(z.r*100)+'%',r[0]+10,r[1]+38,'#cfd6df',1,'left',null);
 sosOpts().forEach((o,i)=>{const c=sosRow(i),af=T.money>=o.p;frr(g,o.k==='tow'?'#2a2412':'#1f2635',c[0],c[1],c[2],c[3],6);g.strokeStyle=o.k==='tow'?'rgba(255,216,74,0.6)':'rgba(255,255,255,0.14)';g.lineWidth=0.8;rrect(g,c[0],c[1],c[2],c[3],6);g.stroke();
  frr(g,'#ffd84a',c[0]+5,c[1]+5,14,14,4);text(g,String(i+1),c[0]+12,c[1]+9,'#1d1405',1,'center',null);
  text(g,o.nm,c[0]+25,c[1]+5,'#ffffff',1,'left',null);text(g,o.d,c[0]+25,c[1]+14.5,'#9fb0c2',1,'left',null);text(g,fmt(o.p)+' Ft',c[0]+c[2]-7,c[1]+5,af?'#ffd84a':'#ff8a8a',1,'right',null);});
 frr(g,'#3b4149',GO_BTN[0],GO_BTN[1],GO_BTN[2],GO_BTN[3],7);text(g,isTouch?'Mégse, megyünk tovább':'Enter: mégse',GO_BTN[0]+GO_BTN[2]/2,GO_BTN[1]+6.5,'#ffffff',1,'center',null);}
/* ---- forgókefés automata autómosó: 4 program + választható extrák ---- */
const WASH_PROGS=[{nm:'Gyors',p:1490,ph:['spray','rinse'],d:'Előmosás, öblítés'},
 {nm:'Alap',p:2490,ph:['spray','brush','rinse','dry'],d:'+ kefe, szárítás'},
 {nm:'Prémium',p:3990,ph:['spray','foam','brush','rinse','wax','dry'],d:'+ aktív hab, viasz',mood:1},
 {nm:'Extra',p:5490,ph:['spray','under','wheel','foam','brush','rinse','wax','dry','polish'],d:'+ alváz, felni, polír',mood:1}];
const WASH_ADD=[{k:'bug',nm:'Rovarmosó',p:590,ph:'bug',at:0},{k:'wheel',nm:'Felnikefe',p:690,ph:'wheel',at:2},{k:'ceramic',nm:'Kerámia',p:1490,ph:'ceramic',at:99},{k:'inside',nm:'Porszívó',p:1990}];
const WASH_NAME={spray:'Előmosás',under:'Alvázmosás',foam:'Aktív hab',brush:'Forgókefés mosás',rinse:'Öblítés',wax:'Meleg viasz',dry:'Szárítás',polish:'Polírozás',bug:'Rovaroldás',wheel:'Felnikefe',ceramic:'Kerámia bevonat'};
const washCard=i=>[PANEL[0]+8+i*74,PANEL[1]+40,70,88],washAdd=i=>[PANEL[0]+8+i*74,PANEL[1]+143,70,22];
function washPhases(pr,add){const ph=pr.ph.slice();for(const a of WASH_ADD)if(add[a.k]&&a.ph&&!ph.includes(a.ph))ph.splice(Math.min(a.at,ph.length),0,a.ph);return ph;}
function washPrice(pr,add){let p=pr.p;for(const a of WASH_ADD)if(add[a.k]&&!(a.ph&&pr.ph.includes(a.ph)))p+=a.p;return p;}
function enterWash(p){stat('washes');P.sub='wash';P.kmh=0;P.cruise=0;P.wash={step:'menu',t:0,x:p.x,add:{}};SFX.click();vib(15);say('Autómosó! Mindenki marad bent, ablakok fel!','apa');}
function washRoof(xr){const gy=P.y;return xr<8?gy-36:xr<20?gy-48:xr<62?gy-55:xr<76?gy-48:xr<95?gy-48+(xr-76)/19*20:gy-27;}
function updWash(){const w=P.wash,T=G.trip;w.t++;
 if(w.step==='menu'){for(let i=0;i<WASH_ADD.length;i++)if(K.num===i+5||inRect(TAP,washAdd(i))){const a=WASH_ADD[i];w.add[a.k]=!w.add[a.k];SFX.click();vib(8);TAP=null;K.num=0;}
  for(let i=0;i<WASH_PROGS.length;i++)if(K.num===i+1||inRect(TAP,washCard(i))){const pr=WASH_PROGS[i],ph=washPhases(pr,w.add),pp=washPrice(pr,w.add);book(-pp,'service','Autómosó: '+pr.nm+' program'+(Object.keys(w.add).filter(k=>w.add[k]).length?' + extrák':''));SFX.cash();
   Object.assign(w,{step:'run',t:0,prog:i,ph:ph,k:0,gx:PX+140,phase:ph[0],foam:0,foamDir:1,roof:washRoof(140),drip:0});P.haz=false;return;}
  if(K.enterKey||inRect(TAP,GO_BTN)){P.sub='drive';P.wash=null;P.stopCD=P.dist;SFX.clunk();}return;}
 if(w.step==='run'){const pr=WASH_PROGS[w.prog],ph=w.ph||pr.ph,PASS=110,k=Math.floor(w.t/PASS),u=(w.t%PASS)/PASS,ez=u<0.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
  if(k>=ph.length){w.step='done';w.t=0;T.dirt=0;P.sparkle=w.add.ceramic?320:200;let md=pr.mood||0;if(w.add.inside)md++;if(w.add.ceramic)T.ceramic=(T.km||0)+800;if(md)T.mood=Math.min(5,T.mood+md);
   say(w.add.inside?pick(['Milyen jó illat van!','Tiszta lett a hátsó ülés is!']):pick(['Csillog-villog!','Olyan, mint az új!','Még egyszer!']),pick(['anna','petra']));SFX.pick();return;}
  w.phase=ph[k];const fwd=k%2===0;w.gx=fwd?lerp(PX+140,PX-28,ez):lerp(PX-28,PX+140,ez);w.roof=washRoof(w.gx-PX);
  if(w.phase==='foam'){w.foam=Math.min(1,w.foam+0.02);w.foamDir=fwd?1:-1;}else if(w.phase==='brush'||w.phase==='rinse'){w.foam=Math.max(0,w.foam-0.012);}
  if(w.phase==='rinse'||w.phase==='spray')w.drip=Math.min(1,w.drip+0.02);else if(w.phase==='dry')w.drip=Math.max(0,w.drip-0.015);
  if(w.phase==='brush'||w.phase==='polish'||w.phase==='wheel')T.dirt=Math.max(0,(T.dirt||0)*0.985-0.002);
  if((w.phase==='spray'||w.phase==='rinse'||w.phase==='under'||w.phase==='wax'||w.phase==='bug'||w.phase==='ceramic')&&w.t%9===0)noise(0.12,0.05,0,3200);
  if((w.phase==='brush'||w.phase==='polish'||w.phase==='wheel')&&w.t%14===0)noise(0.18,0.06,0,600);if(w.phase==='dry'&&w.t%10===0)noise(0.15,0.07,0,1400);if(w.phase==='foam'&&w.t%12===0)noise(0.1,0.04,0,5000);return;}
 if(w.step==='done'&&w.t>90){P.sub='drive';P.wash=null;P.stopCD=P.dist;flash(T.ceramic>(T.km||0)?'Tiszta az autó, kerámia védelem 800 km-ig!':'Tiszta az autó! Jó utat!','#7cff7c',200);SFX.clunk();}}
function drawWashUI(g){const w=P.wash,r=PANEL,T=G.trip;if(!w||w.step!=='menu')return;
 frr(g,'rgba(12,15,24,0.95)',r[0],r[1],r[2],r[3],10);g.strokeStyle='#1e88e5';g.lineWidth=1.4;rrect(g,r[0],r[1],r[2],r[3],10);g.stroke();frr(g,'#1e88e5',r[0],r[1],r[2],18,10);R(g,'#1e88e5',r[0],r[1]+9,r[2],9);
 for(let k=0;k<5;k++)disc(g,'rgba(255,255,255,0.25)',r[0]+150+k*22+Math.sin(w.t*0.05+k)*4,r[1]+9+Math.sin(w.t*0.08+k*2)*3,2+k%2);
 text(g,'Forgókefés autómosó',r[0]+10,r[1]+5.5,'#ffffff',1.2,'left',null);text(g,fmt(T.money)+' Ft',r[0]+r[2]-8,r[1]+6,'#b7ffcf',1,'right',null);
 const d=Math.round((T.dirt||0)*100),dl='Piszkos: '+d+'%',bx=r[0]+16+textW(dl.toUpperCase());text(g,dl,r[0]+10,r[1]+24,d>60?'#ffb347':'#cfd6df',1,'left',null);R(g,'rgba(255,255,255,0.1)',bx,r[1]+26,50,3);R(g,d>60?'#ffb347':'#7fd1ff',bx,r[1]+26,0.5*d,3);
 if(T.ceramic>(T.km||0))text(g,'Kerámia védelem: még '+fmt(T.ceramic-(T.km||0))+' km',r[0]+r[2]-8,r[1]+24,'#9fe7ff',1,'right',null);
 WASH_PROGS.forEach((pr,i)=>{const c=washCard(i),best=i===2;frr(g,best?'#22304a':'#1f2635',c[0],c[1],c[2],c[3],7);g.strokeStyle=best?'#ffd84a':'rgba(255,255,255,0.14)';g.lineWidth=best?1:0.8;rrect(g,c[0],c[1],c[2],c[3],7);g.stroke();
  itemIcon(g,'carwash',c[0]+c[2]/2,c[1]+17);if(best){frr(g,'#ffd84a',c[0]+c[2]/2-25,c[1]-7,50,11,5);text(g,'AJÁNLOTT',c[0]+c[2]/2,c[1]-4,'#1d1405',1,'center',null);}text(g,pr.nm,c[0]+c[2]/2,c[1]+30,'#ffffff',1.2,'center',null);text(g,fmt(washPrice(pr,w.add))+' Ft',c[0]+c[2]/2,c[1]+42,'#ffd84a',1,'center',null);
  pr.d.split(', ').forEach((wd,j)=>text(g,wd,c[0]+c[2]/2,c[1]+54+j*9,'#9fb0c2',1,'center',null));
  for(let j=0;j<pr.ph.length;j++)disc(g,'#7fd1ff',c[0]+c[2]/2-(pr.ph.length-1)*2.5+j*5,c[1]+c[3]-5,1.3);if(!isTouch)text(g,String(i+1),c[0]+5,c[1]+4,'#6f7d8c',1,'left',null);});
 text(g,'Extrák (előbb ezeket válaszd):',r[0]+10,r[1]+133,'#9fb0c2',1,'left',null);
 WASH_ADD.forEach((a,i)=>{const c=washAdd(i),on=!!w.add[a.k];frr(g,on?'#1e88e5':'#1f2635',c[0],c[1],c[2],c[3],11);g.strokeStyle=on?'#bfe6ff':'rgba(255,255,255,0.18)';g.lineWidth=0.8;rrect(g,c[0],c[1],c[2],c[3],11);g.stroke();
  frr(g,on?'#ffffff':'#3b4149',c[0]+4,c[1]+6,10,10,5);if(on){line(g,'#1e88e5',c[0]+6.4,c[1]+11,c[0]+8.4,c[1]+13.2,1.2);line(g,'#1e88e5',c[0]+8.4,c[1]+13.2,c[0]+12,c[1]+8.4,1.2);}
  text(g,a.nm,c[0]+17,c[1]+4,'#ffffff',1,'left',null);text(g,'+'+fmt(a.p)+(isTouch?'':' ('+(i+5)+')'),c[0]+17,c[1]+13,on?'#e6f4ff':'#ffd84a',1,'left',null);});
 frr(g,'#3b4149',GO_BTN[0],GO_BTN[1],GO_BTN[2],GO_BTN[3],7);text(g,isTouch?'Most nem, tovább':'Enter: most nem, tovább',GO_BTN[0]+GO_BTN[2]/2,GO_BTN[1]+6.5,'#ffffff',1,'center',null);}
function wildHit(e){const big=['deer','boar','cow'].includes(e.tp),sp=P.kmh;G.shake=big?14:8;vib(big?[80,40,120]:[60]);
 if(big&&sp>25){damage(10+sp*0.25,'wild','f');if(P.sub!=='drive')return;const c=Math.round((25000+sp*400)/1000)*1000;book(-c,'service','Vadbaleset ('+({deer:'őz',boar:'vaddisznó',cow:'tehén'}[e.tp])+'): vadkár-ügyintézés, vontatás nélkül');P.kmh*=0.55;P.scare=1;
  flash('Vadbaleset! Javítás: '+fmt(c)+' Ft. Éjjel lassíts, dudálj!','#ff8a5a',300);if(sp>70&&Math.random()<0.15)flatTire();if(!P.hide.anna)scream(1080,0.8);}
 else{damage(3,'wild','f');P.kmh*=0.85;flash('Elütöttünk egy '+({fox:'rókát',hare:'nyulat'}[e.tp]||'állatot')+'... Figyelj jobban!','#ffb347',220);}
 e.dead=true;e.vy=0;}
function hit(msg,who){if(P.inv>0)return false;vib(180);G.trip.mood--;P.inv=100;G.shake=8;SFX.hit();say(msg||pick(['Jaj!','Vigyázz!','Apaaa!']),who||'anya');P.vF-=2.5;P.vR-=1.5;
 for(let k=0;k<8;k++)parts.push({type:'star',x:P.dist+105,y:P.y-22,vx:rnd(-1,2),vy:rnd(-3,-1),life:30,max:30,col:pick(['#ffeb3b','#ffffff','#ff9800']),world:true});checkMood();return true;}
function flatTire(){if(P.flat||(P.flatCD||0)>0)return;P.flatCD=36000;P.flat=Math.random()<0.5?'f':'r';SFX.pop();say('Defektet kaptunk!','apa');flash(G.trip.spare?'Defekt! Állj meg a szélső sávban a kerékcseréhez!':'Defekt, és nincs pótkerék! Állj meg a szélső sávban!','#ff8a8a',260);}

/* ---------- fogyasztás (l/100 km) ---------- */
function consumption(v,type,gas){if(v<3)return 0;let c=2.9+0.00033*v*v;if(type==='town'||type==='village')c+=4.0;if(gas>0)c+=10*gas*(1-v/185);
 const s=seg();if(s.q==='bad'||s.q==='cobble')c+=0.3;if(LEGS[G.leg].weather==='snow')c+=0.6;if(LEGS[G.leg].region==='alps')c+=0.4;const gr=P&&P.gr||0;c+=gr*185;return Math.max(0.2,c);}

/* ---------- frissítés ---------- */
const MONEY_R=[W-90,2,88,14];
/* boltra, kútra, autómosóra, étteremre... koppintva (vagy a haladási sávon az ikonjára) az autó odahúzódik és megáll */
const POI_W={fuel:120,hiper:150,kis:80,trafik:50,ujsag:52,burger:115,rest:130,garage:120,wash:125,jatszo:140};
/* ---- „Ki lát előbb…?” játék: egy utas kérdez, a keresett dolog felbukkan az út mellett (vagy az égen), rákoppintva +1 szív ---- */
const SPOT={cow:{acc:'tehenet',nom:'tehén',w:39,h:29},horse:{acc:'lovat',nom:'ló',w:42,h:36},mill:{acc:'szélkereket',nom:'szélkerék',w:20,h:98},
 stork:{acc:'gólyát',nom:'gólya',w:29,h:81},balloon:{acc:'hőlégballont',nom:'hőlégballon',w:32,h:0},redcar:{acc:'piros autót',nom:'piros autó',w:98,h:40}};
function spotBox(e,sx){const d=SPOT[e.tp];if(e.tp==='balloon')return [sx-6,84,d.w+12,66];return [sx-8,e.y-d.h-10,d.w+16,d.h+18];}
function updSpot(){const T=G.trip;
 if(P.spot){const e=P.spot.e,sx=e.x-P.dist+PX;if(!ents.includes(e)||sx+SPOT[e.tp].w<-30){say(pick(['Ott volt! Nem vetted észre?','Lemaradtunk, már elhaladtunk mellette!','Hú, az gyors volt!']),P.spot.who);P.spot=null;P.spotCD=rnd(4200,9000)|0;}return;}
 if(P.spotCD===undefined)P.spotCD=rnd(3600,6000)|0;
 if(P.sub!=='drive'||P.ev||P.auto||P.arriving||P.kmh<15||P.boarding>=0||P.flat)return;
 if(--P.spotCD>0)return;
 const s=segAtIn(LEG.segs,P.dist+W+300),k=pick(s.type==='town'?['redcar','balloon','stork','redcar']:s.type==='motorway'?['mill','balloon','redcar','cow','horse']:['cow','horse','mill','stork','balloon','redcar','cow']);
 const e={kind:'spot',tp:k,x:P.dist+W+240+Math.random()*160,y:ROADT-5,w:SPOT[k].w};ents.push(e);
 const who=pick(['anna','petra','anya']);P.spot={e:e,who:who};say('Ki lát előbb '+SPOT[k].acc+'?',who);flash(('Ki lát előbb '+SPOT[k].acc+'? Koppints rá!').toUpperCase(),'#ffe27a',260);}
function spotTap(tp){if(!P.spot)return false;const e=P.spot.e,sx=e.x-P.dist+PX;if(!inRect(tp,spotBox(e,sx)))return false;
 const T=G.trip,d=SPOT[e.tp];T.mood=Math.min(5,T.mood+1);T.spots=(T.spots||0)+1;e.found=G.t;SFX.win();vib([30,30,60]);
 say(pick(['Ott van a '+d.nom+'! Ügyes vagy!','Én is láttam! Ott a '+d.nom+'!','Juhú, megvan a '+d.nom+'!']),P.spot.who);flash('MEGVAN! +1 SZÍV','#7cff7c',140);
 P.spot=null;P.spotCD=rnd(4800,10800)|0;return true;}
function drawSpot(g,e,sx,t){const gy=e.y,x=sx,big=e.tp==='cow'||e.tp==='horse'||e.tp==='stork';if(big){g.save();g.translate(x,gy);g.scale(1.3,1.3);g.translate(-x,-gy);}
 if(e.tp==='cow'){ell(g,'rgba(0,0,0,0.2)',x+15,gy,13,2);for(const lx of [6,10,20,24])line(g,'#3a3a3a',x+lx,gy-8,x+lx,gy,1.6);ell(g,'#f4f4f2',x+15,gy-12,11,6.5);
  for(const [dx,dy,r] of [[-4,-2,2.6],[3,1,2.2],[6,-3,1.6]])disc(g,'#2a2a2a',x+15+dx,gy-12+dy,r);frr(g,'#f4f4f2',x+24,gy-19,7,6,2);disc(g,'#f2b8b8',x+30,gy-15,1.8);disc(g,'#111',x+27,gy-17,0.7);line(g,'#ccc',x+25,gy-19,x+24,gy-22,1);line(g,'#2a2a2a',x+4,gy-13,x+1,gy-6,1);}
 else if(e.tp==='horse'){ell(g,'rgba(0,0,0,0.2)',x+15,gy,13,2);for(const lx of [6,9,20,23])line(g,'#5a3a1e',x+lx,gy-9,x+lx,gy,1.7);ell(g,'#8a5a2e',x+15,gy-14,11,5.8);
  vpath(g,[[x+22,gy-17],[x+26,gy-26],[x+31,gy-25],[x+32,gy-22],[x+27,gy-20],[x+25,gy-14]]);g.fillStyle='#8a5a2e';g.fill();line(g,'#3a2210',x+23,gy-18,x+26,gy-27,1.6);disc(g,'#111',x+29,gy-24,0.6);line(g,'#3a2210',x+4,gy-15,x+1,gy-7,1.4);}
 else if(e.tp==='mill'){const cx=x+10,ty=gy-70;g.fillStyle='#eef1f4';g.beginPath();g.moveTo(cx-2.2,gy);g.lineTo(cx-1,ty);g.lineTo(cx+1,ty);g.lineTo(cx+2.2,gy);g.closePath();g.fill();
  const a=t*0.035;for(let k=0;k<3;k++){const b=a+k*TAU/3;line(g,'#f6f8fa',cx,ty,cx+Math.cos(b)*27,ty+Math.sin(b)*27,2);}disc(g,'#cfd6df',cx,ty,2.2);}
 else if(e.tp==='stork'){const cx=x+10;line(g,'#8a7a66',cx,gy,cx,gy-44,2.6);ell(g,'#7a5a32',cx,gy-46,10,3.4);ell(g,'#f6f6f4',cx+1,gy-52,5.4,4);frr(g,'#1c1c1c',cx-4,gy-53,6,3,1.4);
  line(g,'#f6f6f4',cx+5,gy-54,cx+6,gy-60,1.8);disc(g,'#f6f6f4',cx+6,gy-61,1.8);line(g,'#e8462a',cx+7,gy-61,cx+12,gy-60,1.2);}
 else if(e.tp==='balloon'){const cx=x+16,cy=108+Math.sin(t*0.02)*3;g.save();g.beginPath();g.arc(cx,cy,14,0,TAU);g.clip();const cols=['#e53935','#fdd835','#1e88e5','#43a047','#ff8f00'];for(let k=0;k<6;k++){g.fillStyle=cols[k%5];g.fillRect(cx-14+k*4.7,cy-14,4.8,28);}g.restore();
  g.fillStyle='#e53935';g.beginPath();g.moveTo(cx-10,cy+10);g.lineTo(cx+10,cy+10);g.lineTo(cx+3,cy+19);g.lineTo(cx-3,cy+19);g.closePath();g.fill();line(g,'#5a4632',cx-3,cy+19,cx-3,cy+25,0.6);line(g,'#5a4632',cx+3,cy+19,cx+3,cy+25,0.6);frr(g,'#8a5a2e',cx-4,cy+25,8,5,1);}
 if(big)g.restore();
 else if(e.tp==='redcar'){drawTraffic(g,{kind:'traffic',tp:'hatch',col:'#d32f2f',sty:e.sty===undefined?(e.sty=(Math.random()*3)|0):e.sty,x:e.x,y:gy,w:TW.hatch,h:TH.hatch,kmh:0,parked:true},x,null,false,t);}
 if(e.found&&G.t-e.found<90){const b=spotBox(e,x),k=(G.t-e.found)/90;g.strokeStyle='rgba(124,255,124,'+(1-k)+')';g.lineWidth=2;g.beginPath();g.ellipse(b[0]+b[2]/2,b[1]+b[3]/2,b[2]/2+6+k*10,b[3]/2+6+k*10,0,0,TAU);g.stroke();}}
function tapPOI(tp){if(!LEG||!P)return null;
 // a felső haladási sáv ikonjai
 if(G.stripHits&&tp.y>=50&&tp.y<=78){let best=null,bd=99;for(const h of G.stripHits){const dd=Math.abs(tp.x-h.x);if(dd<11&&dd<bd){bd=dd;best=h.p;}}if(best)return best;}
 // maga az épület a tájban
 if(tp.y<82||tp.y>ROADT+6)return null;let best=null,bd=1e9;
 for(const p of LEG.pois){if(!POI_W[p.type])continue;const sx=p.x-P.dist+PX,w=POI_W[p.type],x0=sx-(p.type==='hiper'?28:14),x1=sx+w;
  if(tp.x>=x0&&tp.x<=x1){const dd=Math.abs(tp.x-(x0+x1)/2);if(dd<bd){bd=dd;best=p;}}}
 return best;}
function tryStopAt(p){const rem=stopTarget(p)-P.dist,v=Math.max(0,P.kmh)*KPX,need=v*v/(2*0.32*KPX);
 if(rem<4){flash('Ezt már elhagytuk: '+poiName(p)+'.','#ffb347',110);return;}
 if(rem<need*0.92){flash('Túl közel van, ennyi idő alatt nem tudunk megállni: '+poiName(p)+'.','#ffb347',130);return;}
 if(P.auto&&P.auto.p===p){P.auto=null;flash('Megállás törölve.','#9fd8ff',80);return;}
 startAuto(p);}
function stopTarget(p){return p.type==='fuel'?p.x+38.4:p.x+(p.type==='hiper'?66:30)-60;}
/* ---- szervizsáv: a benzinkút, az autómosó és a boltok előtt lehajtó, saját sáv az út szélén, a végén felhajtó (falun belül nincs: ott az út szélén áll meg) ---- */
const SVC_DY=18,SVC_T=110,SVC_P={fuel:1,wash:1,kis:1,hiper:1,burger:1,trafik:1,ujsag:1,jatszo:1};
function svcZones(){if(LEG.svc)return LEG.svc;const zs=[];for(const p of LEG.pois){if(!SVC_P[p.type]||segAtIn(LEG.segs,p.x).type==='village')continue;
  const sp=stopTarget(p),a=sp-(p.type==='fuel'?110:150),b=sp+(p.type==='fuel'?190:150),o=zs[zs.length-1];
  if(o&&a-SVC_T<o.e+40){o.b=Math.max(o.b,b);o.e=o.b+SVC_T;o.ps.push(p);}else zs.push({s0:a-SVC_T,a:a,b:b,e:b+SVC_T,ps:[p]});}
 return LEG.svc=zs;}
function svcOf(p){for(const z of svcZones())if(z.ps.includes(p))return z;return null;}
function svcAt(x){for(const z of svcZones())if(x>=z.s0&&x<z.e)return z;return null;}
/* 1: fent a szervizsávban, 0: a főúton; a felhajtón fokozatosan visszatér a szélső sávba */
function svcK(){const z=P.svc;if(!z)return 0;return P.dist<=z.b?1:clamp(1-(P.dist-z.b)/(z.e-z.b),0,1);}
function pTY(){return LANE[P.lane]-(P.lane===0?SVC_DY*svcK():0);}
function svcIn(p){const z=P.svc;return !!z&&P.lane===0&&z.ps.includes(p)&&P.dist<=z.b&&Math.abs(P.y-(LANE[0]-SVC_DY))<3;}
function svcUpd(brake){const z=P.svc;
 if(z){if(P.lane!==0||P.dist>=z.e||P.dist<z.s0-60){P.svc=null;return;}if(K.dnP&&P.dist<z.b){K.dnP=false;P.svc=null;P.blink=90;}return;}
 if(P.lane!==0||P.sub!=='drive'||P.arriving||P.rev)return;const n=svcAt(P.dist);if(!n||P.dist>n.b-60)return;
 if(P.auto?n.ps.includes(P.auto.p):K.upP||brake&&P.kmh<60){P.svc=n;P.blink=90;return;}
 if(!P.auto&&!n.hint&&P.dist<n.a&&(LEG.svcHint||0)<3){n.hint=true;LEG.svcHint=(LEG.svcHint||0)+1;flash('Lehajtó: '+POI_NAME[n.ps[0].type]+'. Fel nyíllal vagy fékkel behajtasz.','#9fd8ff',160);}}
function drawSvc(g,L,dist){const snow=L.weather==='snow',wet=L.weather==='rain'||L.weather==='storm',base=snow?'#7b818b':wet?'#3e424a':'#52565d',t0=ROADT-8;
 for(const z of svcZones()){const x0=z.s0+50-dist+PX,xa=z.a+50-dist+PX,xb=z.b+112-dist+PX,x1=z.e+112-dist+PX;if(x1<-10||x0>W+10)continue;
  // aszfalt a lehajtóval és a felhajtóval (a főút szegélyvonalát is eltakarja)
  g.fillStyle=base;g.beginPath();g.moveTo(x0,ROADT+5);g.lineTo(x0,ROADT);g.quadraticCurveTo(xa-30,ROADT,xa,t0);g.lineTo(xb,t0);g.quadraticCurveTo(xb+30,t0,x1,ROADT);g.lineTo(x1,ROADT+5);g.closePath();g.fill();
  R(g,'rgba(0,0,0,0.12)',xa,t0,xb-xa,2);
  // szegélykő fent
  g.strokeStyle='#c9ccd0';g.lineWidth=1.6;g.beginPath();g.moveTo(x0,ROADT-0.8);g.quadraticCurveTo(xa-30,ROADT-0.8,xa,t0-0.8);g.lineTo(xb,t0-0.8);g.quadraticCurveTo(xb+30,t0-0.8,x1,ROADT-0.8);g.stroke();
  // szaggatott elválasztó vonal a főút és a szervizsáv között, a két végén rövidebb (be- és kihajtás)
  const lc=snow?'rgba(240,244,248,0.45)':'#e9ecef';for(let x=x0-((x0+dist)%12+12)%12;x<x1;x+=12){const xs=Math.max(x0,x),xe=Math.min(x1,x+(x<xa||x>xb?4:7));if(xe>xs)R(g,lc,xs,ROADT+4,xe-xs,0.9);}
  // nyíl a sávban: előre, a végén ferdén vissza a főútra
  g.save();g.globalAlpha=0.7;g.fillStyle='#f2f2ec';for(const ax of [xa+30,(xa+xb)/2]){if(ax>xb-40)continue;g.beginPath();g.moveTo(ax,t0+4.6);g.lineTo(ax+12,t0+4.6);g.lineTo(ax+12,t0+3);g.lineTo(ax+17,t0+5.4);g.lineTo(ax+12,t0+7.8);g.lineTo(ax+12,t0+6.2);g.lineTo(ax,t0+6.2);g.closePath();g.fill();}g.restore();}}
function stopChips(){const out=[],seen={};if(!LEG||!P)return out;for(const p of LEG.pois){if(p.type==='veda'||seen[p.type])continue;const rem=stopTarget(p)-P.dist;const d=kmBetween(LEG,P.dist,stopTarget(p));if(rem<8||d>2.5)continue;seen[p.type]=1;out.push({p:p,d:d});if(out.length>=3)break;}return out;}
function startAuto(p){P.auto={p:p,tx:stopTarget(p),type:p.type,cd:0};P.cruise=0;if(P.lane!==0&&autoFree(P.lane-1,false)){P.lastLane=P.lane;P.lane--;P.blink=120;P.auto.cd=50;}P.stopCD=undefined;SFX.click();vib(15);
 flash('Megállunk: '+poiName(p),'#7cd99c',150);}
/* ---- autopilóta: akadályok és forgalom az egyes sávokban ---- */
function autoHaz(e){return !(e.gone||e.fly||e.done||e.chase)&&(e.kind==='hole'||e.kind==='cone'||e.kind==='puddle'||e.kind==='animal'||e.kind==='debris'||e.kind==='traffic');}
function autoIn(e,l){if(l===0&&P.svc)return Math.abs(e.y-P.y)<9;return Math.abs(e.y-LANE[l])<10||(e.kind==='traffic'&&e.lane===l);}
/* a legközelebbi előttünk lévő dolog az l sávban: rés (px) és sebesség (km/h; álló akadálynál 0, kátyú/tócsa: soft) */
function autoLead(l,max){const fr=P.dist+112;let b=null;for(const e of ents){if(!autoHaz(e)||!autoIn(e,l))continue;const gap=e.x-fr;if(gap<-(e.w||20)*0.6||gap>max)continue;
  if(!b||gap<b.gap)b={e:e,gap:gap,v:e.kind==='traffic'?(e.cur||0):0,soft:e.kind==='hole'||e.kind==='puddle'};}return b;}
/* szabad-e az l sáv: mellettünk és előttünk nincs semmi, hátulról nem jön gyorsabb autó */
function autoFree(l,ahead){if(l<0||l>2)return false;const v=P.kmh,x0=P.dist-26,x1=P.dist+112+40+v*0.7;
 for(const e of ents){if(!autoHaz(e)||!autoIn(e,l))continue;const a=e.x,b=e.x+(e.w||20);if(b>x0&&a<x1)return false;
  if(e.kind==='traffic'&&(e.cur||0)>v+3&&b<=x0&&b>x0-60-((e.cur||0)-v)*6)return false;}
 if(ahead){const ld=autoLead(l,140+v*4.5);if(ld&&(ld.v<v-6||ld.gap<20+v*0.5))return false;}return true;}
function autoDrive(){const A=P.auto,L=LEGS[G.leg];const rem=A.tx-P.dist;let lim=seg().limit;const v=P.kmh,la=80+v*3;
 {const h=nextHp();if(h){const gap=h.x-(P.dist+112);if(gap>-40)lim=Math.min(lim,30+Math.max(0,gap)*0.012);}}/* hajtűkanyar előtt lassít */
 // sávválasztás: akadály vagy lassú jármű előtt kikerül, utána (és a cél előtt) visszahúzódik a szélső sávba
 A.cd=(A.cd||0)-1;const ld=autoLead(P.lane,900),settled=Math.abs(P.y-pTY())<3;
 if(A.cd<=0&&settled&&!P.hb&&!P.svc){const block=ld&&ld.gap<la&&(ld.v<2||(ld.v<lim-15&&rem>600&&ld.gap<la*0.8));let to=null;
  if(block){for(const l of (P.lane===0?[1]:[P.lane-1,P.lane+1]))if(autoFree(l,true)){to=l;break;}if(to===null&&ld.soft){/* kátyú, tócsa: ha nincs hely, lassan átmegy rajta */}}
  else if(P.lane>0&&autoFree(P.lane-1,true))to=P.lane-1;
  if(to!==null){P.lastLane=P.lane;P.lane=to;P.blink=120;A.cd=45;}}
 // követés: a rés szerint lassít vagy gyorsít (álló akadály előtt megáll, kátyún, tócsán lassan megy át)
 if(ld){if(ld.soft){if(ld.gap<la)lim=Math.min(lim,Math.max(25,30+ld.gap*0.2));}
  else{const safe=14+v*0.4,dec=0.3*KPX,u=ld.v*KPX;lim=Math.min(lim,Math.sqrt(u*u+2*dec*Math.max(0,ld.gap-safe))/KPX,ld.gap<safe?Math.max(0,ld.v-3):999);}}
 for(const e of ents)if(e.kind==='animal'&&!e.gone&&e.y>ROADT-4&&e.y<ROADB+4){const gap=e.x-(P.dist+112);if(gap>-20&&gap<la)lim=Math.min(lim,Math.max(10,gap*0.25));}
 let stopAt=rem;if(P.lane!==0||!settled&&!P.svc){/* a cél előtt csak a szélső sávból áll meg; ha mellettünk még foglalt, lassan továbbgurul a célig */
  if(rem>75||autoFree(P.lane-1,false))stopAt=Math.max(0,rem-70);else lim=Math.min(lim,12);}for(const l of LEG.lights){const gap=l.x-(P.dist+114);const need=Math.pow(P.kmh*KPX,2)/(2*0.45*KPX)+2;if(gap>need*(lightState(l,G.t)==='yellow'?1:0.6)&&gap<rem&&lightState(l,G.t)!=='green')stopAt=Math.min(stopAt,gap);}
 const dec=0.32*KPX;const vd=Math.sqrt(2*dec*Math.max(0,stopAt))/KPX;return Math.min(lim,vd,stopAt<3?0:999);}
/* ---- hajtűkanyarok: 35 km/h fölött megcsúszik az autó (szalagkorlát, oldalsérülés); előtte figyelmeztetés ---- */
function nextHp(){if(!LEG.hps)return null;const fr=P.dist+112;for(const h of LEG.hps)if(h.x>fr-40)return h;return null;}
function hairpins(){if(!LEG.hps||!LEG.hps.length)return;const fr=P.dist+112,pf=P.hpPrev===undefined?fr:P.hpPrev;P.hpPrev=fr;if(P.sub!=='drive')return;
 for(const h of LEG.hps){if(!h.warned&&h.x>fr&&h.x-fr<0.22/LEG.kmPerPx&&P.kmh>40){h.warned=true;flash('Hajtűkanyar ('+h.n+'.) következik: lassíts 30 km/h-ra!','#ffcf33',140);tone(880,0.12,'square',0.05);}
  if(h.x>pf&&h.x<=fr){if(P.kmh>36){const over=P.kmh-36;P.kmh=Math.max(12,P.kmh*0.55);screech(1);vib([40,30,80]);G.shake=12;
    flash('Túl gyors a '+h.n+'. hajtűben! Nekicsúsztál a korlátnak.','#ff8a5a',220);damage(Math.round(5+over*0.35),'kanyar','s');}
   else flash(h.n+'. hajtűkanyar, '+h.alt+' m','#9fd8ff',70);}}}
/* ---- alagút: behajtáskor rövid üzenet (és ha nem ég a lámpa, figyelmeztetés) ---- */
function tunnels(){if(!LEG.tunnels||P.sub!=='drive')return;const fr=P.dist+112;for(const tu of LEG.tunnels){if(!tu.in&&fr>=tu.x0&&fr<tu.x1){tu.in=true;flash('Alagút, '+fmt(tu.km,1)+' km'+(P.lightMode<2?': lámpát fel (L)!':''),P.lightMode<2?'#ffcf33':'#9fd8ff',160);}}}
/* ---- országhatár: tábla, üzenet az ország nevével és sebességhatáraival ---- */
function borders(){if(!LEG.borders)return;const x=P.dist+56;for(const b of LEG.borders){if(!b.done&&x>=b.x){b.done=true;if(P.sub!=='drive'||x-b.x>2000)continue;const C=CTRY[b.cc]||CTRY.HU;
  flash('Határ: '+C.n+' ('+C.l.split(' · ')[0]+') - 50 / '+C.co+' / '+C.mw+' km/h','#7fd1ff',360);tone(660,0.12,'sine',0.06);tone(990,0.18,'sine',0.06,0.14);}}}
function lightStage(p){return p.lightMode===2&&(p.fogF||p.fogR)?4:p.lightMode;}
function updPlay(){if(G.shake>0&&!G.paused)G.shake--;if(K.gpsP){K.gpsP=false;if(P&&!MG&&typeof openGPS==='function')openGPS();}
 if(P&&!G.paused&&!MG&&(K.logP||TAPD&&inRect(TAPD,MONEY_R))){K.logP=false;TAPD=null;if(typeof openLedger==='function')openLedger('play');return;}
 if(P&&!G.paused&&!MG&&P.sub==='drive'&&TAPD&&G.helpBtn&&inRect(TAPD,G.helpBtn)){K.helpTap=true;TAPD=null;}
 if(P&&!G.paused&&!MG&&P.sub==='drive'&&!P.arriving&&(typeof TM==='undefined'||TM.era==='now'&&!TM.fx)){if(TAPD&&tiltOn())TAPD={x:TAPD.x,y:TAPD.y-scrDy(TAPD.x)};if(TAPD&&spotTap(TAPD))TAPD=null;if(TAPD){for(const c of (G.chips||[]))if(inRect(TAPD,c.r)){if(c.cancel){P.auto=null;flash('Megállás törölve.','#9fd8ff',80);}else if(!P.flat&&!P.rev)startAuto(c.p);TAPD=null;break;}
  if(TAPD&&!P.flat&&!P.rev){const p=tapPOI(TAPD);if(p){TAPD=null;tryStopAt(p);}}}
  if(K.stopP){if(P.auto){P.auto=null;flash('Megállás törölve.','#9fd8ff',80);}else{const c=stopChips()[0];if(c)startAuto(c.p);}}}const L=LEGS[G.leg],t=G.t,T=G.trip;if(K.pauseP&&!MG)G.paused=!G.paused;if(G.paused)return;
 if(MG){updMini();engine(P.engineOff?0:850,0);return;}
 if(typeof tmPre==='function'&&tmPre())return;/* időgép: töltés, átmenet, korszak (time.js) */
 updLooseW();if(K.sosP)openSOS();
 const s=seg();
 if(s!==P.lastSeg){segLeave(P.lastSeg);P.lastSeg=s;segEnter(s);const ln=locName(s.name||''),nm=s.type==='motorway'?s.name+' autópálya':s.type==='country'?(s.serp?s.name+' (szerpentin)':'Országút'):/-hágó$/.test(s.name||'')?s.name+', '+(ALT[s.name]||'')+' m':(ln!==s.name?ln+' ('+s.name+')':(s.name||''))+(s.type==='town'?' (város)':' (falu)');G.segInfo={txt:nm+' - '+QNAME[s.q]+' - '+s.limit+' km/h',t:220};}
 // beszállás az indulásnál
 if(P.boarding>=0){P.boarding++;let all=true;for(const w of P.walk){w.t++;if(w.x<w.tx){w.x+=0.6;all=false;}else if(w.y<P.y+3){w.y+=0.4;all=false;}}
  if(P.boarding===20)say('Mindenki beszáll! Indulunk nyaralni!','apa');
  if(all&&P.walk.length){P.walk=[];P.hide={};SFX.clunk();}if(!P.walk.length){P.door=Math.max(0,P.door-0.05);if(P.door<=0){P.boarding=-1;say('Kösd be magad, Anna!','anya');G.banner=200;}}
  susp(0,0);return;}
 if(P.sub==='pump'){updPump();engine(850,0);susp(0,0);idleTraffic();return;}
 if(P.sub==='shop'){updShop();engine(850,0);susp(0,0);idleTraffic();return;}
 if(P.sub==='rest'){updRest();engine(850,0);susp(0,0);idleTraffic();return;}
 if(P.sub==='wash'){updWash();engine(P.wash&&P.wash.step==='run'?0:850,0);susp(0,0);idleTraffic();return;}
 if(P.sub==='sos'){updSOS();engine(P.engineOff?0:850,0);susp(0,0);idleTraffic();return;}
 if(P.sub==='total'){updTotal();engine(0,0);susp(0,0);return;}
 if(P.sub==='repair'){updRepair();engine(850,0);susp(0,0);idleTraffic();return;}
 if(P.sub==='fix'){updFix();idleTraffic();susp(0,0);return;}
 // lámpák, kapcsolók
 if(K.lightP){const n=(lightStage(P)+1)%5;P.lightMode=[0,1,2,3,2][n];P.fogF=P.fogR=n===4;SFX.click();flash(['Világítás kikapcsolva','Helyzetjelző','Tompított fényszóró','Reflektor (távolsági)','Tompított + ködlámpák'][n],'#9fd8ff',90);}
 if(K.fogP){const st=(P.fogF?1:0)+(P.fogR?1:0);const n=(st+1)%3;P.fogF=n>=1;P.fogR=n>=2;SFX.click();flash(['Ködlámpák kikapcsolva','Első ködlámpa','Első és hátsó ködlámpa'][n],'#9cff9c',90);}
 if(K.hazP){P.haz=!P.haz;SFX.click();}
 if(K.radioP){radioNext();}
 K.doorP=false;P.doorsOpen=!!(P.arriving&&P.kmh<0.5&&P.arriveT>=90);/* az ajtók maguktól nyílnak és csukódnak, amikor a család ki- vagy beszáll */
 if(K.revP){if(Math.abs(P.kmh)<1){P.rev=!P.rev;SFX.clunk();flash(P.rev?'Hátramenet (R)':'Előremenet','#ffffff',80);}else flash('Előbb állj meg a sebességváltáshoz!','#ffb347',90);}
 const flashing=K.flash;if(flashing&&!P.flashOn)yieldAhead('fény');P.flashOn=flashing;
 P.door=P.doorsOpen?Math.min(1,P.door+0.05):Math.max(0,P.door-0.05);
 // gáz / fék / sebesség
 if(K.hbP){P.hb=!P.hb;SFX.clunk();vib(20);flash(P.hb?'Kézifék behúzva':'Kézifék kiengedve','#ffffff',80);}
 const CRUISE=[0,50,70,90,110,130];
 if(K.cruiseP)K.cruiseTap=true;
 if(K.cruiseSet!==undefined&&K.cruiseSet!==null){setCruise(K.cruiseSet);K.cruiseSet=null;}
 if(K.cruiseTap){K.cruiseTap=false;if(P.cruise)setCruise(0);else if(P.kmh<25)flash('A tempomat 30 km/h felett kapcsolható be.','#9fd8ff',120);else setCruise(clamp(Math.round(P.kmh/5)*5,30,130));}
 const rawB=K.brake||K.pump;
 if(!P.rev&&P.sub==='drive'&&!P.auto&&!P.arriving&&!(P.lane===0&&needRest())&&rawB&&Math.abs(P.kmh)<0.2&&!P.hb&&P.boarding<0){P.revT=(P.revT||0)+1;if(P.revT===50){P.rev=true;SFX.click();flash('Hátramenet: fékkel tolatsz, gázzal vissza előremenetbe','#9fd8ff',150);}}else if(!rawB)P.revT=0;
 if(P.rev&&K.gas&&P.kmh>-0.3){P.rev=false;P.revT=-9999;}
 let brake=rawB;let gas=K.gas&&!P.engineOff&&!P.arriving;let a=0;let autoV=-1;
 if(P.auto&&(K.brake||K.upP||K.dnP||K.revP||P.flat||P.sub!=='drive'||P.arriving)){P.auto=null;if(K.brake||K.upP||K.dnP)flash('Megállás törölve.','#9fd8ff',80);}
 if(P.auto){autoV=autoDrive();gas=!P.engineOff&&!P.hb&&P.door<0.05&&P.kmh<autoV-0.6;brake=false;}
 if(brake&&P.cruise){P.cruise=0;flash('Tempomat kikapcsolva (fék)','#9fd8ff',80);}
 if(P.cruise&&!gas&&!P.rev&&!P.hb&&!P.engineOff&&!P.arriving&&P.door<0.05){const tg=Math.min(P.cruise,seg().limit>=P.cruise?P.cruise:P.cruise);if(P.kmh<tg-0.4)gas=true;else if(P.kmh<tg+0.4){P.kmh=lerp(P.kmh,tg,0.05);P.cruiseHold=true;}}
 if(P.hb){if(gas&&t%90===0)flash('Be van húzva a kézifék! (B / KÉZIFÉK)','#ffb347',80);gas=false;if(Math.abs(P.kmh)>0.5){P.kmh+=P.kmh>0?-0.7:0.7;if(t%6===0&&P.kmh>15)noise(0.08,0.12,0,2500);}else P.kmh=0;}
 if(gas&&P.door>0.05){gas=false;}
 const bk=L.weather==='snow'?0.3:L.weather==='rain'||L.weather==='storm'?0.38:0.5;
 if(P.arriving){P.kmh=Math.max(0,P.kmh-1.2);P.arriveT++;}
 else if(P.rev){const rb=rawB&&!P.hb&&P.door<0.05&&!P.engineOff;if(rb){a=0.06;P.kmh=Math.max(-15,P.kmh-a);}else P.kmh=Math.min(0,P.kmh+0.04);if(K.gas)P.kmh=Math.min(0,P.kmh+bk);}
 else{if(gas){a=0.15*(1-Math.pow(P.kmh/CAR.top,2))*(P.flat?0.5:1)*(L.weather==='snow'?0.7:1);if(P.cruise&&!K.gas)a=Math.min(a,Math.max(0.02,(P.cruise-P.kmh)*0.03));P.kmh+=a;}
  else if(!P.cruiseHold)P.kmh-=0.012+0.0000035*P.kmh*P.kmh;P.cruiseHold=false;
  if(brake)P.kmh-=bk;
  {const gr=P.gr||0;if(P.kmh>1&&!P.hb)P.kmh-=0.5886*gr;/* g*sin(lejtő), km/h per képkocka */
   if(P.cruise&&!K.gas&&!brake&&P.kmh>P.cruise+0.5)P.kmh-=Math.min(0.25,(P.kmh-P.cruise)*0.12);}/* lejtőn a tempomat visszafog (motorfék) */
  if(P.flat)P.kmh=Math.min(P.kmh,38);P.kmh=clamp(P.kmh,0,CAR.top);const vmx=hpMax();if(P.kmh>vmx)P.kmh=Math.max(vmx,P.kmh-0.3);}
 let autoBrk=false;if(P.auto&&autoV>=0&&P.kmh>autoV){const d=Math.min(0.45,P.kmh-autoV+0.012);P.kmh=Math.max(0,P.kmh-d);autoBrk=d>0.05;}
 let autoEnd=false;if(P.auto&&P.lane===0&&Math.abs(P.y-pTY())<3){const rem=P.auto.tx-P.dist;if(rem<=0.5||P.kmh*KPX>=rem||(rem<2.5&&P.kmh<1.2)){P.kmh=Math.max(0,rem)/KPX;autoEnd=true;}}
 P.brake=brake||autoBrk||P.arriving&&P.kmh>0.5;if(P.rev)P.brake=K.gas&&P.kmh<-0.3;
 // fáradás: valós idejű folyamatos vezetés (60 képkocka = 1 mp)
 {if(P.msCD>0)P.msCD--;if(P.sub==='drive'&&Math.abs(P.kmh)>3&&!P.arriving)T.driveS=PROF.easy?0:(T.driveS||0)+1/60;const F=T.driveS||0,D=clamp((F-1800)/900,0,1);
  if(F>=1500&&!P.fw25){P.fw25=true;flash('25 perce vezetsz. Hamarosan tarts pihenőt!','#ffcf33',240);}
  if(F>=1800&&!P.fw30){P.fw30=true;flash('Apa elfáradt: 30 perce vezet! Állj félre pihenni.','#ff8a5a',320);say('Kezdek elálmosodni...','apa');tone(660,0.15,'sine',0.08);tone(520,0.25,'sine',0.08,0.17);}
  if(F<1500){P.fw25=false;P.fw30=false;}
  if(P.ms){P.ms.t++;const u=P.ms.t/P.ms.len;if(u<0.85)P.y+=0.07*(0.4+D)*P.ms.dir;if(P.ms.t>=P.ms.len){P.ms=null;flash('Majdnem elaludtál! Állj meg pihenni!','#ff6b6b',200);vib([60,40,60]);SFX.honk();setTimeout(()=>hornSet(false),10);}}
  else if(D>0&&P.sub==='drive'&&P.kmh>20&&!(P.msCD>0)&&Math.random()<0.0004+D*0.0016)P.msCD=1200,P.ms={t:0,len:Math.round(50+D*70),dir:P.lane===0?1:P.lane===2?-1:pick([-1,1])};
  G.drowsy=D;G.eyelid=P.ms?Math.sin(Math.PI*Math.min(1,P.ms.t/P.ms.len)):0;}
 // satufék: féknyom, gumicsikorgás, az utasok előrebillennek (sikoly nélkül)
 {const hard=brake&&!P.rev&&P.kmh>45&&P.sub==='drive';P.brakeT=hard?(P.brakeT||0)+1:0;P.skids=P.skids||[];
  if(hard&&P.kmh>50){if(!P.skid||Math.abs(P.skid.y-P.y)>0.8){P.skid={x0:P.dist,x1:P.dist,y:P.y};P.skids.push(P.skid);if(P.skids.length>30)P.skids.shift();}P.skid.x1=P.dist;if(t%8===0)screech(Math.min(1,P.kmh/100));}else P.skid=null;
  if(hard&&P.brakeT===6&&P.kmh>55&&!(P.scareCD>0)){P.scare=1;P.scareCD=300;vib([30,20,60]);}/* satufékkor csak a gumi csikorog, sikoly nincs */
  if(P.scareCD>0)P.scareCD--;P.scare=Math.max(0,(P.scare||0)-0.005);
  const lt=P.rev?0:brake&&P.kmh>3?Math.min(1,P.kmh/45)*2.4:gas?-0.5*Math.min(1,P.kmh/60+0.3):0;P.lean=lerp(P.lean||0,lt,lt>(P.lean||0)?0.22:0.08);}P.gasF=gas?a/0.15:0;
 let pxf=P.kmh*KPX;if(P.dist+pxf<0){pxf=-P.dist;P.kmh=0;}P.dist+=pxf;P.ang+=pxf/WR;
 // lejtő az autó alatt (fizika) és a kép dőlése (lassan követi, a valósnál kicsit meredekebbnek mutatva)
 P.gr=gradeAt(LEG,P.dist+56);P.tilt=lerp(P.tilt||0,clamp(P.gr*1.1,-0.13,0.13),0.08);
 hairpins();borders();tunnels();
 if(autoEnd){P.dist=P.auto.tx;P.kmh=0;P.auto=null;P.stopCD=undefined;}
 // km, benzin, kaja
 const dkm=Math.abs(pxf)*LEG.kmPerPx;T.km+=dkm;P.avgKm+=dkm;{const wt=L.weather;T.dirt=Math.min(1,(T.dirt||0)+dkm*0.0025*(T.ceramic>T.km?0.35:1)*(wt==='snow'?4:wt==='rain'||wt==='storm'?3:1)*(seg().q==='bad'||seg().q==='cobble'?2:1));}
 const c=consumption(Math.abs(P.kmh),s.type,P.gasF);P.instCons=c;let dl=c/100*dkm;if(P.kmh<3&&!P.engineOff)dl=0.00004;
 if(!P.engineOff){T.fuel=Math.max(0,T.fuel-dl);T.fuelUsed+=dl;P.avgL+=dl;}
 if(T.lostW&&Math.abs(P.kmh)>2){if(t%5===0)noise(0.07,0.05,0,3400);if(t%3===0)parts.push({type:'dot',x:P.dist+WHEELS[T.lostW==='f'?1:0]-4,y:P.y-1,vx:rnd(-2.4,-0.6),vy:rnd(-1.6,-0.3),life:14,max:14,col:pick(['#ffd27a','#fff3c4','#ffb347']),world:true});}
 if(T.fuel<=0&&!P.engineOff){P.engineOff=true;flash('Kifogyott a benzin! 10 liter: 25 000 Ft (Enter / SOS)','#ff8a8a',99999);say('Elfogyott a benzin...','apa');}
 if(P.engineOff&&K.enterP){book(-25000,'service','Autómentő: 10 liter benzin');T.fuel=10;P.engineOff=false;G.msg=null;flash('Megjött a segítség: 10 liter a tankban.','#7cff7c');SFX.cash();}
 if(T.fuel<7&&t%600===0&&!P.engineOff){flash('Tartalék! Kevés a benzin, tankolj a következő kútnál!','#ffb347');tone(660,0.2,'square',0.05);}
 T.food=Math.max(0,T.food-0.0003*LEG.ts);T.baby=crewHas('atti')?Math.max(0,T.baby-0.00014*LEG.ts):100;
 if(P.cranky&&P.sub==='drive'){P.crankyT=(P.crankyT||0)+1;if(P.crankyT%540===270){say(pick(['Unatkozom!','Mikor érünk már oda?','Álljunk meg!','Pisilni kell!','Éhes vagyok!']),pick(['anna','petra']));if(!P.hide.atti&&crewHas('atti')&&Math.random()<0.5)scream(880,0.5);}}
 if(T.food<=0){if(++P.hungerT%1500===0){(PROF.easy||T.mood--);say('Éhesek vagyunk!','petra');flash('Elfogyott a kaja! (-1 kedv) Vegyél egy boltban!','#ff8a8a');checkMood();}}
 // motorhang
 const gears=[0,20,38,60,90,125,186];let gi=1;while(gi<gears.length-1&&P.kmh>gears[gi])gi++;const av=Math.abs(P.kmh);let gi2=1;while(gi2<gears.length-1&&av>gears[gi2])gi2++;const rpm=P.engineOff?0:850+(av-gears[gi2-1])/(gears[gi2]-gears[gi2-1])*4600;engine(rpm,clamp(P.gasF*(1+Math.max(0,P.gr||0)*8),0,1));P.rpm=rpm;P.gear=P.rev?'R':av<1?'N':gi2;
 // sávváltás (előbb a szervizsáv: lehajtó, lemondás)
 svcUpd(brake);if(!P.arriving){if(K.upP&&P.lane>0){P.lastLane=P.lane;P.lane--;P.blink=120;}if(K.dnP&&P.lane<2){P.lastLane=P.lane;P.lane++;P.blink=120;}
  if(K.honkP){SFX.honk();yieldAhead('duda');for(const e of ents){const d=e.x-(P.dist+110);if(e.kind==='animal'&&d<260&&d>-60&&!e.flee){e.flee=true;e.tp==='cow'?SFX.moo():SFX.baa();}}}}
 const ty=pTY(),dy=ty-P.y,grip=L.weather==='snow'?0.55:(L.weather==='rain'||L.weather==='storm')?0.7:1;
 // sima sávváltás: az oldalirányú sebesség fokozatosan nő és csökken (S-görbe), nincs rántás
 {/* a sávváltás a sebességgel exponenciálisan gyorsul */const sp=Math.min(Math.abs(P.kmh),130)/130,f=Math.expm1(2*sp)/Math.expm1(2),vmax=(0.2+0.45*f)*grip,amax=(0.012+0.03*f)*grip;const vd=clamp(dy*(0.055+0.05*f),-vmax,vmax);P.vy=(P.vy||0)+clamp(vd-(P.vy||0),-amax,amax);P.y+=P.vy;
  if(Math.abs(dy)<0.06&&Math.abs(P.vy)<0.015){P.y=ty;P.vy=0;}}
 if(T.airbag===1){P.abT=(P.abT||0)+1;if(P.abT>150)T.airbag=2;}
 {const bo=(t%40)<20,bl=P.blink>0||P.haz||(P.flat&&P.sub==='drive');if(bl&&bo!==P.lastBo)blinkTick(bo);P.lastBo=bo;}if(P.flat&&P.sub==='drive'&&P.kmh>3){const rr=Math.floor(P.ang/TAU);if(rr!==P.lastRot){P.lastRot=rr;noise(0.07,0.2,0,240);G.shake=Math.max(G.shake||0,1.2);}}
 if(P.blink>0)P.blink--;if(P.inv>0)P.inv--;
 // futómű
 susp(P.gasF,brake?1:0);
 // forgalom, akadályok
 while(!P.arriving&&nextSpawn<P.dist+W+150){spawnAt(nextSpawn);const sn=segAtIn(LEG.segs,nextSpawn);nextSpawn+=sn.type==='motorway'?rnd(260,440):rnd(320,560);}
 updEnts();
 // közlekedési lámpák
 for(const l of LEG.lights){const front=P.dist+112;if(!l.passed&&front>l.x){l.passed=true;if(front-l.x<8&&lightState(l,t)==='red'&&P.kmh>5){book(-30000,'fine','Bírság: áthajtás a piros lámpán');(PROF.easy||T.mood--);SFX.siren();flash('Piros lámpán hajtottál át! Bírság: 30 000 Ft, -1 kedv','#ff8a8a',260);say('Ez piros volt!','anya');checkMood();}}}
 // benzinkút
 for(const p of LEG.pois){if(p.type!=='veda'||p.passed)continue;const front=P.dist+112;if(front>p.x+8&&front-p.x<400){p.passed=true;const lim=s.limit,over=P.kmh-lim;
   if(over>5){const fine=over<=15?15000:over<=25?30000:over<=35?45000:over<=45?60000:100000;p.flash=14;book(-fine,'fine','Traffipax (VÉDA): '+Math.round(P.kmh)+' km/h, '+lim+' km/h-s szakasz');tone(1800,0.05,'square',0.08);vib(150);flash('Villant a traffipax! '+Math.round(P.kmh)+' km/h a '+lim+'-es szakaszon. Bírság: '+fmt(fine)+' Ft','#ff8a8a',300);say('Ez most villant...','anya');}}}
 const stopOK=Math.abs(P.dist-(P.stopCD===undefined?-1e9:P.stopCD))>260;
 if(stopOK&&!P.auto&&Math.abs(P.kmh)<1&&P.lane===0&&!P.flat&&!P.arriving&&!P.rev)for(const p of LEG.pois){if(p.type==='veda'||p.type==='fuel'||svcOf(p)&&!svcIn(p))continue;const dx=(P.dist+60)-(p.x+(p.type==='hiper'?66:30));
  if(Math.abs(dx)<40){if(p.type==='rest')startRest(p);else if(p.type==='wash')enterWash(p);else enterShop(p.type);return;}}
 for(const st of LEG.stations){const flapX=P.dist+13.6,fp=LEG.pois.find(p=>p.type==='fuel'&&p.x===st);if(fp&&svcOf(fp)&&!svcIn(fp))continue;for(const q of [st+40,st+104])if(stopOK&&!P.auto&&P.lane===0&&Math.abs(q+12-flapX)<30&&Math.abs(P.kmh)<1&&!P.flat&&!P.arriving){P.sub='pump';P.pump={step:'nozzle',liters:0,q:q,msg:'',start:T.fuel,t:0};P.hide.apa=1;SFX.click();vib(15);
  if(P.ev&&P.ev.type==='pee'){P.ev=null;flash('Anna elszaladt a mosdóba. Megkönnyebbült!','#7cff7c');}return;}}
 // megállós események
 if(P.ev){const d=EVDEF[P.ev.type];
  if(d){P.ev.t--;if(P.lane===0&&P.kmh<1){P.ev.stopT++;if(P.ev.stopT===1)for(const w of d.out)P.hide[w]=1;if(P.ev.stopT>=d.stop)evDone();}
   else if(P.ev.stopT>0){for(const w of d.out)P.hide[w]=0;P.ev.stopT=0;}
   if(P.ev&&P.ev.t<=0)evFail();}
  else if(P.ev.type==='help'){/* v2.43: nincs minijáték: elég megállni mögötte vagy előtte a szélső sávban, és megnyomni a SEGÍTEK (kézfogás) gombot */
   const ev=P.ev,he=ents.find(e=>e.help&&e.x===ev.x),front=P.dist+112,ew=he?he.w:60;
   if(ev.hs){ev.hs++;P.kmh=0;if(ev.hs===40)SFX.click();if(ev.hs===150){const r=ev.kind==='truck'?pick([8000,10000,12000]):pick([5000,6000,8000]);book(r,'income',ev.kind==='truck'?'Segítség: kamionos rakodás':'Segítség: bikázás');SFX.cash();
     G.trip.mood=Math.min(5,G.trip.mood+1);stat('helps');flash('Köszönjük a segítséget! Kaptál '+fmt(r)+' Ft-ot. (+1 kedv)','#7cff7c',260);say(pick(['Apa egy hős!','Ügyes voltál, Apa!','Milyen kedves ember volt!']),pick(['anna','petra','anya']));}
    if(ev.hs>=200){P.hide.apa=0;if(he){he.help=null;he.parked=false;he.kmh=he.base=60;he.lane=isMW(he.x)?1:he.lane;he.ty=LANE[Math.max(0,he.lane)];}P.ev=null;P.stopCD=P.dist;}return;}
   const near=P.lane===0&&Math.abs(P.kmh)<1&&((front<=ev.x+4&&ev.x-front<95)||(P.dist>=ev.x+ew-4&&P.dist-(ev.x+ew)<95));ev.near=near;
   if(near&&(K.enterKey||K.helpTap)){K.helpTap=false;K.enterKey=false;ev.hs=1;ev.side=front<=ev.x+4?-1:1;P.hide.apa=1;SFX.click();vib(20);say(pick(['Segíthetek valamiben?','Jó napot! Segítek!']),'apa');return;}
   if(front>ev.x+ew+260)P.ev=null;}
  else if(P.ev.type==='police'){const pdm=(P.ev.x-(P.dist+112))*LEG.kmPerPx;if(P.ev.warn<1&&pdm<0.2&&pdm>0&&P.kmh>s.limit+5){P.ev.warn=1;tone(1320,0.07,'square',0.05);flash('Lassíts! 200 m múlva a rendőr mér: max '+s.limit+' km/h','#ffcf33',160);say('Lassíts, Apa!','anya');}
   if(P.dist+112>P.ev.x+20){const lim=s.limit;if(P.kmh>lim+5){for(const e of ents)if(e.kind==='radar'&&Math.abs(e.x-P.ev.x)<2)e.flash=16;const fine=Math.round((10000+(P.kmh-lim)*1500)/1000)*1000;book(-fine,'fine','Traffipax (rendőr): '+Math.round(P.kmh)+' km/h, '+lim+' km/h-s szakasz');SFX.siren();flash('Traffipax! '+Math.round(P.kmh)+' km/h a '+lim+'-es táblánál. Bírság: '+fmt(fine)+' Ft','#ff8a8a',300);say('Mondtam, hogy lassíts!','anya');}
    else{flash('Rendőri ellenőrzés: szabályos sebesség, jó utat!','#7cff7c');}P.ev=null;}}
  else if(P.ev.type==='crash'){if(P.dist>P.ev.x1+200){for(const e of ents)if(e.jam){e.kmh=e.base=Math.min(s.limit,95);e.jam=false;}P.ev=null;}}
  else{P.ev.t--;if(P.ev.t<=0){if(P.ev.type==='jam'){for(const e of ents)if(e.jam){e.kmh=e.base=95;e.jam=false;}flash('Feloldódott a dugó.','#7cff7c');}P.ev=null;}}}
 else if(!P.arriving&&--P.evCD<=0){startEvent();P.evCD=rnd(4800,9000)|0;}
 if(P.kmh>s.limit+10)P.overT=(P.overT||0)+1;else if(P.overT>0&&t%4===0)P.overT--;
 if(P.chaseCD===undefined)P.chaseCD=rnd(30000,70000)|0;
 if(!P.chase&&!P.arriving&&P.kmh>30&&--P.chaseCD<=0){P.chaseCD=rnd(40000,90000)|0;const c={kind:'traffic',tp:'police',x:P.dist-420,lane:P.lane,y:LANE[P.lane],ty:LANE[P.lane],w:TW.police,h:TH.police,kmh:P.kmh+30,base:P.kmh+30,col:'#ffffff',chase:true};
  ents.push(c);P.chase={e:c,t:0,stopT:0};flash('Rendőr jön! Húzódj le a felső sávba, és állj meg!','#7fb2ff',400);say('Apa, a rendőrök minket követnek!','anna');}
 if(P.chase){const ch=P.chase,e=ch.e;ch.t++;if(ch.t%110===1)SFX.siren();e.lane=P.lane;e.ty=LANE[P.lane]-1;
  const gap=P.dist-(e.x+e.w);e.kmh=e.base=gap>40?P.kmh+25:Math.max(0,P.kmh-1);if(gap<12)e.x=P.dist-e.w-12;
  if(P.lane===0&&Math.abs(P.kmh)<1){ch.stopT++;if(ch.stopT===90){const over=P.overT>600;const fine=over?30000:0;if(fine)book(-fine,'fine','Igazoltatás: gyorshajtás');
    flash(over?'Igazoltatás: gyorshajtásért 30 000 Ft bírság. A papírok rendben.':pick(['Igazoltatás: minden rendben, jó utat a családnak!','Ellenőrzés: jogosítvány, forgalmi rendben. Vigyázzanak magukra!','Rutinellenőrzés: rendben, köszönjük a türelmet!']),over?'#ff8a8a':'#7cff7c',320);
    say(over?'Legközelebb lassabban...':'Szerencsére minden rendben.','anya');e.chase=false;e.kmh=e.base=s.limit+15;e.lane=1;e.ty=LANE[1];P.chase=null;}}
  else if(ch.t>2400){book(-50000,'fine','Nem állt meg a rendőri felszólításra');flash('Nem álltál meg a rendőrnek! Bírság: 50 000 Ft','#ff8a8a',320);(PROF.easy||T.mood--);checkMood();e.chase=false;e.kmh=e.base=s.limit+20;e.lane=1;e.ty=LANE[1];P.chase=null;}}
 if(++P.saveT>=600&&!P.arriving){P.saveT=0;idle(()=>{if(G.state==='play'&&P)save(P.dist);});}
 if(P.flatCD>0&&P.sub==='drive'&&P.kmh>1)P.flatCD--;updSpot();
 // defekt: kerékcsere megállva
 if(P.flat&&P.lane===0&&P.kmh<1&&!P.arriving){P.sub='fix';P.fix=0;P.hide.apa=1;}
 if(P.sub==='drive'&&!P.flat&&!P.auto&&!P.arriving&&!P.ev&&!P.rev&&P.boarding<0&&P.lane===0&&Math.abs(P.kmh)<0.5&&needRest()&&!nearLight()){P.rsT=(P.rsT||0)+1;if(P.rsT>=90)startRoadRest();}else P.rsT=0;
 if(P.flat&&P.kmh>3&&t%Math.max(5,Math.round(30/Math.max(1,P.kmh/10)))===0)tone(70,0.06,'square',0.07);
 // részecskék
 if(t%8===0&&P.kmh>1&&!P.engineOff)parts.push({type:'puff',x:P.dist+2,y:P.y-6,vx:-0.3,vy:-0.2,life:40,max:40,col:'rgba(200,205,212,0.45)',world:true});
 if((L.weather==='rain'||L.weather==='storm'||L.weather==='snow')&&P.kmh>40&&t%2===0)for(const wx of WHEELS)parts.push({type:'dot',x:P.dist+wx-6,y:P.y-2,vx:rnd(-2,-0.5),vy:rnd(-2,-0.6),life:18,max:18,col:L.weather==='snow'?'#ffffff':'#a8c8e8',world:true});
 for(const p of parts){p.x+=p.vx;p.y+=p.vy;if(p.type!=='puff'&&p.type!=='text')p.vy+=0.15;p.life--;}parts=parts.filter(p=>p.life>0);
 weatherUpd(L,t);
 // fecsegés
 if(P.bub){P.bub.t--;if(P.bub.t<=0)P.bub=null;}
 if(P.famCD>0)P.famCD--;if(--P.chat<=0){chatter();P.chat=rnd(1100,1900)|0;}
 if(G.banner>0)G.banner--;if(G.msg&&G.msg.t<99999)G.msg.t--;if(G.msg&&G.msg.t<=0)G.msg=null;if(G.segInfo&&--G.segInfo.t<=0)G.segInfo=null;
 // érkezés
 if(!P.arriving&&P.dist>=LEG.len){P.arriving=true;P.arriveT=0;ents=[];say('Megérkeztünk!','apa');SFX.win();}
 if(P.arriving){if(P.arriveT%6===0)for(let k=0;k<4;k++)parts.push({type:'conf',x:rnd(0,W),y:-5,vx:rnd(-0.5,0.5),vy:rnd(0.5,1.5),life:200,max:200,col:pick(['#ff5a7a','#ffd54f','#4fc3f7','#81c784','#ba68c8']),world:false});
  if(P.arriveT>=110&&P.walk.length<['apa','anya','anna','petra'].filter(crewHas).length&&(P.arriveT-110)%16===0){const w=['apa','anya','anna','petra'].filter(crewHas)[P.walk.length];P.walk.push({w:w,x:PX+(w==='apa'||w==='anya'?60:36),y:P.y+4,tx:PX+150+P.walk.length*15,t:0,out:true});P.hide[w]=1;if(w==='anya')P.hide.atti=1;}
  for(const w of P.walk){w.t++;if(w.x<w.tx)w.x+=0.8;}
  if(P.arriveT===230)say('Juhééé! Itt vagyunk!','anna');if(P.arriveT>340){G.state='postcard';G.st=0;arriveRefill();
   {const T=G.trip;stat('legs');stat('km',LEGS[G.leg].km);if(T.fineLeg!==G.leg)stat('cleanLegs');PROF.album[G.leg]=PROF.album[G.leg]||Date.now();saveProf();checkAwards();}}}}
const VIG={SI:{price:6400,label:'Szlovénia: heti e-matrica (16 EUR)',fine:120000},HU:{price:6400,label:'Magyarország: heti e-matrica (D1)',fine:14875},AT:{price:5200,label:'Ausztria: 10 napos matrica (12,80 EUR)',fine:48000},CZ:{price:4300,label:'Csehország: 10 napos e-matrica (270 CZK)',fine:60000}};
const TOLL={IT:32,FR:40,HR:35,ES:25,PT:40,PL:20};
function segEnter(s){if(!s||s.type!=='motorway'||!s.cc)return;const T=G.trip,v=VIG[s.cc];
 if(v&&!T.vig[s.cc]&&!(T.noVig&&T.noVig[s.cc]))startMini('vignette',{cc:s.cc,price:v.price,label:v.label});
 if(TOLL[s.cc])flash('Fizetős autópálya ('+s.cc+'): az útdíjat a kapunál fizeted.','#7fd1ff');}
function segLeave(s){if(!s||s.type!=='motorway'||!s.cc)return;const T=G.trip,km=s.km;
 if(TOLL[s.cc]){const c=Math.round(km*TOLL[s.cc]/10)*10;book(-c,'road','Útdíj '+s.name+' ('+s.cc+'): '+fmt(km)+' km x '+TOLL[s.cc]+' Ft');SFX.cash();flash('Fizetőkapu: útdíj '+fmt(c)+' Ft ('+fmt(km)+' km)','#7fd1ff',240);}
 const v=VIG[s.cc];if(v&&!T.vig[s.cc]&&Math.random()<0.35){book(-v.fine,'fine','Pótdíj: matrica nélkül ('+s.cc+')');SFX.siren();flash('Matrica nélkül hajtottál az autópályán! Pótdíj: '+fmt(v.fine)+' Ft','#ff8a8a',300);}}
/* ---------- élő időjárás (Open-Meteo, valós idő) ---------- */
function wxMap(code,isDay,hour){let w='sun';if([3].includes(code))w='cloudy';else if([45,48].includes(code))w='fog';else if((code>=51&&code<=67)||(code>=80&&code<=82))w='rain';else if((code>=71&&code<=77)||code===85||code===86)w='snow';else if(code>=95)w='storm';
 let tm='day';if(!isDay)tm='night';else if(hour>=18)tm='sunset';else if(hour<7)tm='dusk';if(tm==='night'&&w==='sun')w='clear';return [w,tm];}
function fetchWeather(i){if(LEGS[i].live||location.protocol==='file:'||!navigator.onLine)return;const c=LIVE_XY[i+1];
 fetch('https://api.open-meteo.com/v1/forecast?latitude='+c[0]+'&longitude='+c[1]+'&current=weather_code,is_day,temperature_2m,wind_speed_10m&timezone=auto').then(r=>r.json()).then(d=>{const cur=d.current;if(!cur)return;
  const hour=+String(cur.time).slice(11,13);const [w,tm]=wxMap(cur.weather_code,cur.is_day,hour);const L=LEGS[i];L.weather=w;L.time=tm;L.temp=cur.temperature_2m;L.wind=cur.wind_speed_10m;L.localTime=String(cur.time).slice(11,16);L.live=true;}).catch(()=>{});}
function arriveRefill(){const T=G.trip,cost=18000;T.driveS=0;book(-cost,'lodging','Szállás és bevásárlás: '+LEGS[G.leg].to);T.food=100;T.baby=100;T.photos+=3;}
function susp(gas,brake){const xR=P.dist+WHEELS[0],xF=P.dist+WHEELS[1];const k=0.13,c=0.3;
 const tF=-roadH(xF)+brake*0.9-gas*0.4,tR=-roadH(xR)-brake*0.4+gas*0.6;P.wF=-roadH(xF);P.wR=-roadH(xR);
 P.vF+=k*(tF-P.yF)-c*P.vF;P.yF+=P.vF;P.vR+=k*(tR-P.yR)-c*P.vR;P.yR+=P.vR;}
/* baleseti helyszín: a tűzoltó olt (a láng lassan kialszik, a fekete füstből fehér gőz lesz), vízsugár, füst a roncsokból */
function updScene(e){e.t++;const vis=e.x-P.dist<W+260&&e.x+e.w>P.dist-120,wa=e.wa;if(!vis||parts.length>300)return;const t=G.t;
 if(e.x-P.dist<W)e.water=1;if(e.water&&wa.fire>0)wa.fire=Math.max(0,wa.fire-0.0012);
 const fx=wa.x+wa.w*0.82,fy=e.ly-TH.hatch*0.55-4;
 if(t%4===0){const f=wa.fire,dk=f>0.25,a=dk?0.12+f*0.1:0.2;parts.push({type:'puff',x:fx+rnd(-6,6),y:fy-6,vx:rnd(-0.75,0.05),vy:rnd(-0.7,-0.35),life:130,max:130,gr:14+f*8,sz:2.5,col:dk?'rgba('+((40+hsh(t)*30)|0)+','+((40+hsh(t)*30)|0)+',46,'+a+')':'rgba(228,231,236,'+a+')',world:true});}
 if(e.wb===undefined)e.wb=ents.find(o=>o.scene&&o.wreck===2)||null;if(e.wb&&t%7===0)parts.push({type:'puff',x:e.wb.x+e.wb.w*0.5+rnd(-6,6),y:e.ly-28,vx:-0.15,vy:-0.4,life:80,max:80,gr:6,sz:1.5,col:'rgba(200,204,210,0.3)',world:true});
 if(e.water&&(wa.fire>0||e.t%240<120)){const nx=e.x+394,ny=e.ly-17;for(let k=0;k<2;k++)parts.push({type:'dot',x:nx,y:ny,vx:rnd(2.1,2.7),vy:rnd(-2.9,-2.3),life:34,max:34,col:k?'#bfe3ff':'#e9f6ff',world:true});
  if(t%5===0)parts.push({type:'puff',x:fx+rnd(-8,8),y:fy+rnd(-4,6),vx:0,vy:-0.5,life:40,max:40,gr:5,sz:1,col:'rgba(235,240,245,0.45)',world:true});}}
/* ütközés után a másik autó is megsérül: gyűrődés, vészvillogó, súlyosabbnál megáll, füstöl, törmelék marad az úton */
function trafHurt(e,d,zone){if(!e||e.kind!=='traffic'||e.chase)return;e.hurt=Math.min(1,(e.hurt||0)+d/40);e.hz=zone;
 if(d>=12&&!e.parked){e.parked=true;e.kmh=e.base=0;e.cur=0;e.hurtT=900;}
 ents.push({kind:'debris',x:zone==='r'?e.x-14:zone==='f'?e.x+e.w-30:e.x+e.w*0.4,lane:-1,y:e.y+2,w:44,seed:(Math.random()*999)|0,big:d>=25?1:0});}
/* mögöttünk jövő jármű: ha állunk a sávjában, kikerül (sávot vált); ha nincs hely, fékez, és mögöttünk megáll; a felhajtón elenged minket */
function followCap(e){if(e.chase||e.x>=P.dist+6||P.sub==='total'||P.sub==='repair')return 999;const gap=P.dist-(e.x+e.w);if(gap<-10||gap>260)return 999;
 const mine=()=>Math.abs(e.ty-P.y)<9||Math.abs(e.y-P.y)<8||!!P.svc&&e.lane===0&&P.dist>P.svc.b&&P.y>LANE[0]-SVC_DY+2;if(!mine())return 999;
 if(P.kmh<3&&Math.abs(e.ty-P.y)<9&&gap<220&&(G.t+((e.x|0)&15))%16===0){const lo=isMW(e.x)?1:0;for(const l of [e.lane+1,e.lane-1])if(l>=lo&&l<3&&!ents.some(o=>o!==e&&o.kind==='traffic'&&o.lane===l&&o.x<e.x+e.w+100&&o.x+(o.w||0)>e.x-60)){e.lane=l;e.ty=LANE[l];break;}
  if(!mine())return 999;}
 return Math.max(0,P.kmh-1+Math.sqrt(2*0.8*KPX*Math.max(0,gap-16))/KPX);}
function updEnts(idle){const pl=P.dist+6,pr=P.dist+112,t=G.t,L=LEGS[G.leg];
 for(const e of ents){
  if(e.kind==='traffic'&&e.hurtT>0){if(--e.hurtT<=0){e.parked=false;e.kmh=e.base=40;}else if(e.hurt>0.5&&G.t%9===0&&parts.length<300)parts.push({type:'puff',x:e.hz==='r'?e.x+6:e.x+e.w-10,y:e.y-22,vx:-0.2,vy:-0.5,life:70,max:70,gr:6,sz:1.5,col:'rgba(150,152,158,0.4)',world:true});}
  if(e.kind==='traffic'){if(!e.parked&&!e.chase&&e.lane===0&&(G.t+((e.x|0)&15))%16===0&&isMW(e.x+e.w)){const nl=ents.some(o=>o!==e&&o.kind==='traffic'&&o.lane===1&&Math.abs(o.x-e.x)<o.w+60)?2:1;e.lane=nl;e.ty=LANE[nl];}
   if(!e.parked&&P.ev&&P.ev.type==='crash'){const cv=P.ev;if(e.x+e.w>cv.x-700&&e.x<cv.x1){if(e.lane===cv.lane&&!e.chase){const ol=[cv.lane-1,cv.lane+1].filter(l=>l>=(isMW(e.x)?1:0)&&l<3);if(ol.length){e.lane=ol[(e.x|0)%ol.length];e.ty=LANE[e.lane];}}}
    if(e.jam&&e.x>cv.x1+40){e.jam=false;e.kmh=e.base=Math.min(seg().limit,90);}}
   if(!e.parked){let v=e.kmh;if(P.ev&&P.ev.type==='crash'&&e.x+e.w>P.ev.x-700&&e.x<P.ev.x1)v=Math.min(v,e.jam?12:20);for(const l of LEG.lights){const st=lightState(l,t);if(st!=='green'&&e.x+e.w<l.x&&l.x-(e.x+e.w)<40)v=0;}
    for(const o of ents)if(o!==e&&o.kind==='traffic'&&o.lane===e.lane&&o.x>e.x&&o.x-(e.x+e.w)<14)v=Math.min(v,o.kmh);
    const pc=followCap(e);v=Math.min(v,pc);
    const big=e.tp==='truck'||e.tp==='bus'||e.tp==='fire';if(big&&LEG.gr){const gr=gradeAt(LEG,e.x+e.w/2);if(gr>0.02)v=Math.min(v,Math.max(35,e.kmh*(1-(gr-0.02)*7)));}
    e.brk=v<(e.cur||0)-1.5||(v<1&&(e.cur||0)>0.5);const acc=e.cur!==undefined&&v>e.cur+3;
    e.cur=lerp(e.cur===undefined?v:e.cur,v,big?0.03:0.05);if(e.cur>pc)e.cur=Math.max(pc,e.cur-1);e.x+=e.cur*KPX;
    /* dízelfüst: induláskor, gyorsításkor sötétebb */
    if(big&&e.cur>1&&parts.length<300&&(G.t+(e.x|0))%(acc?6:16)===0&&e.x-P.dist<W+60&&e.x+e.w>P.dist-PX){const tr=e.tp==='truck';parts.push({type:'puff',x:tr?e.x+e.w-73:e.x+3,y:tr?e.y-92:e.y-14,vx:tr?-0.15:-0.5,vy:tr?-0.5:-0.15,life:50,max:50,gr:acc?6:4,sz:1,col:acc?'rgba(70,72,78,0.4)':'rgba(170,174,180,0.28)',world:true});}}
   {const d=e.ty-e.y,vd=clamp(d*0.05,-0.35,0.35);e.vy=(e.vy||0)+clamp(vd-(e.vy||0),-0.012,0.012);e.y+=e.vy;if(Math.abs(d)<0.06&&Math.abs(e.vy)<0.015){e.y=e.ty;e.vy=0;}}}
  else if(e.kind==='animal'){e.step++;if(e.flee){e.y-=1.4*(e.dir||1);e.x+=0.6;}
   else{if(e.tp==='hare'&&Math.random()<0.012)e.vy*=-1;// a nyúl cikázik
    if(e.tp==='deer'&&!e.froze&&(LEGS[G.leg].time==='night'||LEGS[G.leg].time==='dusk')&&P.lightMode>=2&&e.y>ROADT+12&&e.y<ROADB-6){const d=e.x-(P.dist+112);if(d>0&&d<260){e.froze=90;}}// az őz megbénul a fényszóróban
    if(e.froze>0){e.froze--;if(e.froze===0)e.froze=-1;}else e.y+=e.vy;}}
  else if(e.kind==='scene')updScene(e);
  else if(e.fly){e.fx+=e.fvx;e.fz+=e.fvz;e.fvz+=0.3;if(e.fz>40)e.gone=true;}
  if(e.gone||e.fly||e.done)continue;
  if(!idle&&e.x<pr&&e.x+e.w>pl&&Math.abs(e.y-P.y)<8){
   if(e.kind==='hole'){e.done=true;if(P.kmh>15){P.vF-=1.6*(P.kmh/60);P.vR-=1.2*(P.kmh/60);SFX.bump();vib(40);G.shake=3;const s=seg();const ch=(s.q==='bad'?0.07:0.03)*Math.min(1.5,P.kmh/70);if(Math.random()<ch)flatTire();else if(P.kmh>60&&Math.random()<0.5)say('Hú, de nagy kátyú!','anya');}}
   else if(e.kind==='puddle'){e.done=true;if(P.kmh>20){G.trip.dirt=Math.min(1,(G.trip.dirt||0)+0.04);SFX.splash();P.kmh*=0.92;for(let k=0;k<14;k++)parts.push({type:'dot',x:P.dist+rnd(10,100),y:P.y-2,vx:rnd(-1,1.5),vy:rnd(-3,-1),life:28,max:28,col:'#9cc3e6',world:true});}}
   else if(e.kind==='cone'){if(P.kmh>3&&hit('Elütöttük a bóját!','anna')){damage(2,'cone','f');e.fly=true;e.fx=0;e.fz=0;e.fvx=3+P.kmh/40;e.fvz=-4;}}
   else if(e.kind==='traffic'){if(e.chase)continue;const rel=P.kmh-(e.cur||0),ec=e.x+e.w/2,pc=P.dist+59,lat=Math.abs(P.vy||0);
    // oldalról: sávváltás közben egymás mellé érve; hátulról: a mögöttünk jövő belénk szalad; elölről: mi megyünk bele
    if(lat>0.07&&Math.abs(ec-pc)<e.w/2+40&&Math.abs(rel)<25&&!(rel>2&&ec>pc+30)){if(hit(pick(['Vigyázz, oldalt!','Jaj, a tükör!','Ott van mellettünk!']),'anya')){const d=clamp(5+Math.abs(rel)*0.35+lat*30,5,40);P.lane=P.lastLane!==undefined?P.lastLane:P.lane;P.kmh*=0.85;P.scare=Math.max(P.scare||0,0.6);damage(d,'traffic','s');trafHurt(e,d*0.7,'s');}}
    else if(rel< -3&&ec<pc){if(hit('Belénk jöttek hátulról!','anya')){const d=clamp(5+(-rel)*0.5,5,80);P.kmh=Math.max(P.kmh,(e.cur||0)*0.6);e.cur=Math.min(e.cur||0,P.kmh*0.8);P.scare=Math.max(P.scare||0,Math.min(1,-rel/40));damage(d,'traffic','r');trafHurt(e,d,'f');}}
    else if(rel>2&&hit()){const d=clamp(6+rel*0.55+(rel>70?rel*0.25:0),6,100);P.kmh=Math.max(0,(e.cur||0)*0.7);P.scare=Math.max(P.scare||0,Math.min(1,rel/40));damage(d,'traffic','f');trafHurt(e,d,'r');}}
   else if(e.kind==='animal'&&!e.flee&&!e.dead){if(P.kmh>5&&hit({deer:'Egy őz!',boar:'Vaddisznó!',fox:'Jaj, egy róka!',hare:'Szegény nyuszi!'}[e.tp]||'Bocsánat!','petra')){e.flee=true;wildHit(e);}}}}
 ents=ents.filter(e=>!e.gone&&e.x+(e.w||0)>P.dist-280&&!(e.kind==='animal'&&(e.y>ROADB+18||e.y<ROADT-40)));}
function weatherUpd(L,t){for(const d of drops){if(L.weather==='snow'){d.y+=d.v;d.x+=Math.sin(t*0.03+d.ph)*0.4-P.kmh*KPX*0.25*d.v;}else{d.y+=d.v;d.x-=d.v*(L.weather==='storm'?0.55:0.3)+P.kmh*KPX*0.3;}
  if(d.y>H){d.y=rnd(-30,-5);d.x=rnd(0,W+80);}if(d.x<-10)d.x+=W+80;}
 if(L.weather==='storm'&&G.flash<=0&&Math.random()<1/280){G.flash=12;G.thunder=22;G.bolt=rnd(60,420);}
 if(G.flash>0)G.flash--;if(G.thunder>0&&--G.thunder===0){SFX.thunder();if(Math.random()<0.5)say('Hűha, mennydörgés!','petra');}}
const LINES=[['Apa, mikor érünk oda?','anna'],['Anna elvette a plüssömet!','petra'],['Ott vagyunk már?','petra'],['Csss, Atti elaludt.','anya'],['Nézd, egy tehén!','petra'],
 ['Ki kér szendvicset?','anya'],['Énekeljünk!','anna'],['Gugu-gaga!','atti'],['Hol a térkép?','apa'],['Milyen szép a táj!','anya'],['Unatkozom!','anna'],['Kérek vizet!','petra'],['Ki látja előbb a tengert?','apa'],['Anya, mesélj!','petra']];
function chatter(){const s=seg(),rem=LEGS[G.leg].km-legKm();
 if(P.kmh>s.limit+15&&Math.random()<0.6){say('Lassíts, drágám! Itt csak '+s.limit+'!','anya');return;}
 if(Math.random()<0.2){say('Még '+fmt(Math.max(1,rem))+' km '+LEGS[G.leg].to.split(' ')[0]+'ig!','apa');return;}
 const l=pick(LINES);say(l[0],l[1]);}

/* ---------- kerékcsere ---------- */
function updFix(){const T=G.trip;P.fix++;P.haz=true;const f=P.fix;
 if(!T.spare){if(f===1)flash('Nincs pótkerék! Autómentő: 40 000 Ft (Enter / SOS)','#ff8a8a',99999);
  if(f>1&&K.enterP&&!P.tow){P.tow=f;book(-40000,'service','Autómentő: defekt, nincs pótkerék');SFX.siren();G.msg=null;flash('Jön az autómentő...','#ffb347',200);}
  if(P.tow&&f-P.tow>200){P.flat=null;P.sub='drive';P.hide.apa=0;P.tow=0;P.haz=false;flash('Megjavították a kereket. Mehetünk!','#7cff7c');}return;}
 // ajtó: kiszállás és visszaszállás
 P.door=f<22?f/22:f<60?Math.max(0,1-(f-40)/20):f>=700&&f<722?(f-700)/22:f>=722?Math.max(0,1-(f-740)/20):0;
 if(f===12)say('Kicserélem a kereket, maradjatok bent!','apa');
 if(f===140){SFX.clunk();say('Kitettem az elakadásjelzőt.','apa');}
 if(f===205)SFX.clunk();
 if((f>=290&&f<340&&f%14===0)||(f>=490&&f<520&&f%12===0)||(f>=565&&f<590&&f%10===0))tone(1400,0.03,'square',0.05);// racsni
 if(f>=350&&f<400&&f%16===0)noise(0.06,0.12,0,900);// emelő
 if(f===410)noise(0.15,0.2,0,1600);if(f===470)SFX.clunk();
 if(f>=760){stat('fixes');checkAwards();P.flat=null;P.sub='drive';P.hide.apa=0;P.haz=false;P.door=0;T.spare=false;say('Kész is! Mehetünk!','apa');flash('Kicserélve! Vegyél új pótkereket a következő kútnál.','#7cff7c',260);SFX.pick();}}
function fixPose(){const f=P.fix,k=P.flat,wx=PX+(k==='f'?WHEELS[1]:WHEELS[0]),door=PX+60,rear=PX-10,triX=PX-74,kx=wx-26;
 const ez=u=>u<=0?0:u>=1?1:u<0.5?2*u*u:1-Math.pow(-2*u+2,2)/2,mv=(a,b,f0,f1)=>a+(b-a)*ez((f-f0)/(f1-f0));
 const o={px:door,mode:'stand',dir:1,tri:f>=140&&f<680?triX:null,triHand:false,lift:0,noWheel:null,spare:null,old:null,hand:null,wrench:false,jack:f>=345&&f<560};
 if(f<25){o.px=door;o.mode='stand';}
 else if(f<80){o.px=mv(door,rear,25,80);o.mode='walk';o.dir=-1;}
 else if(f<140){o.px=mv(rear,triX+6,80,140);o.mode='walk';o.dir=-1;o.triHand=true;}
 else if(f<190){o.px=mv(triX+6,rear,140,190);o.mode='walk';}
 else if(f<230){o.px=rear;o.mode='stand';o.spare={x:rear+12,flat:false};}
 else if(f<285){o.px=mv(rear,kx,230,285);o.mode='carry';o.spare={x:mv(rear+12,kx+48,230,285),flat:false};}
 else{o.px=kx;o.spare={x:wx+24,flat:false};
  const hub=[wx,P.y-55.5+WCY+2];
  if(f<345){o.mode='kneel';o.hand=hub;o.wrench=true;}
  else if(f<400){o.mode='pump';o.hand=[wx+12,P.y-6];o.lift=5*ez((f-345)/55);}
  else if(f<440){o.mode='kneel';o.lift=5;o.noWheel=k;o.old={x:mv(wx,wx-34,400,440),flat:true};o.hand=[o.old.x,hub[1]];}
  else if(f<480){o.mode='kneel';o.lift=5;o.old={x:wx-34,flat:true};o.spare={x:mv(wx+24,wx,440,480),flat:false};o.noWheel=f<478?k:null;o.hand=[o.spare.x,hub[1]];if(f>=478)o.spare=null;}
  else if(f<525){o.mode='kneel';o.lift=5;o.old={x:wx-34,flat:true};o.hand=hub;o.wrench=true;}
  else if(f<560){o.mode='pump';o.hand=[wx+12,P.y-6];o.lift=5*(1-ez((f-525)/35));o.old={x:wx-34,flat:true};}
  else if(f<595){o.mode='kneel';o.hand=hub;o.wrench=true;o.old={x:wx-34,flat:true};}
  else if(f<640){o.px=mv(kx,rear,595,640);o.mode='carry';o.dir=-1;o.old={x:mv(wx-34,rear-12,595,640),flat:true};}
  else if(f<680){o.px=mv(rear,triX+6,640,680);o.mode='walk';o.dir=-1;}
  else if(f<730){o.px=mv(triX+6,door,680,730);o.mode='walk';o.triHand=true;}
  else{o.px=door;o.mode='stand';}
  if(f>=478)o.spare=null;}
 return o;}

/* ---------- rajzolás: játék ---------- */
let [DK,dg]=mk(W,H,SC*0.5);
// előre elkészített fénykör: a sötétítő rétegből ezzel vágjuk ki a lámpák fényét (nem kell minden lámpához új színátmenet)
let LSPR=null;const mkLSPR=()=>{const [c,x]=mk(64,64,1);x.fillStyle=rg(x,32,32,0,32,[[0,'rgba(0,0,0,0.9)'],[0.5,'rgba(0,0,0,0.5)'],[1,'rgba(0,0,0,0)']]);x.fillRect(0,0,64,64);return c;};LSPR=mkLSPR();
function onSC(){TITLE_DRAWN=null;try{if(typeof tmFlush==='function')tmFlush();}catch(e){}GRC=null;LSPR=mkLSPR();try{HUDC=null;TFX=null;POSTER=null;}catch(e){}try{STARS=null;}catch(e){}try{if(typeof CTBG!=='undefined')CTBG=null;}catch(e){}if(G&&G.state==='title'){try{render();}catch(e){}}[DK,dg]=mk(W,H,SC*0.5);COBBLE=null;PANO={};for(const k in MAPCACHE)delete MAPCACHE[k];}
function darkness(g,L){let a=0;if(L.time==='night')a=0.62;else if(L.time==='dusk')a=0.26;else if(L.weather==='storm')a=0.3;else if(L.time==='sunset')a=0.05;
 if(L.time==='dusk'||L.time==='sunset')R(g,'rgba(255,130,60,0.1)',0,0,W,H);const tr=tunnelScr();if(a<=0&&!tr)return;
 dg.setTransform(SC*0.5,0,0,SC*0.5,0,0);dg.globalCompositeOperation='source-over';dg.clearRect(0,0,W,H);if(a>0){dg.fillStyle='rgba(8,12,38,'+a+')';dg.fillRect(0,0,W,H);}
 if(tr){const ta=1-(1-0.74)/(1-Math.min(a,0.7));dg.fillStyle='rgba(6,7,12,'+ta.toFixed(3)+')';for(const r of tr){const y0=TUN_CY-2+Math.min(scrDy(r[0]),scrDy(r[1])),c='rgba(6,7,12,',e=Math.min(40,(r[3]-r[2])/2),gr=dg.createLinearGradient(r[2],0,r[3],0),f=e/(r[3]-r[2]);/* a portáloknál 40 px-en át sötétedik */
   gr.addColorStop(0,c+(ta*0.35).toFixed(3)+')');gr.addColorStop(f,c+ta.toFixed(3)+')');gr.addColorStop(1-f,c+ta.toFixed(3)+')');gr.addColorStop(1,c+(ta*0.35).toFixed(3)+')');dg.fillStyle=gr;dg.fillRect(r[0],y0,r[1]-r[0],H-y0);}}/* alagútban sötét, csak a lámpák világítanak */dg.globalCompositeOperation='destination-out';
 for(const l of lights){if(l.cone){const ln=l.high?320:170,sp=l.high?44:22;const gr=dg.createLinearGradient(l.x,0,l.x+ln,0);gr.addColorStop(0,'rgba(0,0,0,0.97)');gr.addColorStop(1,'rgba(0,0,0,0)');dg.fillStyle=gr;dg.beginPath();dg.moveTo(l.x,l.y-2);dg.lineTo(l.x+ln,l.y-sp);dg.lineTo(l.x+ln,l.g+10);dg.lineTo(l.x,l.y+3);dg.closePath();dg.fill();}
  else if(l.x+l.r>0&&l.x-l.r<W)dg.drawImage(LSPR,l.x-l.r,l.y-l.r,l.r*2,l.r*2);}
 dg.globalCompositeOperation='source-over';g.drawImage(DK,0,0,W,H);}
function drawWeather(g,L,t){if(L.weather==='rain'||L.weather==='storm'){R(g,'rgba(40,60,90,0.12)',0,0,W,H);g.strokeStyle='rgba(190,215,240,0.7)';g.lineWidth=0.6;g.beginPath();for(const d of drops){g.moveTo(d.x,d.y);g.lineTo(d.x-1.4,d.y+5);}g.stroke();}
 else if(L.weather==='snow'){g.fillStyle='#ffffff';for(const d of drops){g.beginPath();g.arc(d.x,d.y,d.v>1.1?1.1:0.7,0,TAU);g.fill();}}
 else if(L.weather==='fog'){R(g,'rgba(225,230,236,0.22)',0,0,W,H);for(let i=0;i<6;i++){const x=((hsh(i)*W*2-t*(0.3+i*0.1)-P.dist*0.3)%(W+200)+W+200)%(W+200)-100;ell(g,'rgba(240,244,248,0.2)',x,150+hsh(i*7)*90,90,12);}}
 if(G.flash>0){if(G.flash>8){let x=G.bolt,y=0;g.strokeStyle='#ffffff';g.lineWidth=1.3;g.beginPath();g.moveTo(x,y);for(let k=0;k<9;k++){x+=rnd(-12,12);y+=14;g.lineTo(x,y);}g.stroke();}R(g,'rgba(255,255,255,'+(G.flash/18)+')',0,0,W,H);}}
function drawSkids(g){if(!P.skids)return;for(const s of P.skids){for(const [wx,dy,al] of [[24,-0.8,0.75],[89,-0.8,0.7],[24,-7,0.35],[89,-7,0.3]]){const a=s.x0+wx-P.dist+PX,b=s.x1+wx-P.dist+PX;if(b<-10||a>W+10||b-a<1)continue;
  g.fillStyle=lg(g,a,0,b,0,[[0,'rgba(20,20,22,0)'],[Math.min(0.3,12/(b-a)),'rgba(20,20,22,'+al+')'],[1,'rgba(20,20,22,'+al+')']]);g.fillRect(a,s.y+dy-1.1,b-a,2.2);}}}
/* totálkár: az autó kerekei pontosan a tréler (dönthető) platóján állnak */
function towXY(){const o=P.carOff,tw=P.tw,B=towBed(tw.x+tw.dx,P.y,tw.tilt),c=Math.cos(B.a),s=Math.sin(B.a),v=-9;
 const sy=x=>{const u=(x-B.sx+v*s)/c;if(u<-B.dr)return P.y;const uu=Math.min(156-B.dr,u);return B.sy+uu*s+v*c;};
 const xr=PX+WHEELS[0]+o.x,xf=PX+WHEELS[1]+o.x,yr=sy(xr),yf=sy(xf);return {xr:xr,yr:yr,ang:Math.atan2(yf-yr,xf-xr)};}
function towPose(g){const o=P.carOff,tw=P.tw;g.save();if(!tw){g.translate(o.x,o.y);return;}
 const q=towXY();g.translate(q.xr,q.yr);g.rotate(q.ang);g.translate(-(PX+WHEELS[0]),-P.y);}
/* a csörlőkötél vége: az autó első vonószeme (autó-helyi 111, 42), csak felrakodás közben */
function towHook(){if(!P.tw||!P.carOff||P.sub!=='total'||P.tt<330||P.tt>=600)return null;const q=towXY(),dx=111-WHEELS[0],dy=42-55.5,c=Math.cos(q.ang),s=Math.sin(q.ang);return {x:q.xr+dx*c-dy*s,y:q.yr+dx*s+dy*c};}
function drawPlayer(g,t){if(typeof TM!=='undefined'){tmUnder(g,t);if(TM.hide)return;}const fp=P.sub==='fix'?fixPose():null,fl=P.flat&&!(fp&&(fp.noWheel||P.fix>=478))?P.flat:null,lw=G.trip.lostW,sF=fl==='f'?3.2:lw==='f'?6:0,sR=fl==='r'?3.2:lw==='r'?6:0;
 const gy=P.y,body=gy-55.5+(P.yF+sF+P.yR+sR)/2,pitch=Math.atan2((P.yF+sF)-(P.yR+sR),65);
 g.fillStyle=rg(g,PX+57,gy,4,60,[[0,'rgba(0,0,0,0.38)'],[1,'rgba(0,0,0,0)']]);g.save();g.translate(PX+57,gy);g.scale(1,0.07);g.beginPath();g.arc(0,0,60,0,TAU);g.fill();g.restore();
 if(P.inv>0&&((t>>2)&1))g.globalAlpha=0.55;
 const blinkOn=(t%40)<20;
 const co={dirt:G.trip.dirt||0,dmg:1-hpOf(G.trip)/100,dz:G.trip.dz,lostW:lw,spd:Math.abs(P.kmh),airbag:G.trip.airbag===1?Math.min(1,(P.abT||0)/6):G.trip.airbag===2?2:0,scare:P.scare,lean:P.lean,t:t,ang:P.ang,pitch:pitch,wF:P.wF,wR:P.wR,hide:P.hide,door:P.door,brake:P.brake||P.sub!=='drive'||Math.abs(P.kmh)<0.5&&!P.arriving&&P.boarding<0,blink:(P.blink>0||P.haz||P.flat||P.sub==='fix')&&blinkOn,
  pos:P.lightMode>=1,lightsOn:P.lightMode>=2,high:P.lightMode===3||P.flashOn,fogF:P.fogF,fogR:P.fogR,rev:P.rev,flat:fl,noWheel:fp?fp.noWheel:null,jack:fp&&fp.jack?P.flat:null,lift:fp?fp.lift:0,
  flap:P.sub==='pump'||(P.sub==='shop'&&P.shop&&P.shop.type==='fuel'),wiping:['rain','storm','snow'].includes(LEGS[G.leg].weather),bounce:P.kmh>1};const rs=typeof TM!=='undefined'?tmCarO(co):null,hv=co.hov||0;
 try{drawCarSide(g,PX,body-hv,gy-55.5-hv,co,lights);}finally{if(rs)rs();}
 if(typeof TM!=='undefined')tmCarFX(g,t,body-hv,gy,co);
 g.globalAlpha=1;
 if(fp){if(fp.tri)triangle(g,fp.tri,gy+3);if(fp.old)wheel(g,fp.old.x,gy-WR+1,0,true);if(fp.spare)wheel(g,fp.spare.x,gy-WR,0,false);
  const hd=person(g,fp.px,gy+4,'apa',t,fp.mode,{dir:fp.dir,hand:fp.hand});
  if(fp.triHand&&hd)triangle(g,fp.px+(fp.dir<0?-6:10),gy-8);
  if(fp.wrench&&fp.hand){const a=t*0.3;line(g,'#9aa3ad',fp.hand[0],fp.hand[1],fp.hand[0]+Math.cos(a)*7,fp.hand[1]+Math.sin(a)*7,1.4);disc(g,'#cfd6dc',fp.hand[0],fp.hand[1],1.2);}}
 if((P.sub==='pump'||P.sub==='shop'&&P.shop&&P.shop.type==='fuel')&&P.pump){const q=P.pump.q-P.dist+PX;person(g,PX-10,gy+4,'apa',t,'work');g.strokeStyle='#1b1f2a';g.lineWidth=1;g.beginPath();g.moveTo(q+13.3,ROADT-21);g.quadraticCurveTo((q+PX+13)/2,gy-6,PX+13.6,body+31);g.stroke();frr(g,'#2e8b57',PX+11.6,body+29.6,4,2.4,1);}
 if(P.ev&&EVDEF[P.ev.type]&&P.ev.stopT>0){const out=EVDEF[P.ev.type].out;let k=0;for(const w of out)if(w!=='atti')person(g,PX+34+k++*18,gy+5,w,t,'wave');}}
function drawBubble(g){if(!P.bub)return;const b=P.bub,txt=b.txt.toUpperCase(),w=textW(txt)+8,hx=WHO_X[b.who]||40;
 const ax=PX+hx,top=P.y-55.5-18;let bx=clamp(ax-w/2,2,W-w-2);frr(g,'#ffffff',bx,top,w,11,3);g.strokeStyle='#1b1f2a';g.lineWidth=0.6;rrect(g,bx,top,w,11,3);g.stroke();
 poly(g,'#ffffff',[[-3,0],[3,0],[0,5]],ax,top+10.5);text(g,txt,bx+4,top+2.4,'#1b1f2a',1,'left',null);}
/* ---- mini műszerfal ---- */
function gauge(g,cx,cy,r,v,max,ticks,redFrom){const a0=Math.PI*0.75,a1=Math.PI*2.25;
 g.fillStyle=rg(g,cx,cy-r*0.4,1,r*1.4,[[0,'#1f2633'],[1,'#07090f']]);g.beginPath();g.arc(cx,cy,r+1.4,0,TAU);g.fill();g.strokeStyle='#5a6474';g.lineWidth=0.9;g.beginPath();g.arc(cx,cy,r+1.2,0,TAU);g.stroke();
 if(redFrom!==undefined){g.strokeStyle='rgba(255,60,60,0.85)';g.lineWidth=1.6;g.beginPath();g.arc(cx,cy,r-1.2,a0+(a1-a0)*redFrom,a1);g.stroke();}
 for(let i=0;i<=ticks;i++){const a=a0+(a1-a0)*i/ticks,big=i%2===0;line(g,'#d7dee6',cx+Math.cos(a)*(r-(big?3.4:2.2)),cy+Math.sin(a)*(r-(big?3.4:2.2)),cx+Math.cos(a)*(r-0.6),cy+Math.sin(a)*(r-0.6),big?0.8:0.5);}
 const a=a0+(a1-a0)*clamp(v/max,0,1);line(g,'#ff4433',cx-Math.cos(a)*r*0.15,cy-Math.sin(a)*r*0.15,cx+Math.cos(a)*r*0.86,cy+Math.sin(a)*r*0.86,1.2);disc(g,'#3a414c',cx,cy,1.8);disc(g,'#9aa4ae',cx,cy,0.7);}
const LAMPC={pos:'#5bd06a',low:'#5bd06a',high:'#3b8bff',fogF:'#5bd06a',fogR:'#ffaa22',blL:'#5bd06a',blR:'#5bd06a',haz:'#ff4d4d',fuel:'#ffaa22',door:'#ff4d4d',rev:'#ffffff',radio:'#7fd1ff',tyre:'#ffaa22',brake:'#ff4d4d'};
function lamp(g,x,y,type,on){const c=on?LAMPC[type]:'#2b313c';if(on)glow(g,x+4,y+3.5,6,c.replace('#','rgba(').length?'rgba(255,255,255,0.08)':'');g.strokeStyle=c;g.fillStyle=c;g.lineWidth=0.8;
 const D=(dx,flip)=>{g.beginPath();if(!flip)g.arc(x+dx,y+3.5,2.6,-Math.PI/2,Math.PI/2);else g.arc(x+dx,y+3.5,2.6,Math.PI/2,Math.PI*1.5);g.closePath();g.fill();};
 if(type==='low'||type==='high'||type==='fogF'){D(0.8);for(let k=0;k<3;k++){const yy=y+1.5+k*2;line(g,c,x+4.5,yy,x+8.5,yy+(type==='low'?1.2:0),0.7);}if(type==='fogF')line(g,c,x+6.5,y,x+6.5,y+7,0.6);}
 else if(type==='fogR'){D(6.5,true);for(let k=0;k<3;k++)line(g,c,x+0.5,y+1.5+k*2,x+3.6,y+1.5+k*2,0.7);line(g,c,x+2,y,x+2,y+7,0.6);}
 else if(type==='pos'){D(2.4,true);D(5.6);line(g,c,x-0.4,y+1.4,x+0.6,y+2,0.6);line(g,c,x+8.6,y+1.4,x+7.6,y+2,0.6);}
 else if(type==='blL'){g.beginPath();g.moveTo(x,y+3.5);g.lineTo(x+4,y);g.lineTo(x+4,y+7);g.closePath();g.fill();g.fillRect(x+4,y+2,4,3);}
 else if(type==='blR'){g.beginPath();g.moveTo(x+8,y+3.5);g.lineTo(x+4,y);g.lineTo(x+4,y+7);g.closePath();g.fill();g.fillRect(x,y+2,4,3);}
 else if(type==='haz'){g.beginPath();g.moveTo(x+4,y);g.lineTo(x+8,y+7);g.lineTo(x,y+7);g.closePath();g.stroke();}
 else if(type==='fuel'){g.fillRect(x+1,y+1,4,6);g.fillStyle='#0b0f17';g.fillRect(x+1.8,y+1.8,2.4,1.6);line(g,c,x+5,y+2,x+7,y+3,0.6);line(g,c,x+7,y+3,x+7,y+6,0.6);}
 else if(type==='door'){g.strokeRect(x+1,y+0.5,4,6.5);line(g,c,x+5,y+1,x+8,y+2.5,0.8);}
 else if(type==='rev'){text(g,'R',x+1.5,y,c,1,'left',null);}
 else if(type==='radio'){g.strokeRect(x+0.5,y+1.5,7,5);disc(g,c,x+5.5,y+4,1);line(g,c,x+1,y+1.5,x+5,y-0.5,0.6);}
 else if(type==='tyre'){g.beginPath();g.arc(x+4,y+3.5,3.2,Math.PI*0.75,Math.PI*2.25);g.stroke();text(g,'!',x+2.5,y+0.5,c,0.8,'left',null);}
 else if(type==='brake'){g.beginPath();g.arc(x+4,y+3.5,3,0,TAU);g.stroke();text(g,'!',x+2.5,y+0.5,c,0.8,'left',null);}}
/* ---- jobb oldali „közeledik” lista: kis ikonok távolsággal ---- */
function upIcon(g,k,x,y,st){// 9x9-es ikonok
 const box=(c)=>frr(g,c,x,y,9,9,2);
 if(k==='fuel'){box('#2e8b57');frr(g,'#ffffff',x+2,y+2,3.4,5.2,0.6);R(g,'#2e8b57',x+2.6,y+2.6,2.2,1.6);line(g,'#ffffff',x+5.4,y+3,x+7,y+4.4,0.7);line(g,'#ffffff',x+7,y+4.4,x+7,y+6.6,0.7);}
 else if(k==='kis'){box('#2e7d4f');line(g,'#fff',x+1.6,y+2.6,x+2.8,y+2.6,0.7);g.strokeStyle='#fff';g.lineWidth=0.7;g.beginPath();g.moveTo(x+2.6,y+2.6);g.lineTo(x+3.4,y+5.6);g.lineTo(x+7,y+5.6);g.lineTo(x+7.4,y+3.4);g.lineTo(x+3,y+3.4);g.stroke();disc(g,'#fff',x+4,y+7,0.7);disc(g,'#fff',x+6.4,y+7,0.7);}
 else if(k==='hiper'){box('#1e4fb5');text(g,'H',x+4.6,y+2,'#ffd84a',1,'center',null);}
 else if(k==='trafik'){box('#5a4632');text(g,'T',x+4.6,y+2,'#ffffff',1,'center',null);}
 else if(k==='ujsag'){box('#2f6b45');frr(g,'#ffffff',x+2,y+2,5,5.4,0.6);for(let i=0;i<3;i++)R(g,'#2f6b45',x+2.8,y+3+i*1.4,3.4,0.5);}
 else if(k==='veda'){box('#3a3f47');frr(g,'#ffd84a',x+1.6,y+3,5.6,3.6,0.8);disc(g,'#3a3f47',x+4.4,y+4.8,1.2);disc(g,'#9fd8ff',x+4.4,y+4.8,0.6);}
 else if(k==='light'){frr(g,'#1b1f26',x+2,y,5,9,1.5);disc(g,st==='red'?'#ff3b30':'#3a1512',x+4.5,y+1.8,1.2);disc(g,st==='yellow'?'#ffcc00':'#3a3212',x+4.5,y+4.5,1.2);disc(g,st==='green'?'#34c759':'#0f2a16',x+4.5,y+7.2,1.2);}
 else if(k==='town'){frr(g,'#ffd84a',x,y+1.5,9,6,1);frr(g,'#1a1a1a',x+0.8,y+2.3,7.4,4.4,0.6);frr(g,'#ffd84a',x+1.4,y+2.9,6.2,3.2,0.4);}
 else if(k==='motorway'){box('#1f5fbf');line(g,'#fff',x+2.6,y+7.4,x+3.6,y+2,0.8);line(g,'#fff',x+6.4,y+7.4,x+5.4,y+2,0.8);line(g,'#fff',x+4.5,y+3,x+4.5,y+3.8,0.6);line(g,'#fff',x+4.5,y+5.4,x+4.5,y+6.4,0.6);}
 else if(k==='burger'){box('#0e7c7b');disc(g,'#f2b155',x+4.5,y+3.6,2.6);R(g,'#5b2b14',x+1.8,y+4.6,5.4,1.1);R(g,'#7cc04a',x+1.8,y+5.6,5.4,0.6);frr(g,'#e8a03e',x+1.9,y+6.2,5.2,1.8,0.8);}
 else if(k==='garage'){box('#c62828');g.save();g.translate(x+4.5,y+4.5);g.rotate(-0.7);R(g,'#ffffff',-0.7,-1,1.4,5);g.strokeStyle='#ffffff';g.lineWidth=1.1;g.beginPath();g.arc(0,-2,1.6,0.5,5.8);g.stroke();g.restore();}
 else if(k==='wash'){box('#1e88e5');disc(g,'#ffffff',x+3,y+3.4,1.6);disc(g,'#ffffff',x+6,y+5.6,1.3);disc(g,'#bfe6ff',x+5.6,y+2.4,1);}
 else if(k==='jatszo'){box('#7b2fbf');ell(g,'#f6f6f2',x+4.5,y+5.6,2,2.8);disc(g,'#f6f6f2',x+4.5,y+2.4,1.3);R(g,'#d32f2f',x+3.2,y+3.6,2.6,0.6);}
 else if(k==='rest'){box('#1f5fbf');text(g,'P',x+4.6,y+2,'#ffffff',1,'center',null);}
 else if(k==='flag'){line(g,'#e6ebf2',x+2,y+0.5,x+2,y+9,0.8);for(let i=0;i<3;i++)for(let j=0;j<2;j++)R(g,(i+j)%2?'#1a1a1a':'#ffffff',x+2.4+i*1.9,y+1+j*1.8,1.9,1.8);}
 else{g.fillStyle='#ffb02e';g.beginPath();g.moveTo(x+4.5,y+0.6);g.lineTo(x+8.8,y+8.4);g.lineTo(x+0.2,y+8.4);g.closePath();g.fill();R(g,'#1a1a1a',x+4,y+3,1,3);R(g,'#1a1a1a',x+4,y+6.6,1,1);}}
function upcoming(){const out=[],front=P.dist+112,fk=pxToKm(LEG,front);
 let nf=null;for(const p of LEG.pois){const d=(pxToKm(LEG,p.x)-fk);if(p.type==='fuel'&&d>2&&d<60&&!nf){nf=p;out.push({k:'fuel',d:d,n:POI_NAME.fuel,p:p});}if(d<0||d>2)continue;if(p.type==='veda'&&p.passed)continue;out.push({k:p.type,d:d,n:poiName(p),p:p});}
 for(const l of LEG.lights){const d=(pxToKm(LEG,l.x)-fk);if(d>0&&d<2)out.push({k:'light',d:d,n:'Lámpa',st:lightState(l,G.t)});}
 for(let i=1;i<LEG.segs.length;i++){const s=LEG.segs[i],d=(pxToKm(LEG,s.x0)-fk),pv=LEG.segs[i-1];if(d<0||d>3)continue;
  if((s.type==='town'||s.type==='village')&&s.name&&s.name!==pv.name)out.push({k:'town',d:d,n:s.name});else if(s.type==='motorway'&&pv.type!=='motorway')out.push({k:'motorway',d:d,n:s.name||'Autópálya'});}
 if(P.auto&&P.auto.p){const p=P.auto.p,d=pxToKm(LEG,p.x)-fk;if(d>2)out.push({k:p.type,d:d,n:poiName(p),p:p,sel:true});}/* a GPS-en választott távoli megálló */
 const dd=(pxToKm(LEG,LEG.len)-fk);if(dd>0)out.push({k:'flag',d:dd,n:LEGS[G.leg].to.split(' (')[0]});
 for(const e of ents){const d=(pxToKm(LEG,e.x)-fk);if(d<0||d>0.4)continue;
  if(e.kind==='hole'||e.kind==='cone'||e.kind==='animal'||(e.kind==='traffic'&&(e.wreck||e.jam||e.help))){if(e.kind!=='traffic'&&e.lane!==undefined&&e.lane!==P.lane&&e.kind!=='animal')continue;
   out.push({k:'warn',d:d,n:e.kind==='hole'?'Kátyú':e.kind==='cone'?'Útépítés':e.kind==='animal'?'Állat':e.wreck?'Baleset':e.jam?'Dugó':'Lerobbant autó'});}}
 out.sort((a,b)=>a.d-b.d);const seen={},res=[];for(const o of out){const key=o.k+o.n;if(seen[key])continue;seen[key]=1;res.push(o);if(res.length>=12)break;}return res;}
function drawUpcoming(g,x0,y0,maxY){const list=upcoming();let y=y0;const w=W-3-x0;
 for(const o of list){if(y+12>maxY)break;const near=o.d<0.15;frr(g,near?'rgba(60,20,16,0.82)':UI_PILL,x0,y,w,11,5);upIcon(g,o.k,x0+1.5,y+1,o.st);
  const ds=o.d<1?Math.max(10,Math.round(o.d*1000/10)*10)+' M':fmt(o.d,1)+' KM';text(g,ds,W-6,y+3,near?'#ffb3a8':'#ffffff',1,'right',null);
  const nm=o.n.toUpperCase(),room=w-14-textW(ds)-6;let nn=nm;while(nn.length>2&&textW(nn)>room)nn=nn.slice(0,-1);if(nn!==nm)nn=nn.slice(0,-1)+'.';text(g,nn,x0+13,y+3,'#9fb0c2',1,'left',null);y+=13;}}
/* ---- felső haladási sáv: balra az autó, jobbra 2 km-ig minden, ami jön (ikonok, távolság), a végén a következő kút és a cél ---- */
function drawStrip(g){const x0=6,x1=W-6,y0=51,h=26,ly=y0+13,cx=x0+14,ax=cx+12,bx=x1-58;
 frr(g,UI_BG,x0,y0,x1-x0,h,7);
 const X=d=>ax+(bx-ax)*Math.sqrt(clamp(d/2,0,1));
 // pálya: a már elhagyott rész sárga, előre szaggatott
 R(g,'#ffd84a',x0+5,ly,cx-x0-5,1.4);for(let x=ax;x<bx;x+=6)R(g,'rgba(255,255,255,0.35)',x,ly,3.5,1.2);
 for(const d of [0.1,0.5,1,2]){const x=X(d);R(g,'rgba(255,255,255,0.4)',x,ly-2,0.7,5);}
 R(g,'rgba(255,255,255,0.18)',bx+2,y0+3,0.7,h-6);
 // autó
 frr(g,'#3b8bff',cx-6,ly-5,12,4.6,2);frr(g,'#a9d3f5',cx-2.5,ly-4,5,2.2,1);disc(g,'#111',cx-3.4,ly,1.5);disc(g,'#111',cx+3.4,ly,1.5);
 const list=upcoming(),near=[],far=[];for(const o of list)(o.d<=2?near:far).push(o);
 near.sort((a,b)=>a.d-b.d);const occ=[];const free=(a,b)=>{for(const o of occ)if(a<o[1]&&b>o[0])return false;occ.push([a,b]);return true;};
 const items=near.map(o=>({o:o,x:X(o.d)}));
 // a „2 km” jelölés csak akkor, ha nincs alatta ikon
 if(!items.some(it=>it.x>bx-22))text(g,'2 km',bx-1,y0+2,'rgba(255,255,255,0.4)',0.6,'right',null);
 // a sávon túli (kút, cél) feliratok helye előre foglalt, a közeli feliratok nem csúsznak rájuk
 far.sort((a,b)=>a.d-b.d);const fl=far.find(o=>o.k==='flag'),fo=far.find(o=>o.sel)||far.find(o=>o.k!=='flag');occ.push([bx+2,x1]);G.stripHits=[];for(const it of items)if(it.o.p&&POI_W[it.o.p.type])G.stripHits.push({x:it.x,p:it.o.p});
 for(let i=items.length-1;i>=0;i--){const it=items[i],o=it.o,x=it.x,warn=o.k==='warn',iy=ly-12;
  if(warn&&(G.t>>3)&1)frr(g,'rgba(255,60,40,0.55)',x-7.5,iy-2.5,15,15,3);
  if(P.auto&&P.auto.type===o.k&&o.d<2.5)frr(g,'rgba(124,217,156,0.55)',x-7.5,iy-2.5,15,15,3);
  R(g,'rgba(255,255,255,0.6)',x-0.3,ly-2.5,0.8,4);g.save();g.translate(x,iy+4.5);g.scale(1.25,1.25);upIcon(g,o.k,-4.5,-4.5,o.st);g.restore();}
 // távolság-feliratok: a közeliek elsőbbséget kapnak, egymást nem takarják
 for(const it of items){const o=it.o,ds=o.d<1?Math.max(10,Math.round(o.d*1000/10)*10)+' m':fmt(o.d,1)+' km',w=textW(ds.toUpperCase())*0.8;
  const lx=Math.min(it.x,bx-w/2);if(free(lx-w/2-1,lx+w/2+1))text(g,ds,lx,ly+3,o.k==='warn'?'#ffb3a8':o.d<0.2?'#ffd84a':'#dfe6ee',0.8,'center',null);}
 // a sávon túli: következő kút és a cél
 [fo,fl].forEach((o,i)=>{if(!o)return;const x=bx+15+i*27;if(o.p&&POI_W[o.p.type])G.stripHits.push({x:x,p:o.p});if(o.sel)frr(g,'rgba(124,217,156,0.55)',x-7.5,ly-14,15,15,3);g.save();g.translate(x,ly-7.5);g.scale(1.25,1.25);upIcon(g,o.k,-4.5,-4.5,o.st);g.restore();text(g,(o.d<10?fmt(o.d,1):fmt(o.d))+' km',x,ly+3,'#dfe6ee',0.65,'center',null);});}
/* ---- település-előjelző: következő város/falu (vagy a vége), távolság, korlát, tanács ---- */
function nextTown(){const front=P.dist+112,fk=pxToKm(LEG,front),segs=LEG.segs;let best=null;
 for(let k=1;k<segs.length;k++){const s=segs[k],pv=segs[k-1];
  if((s.type==='town'||s.type==='village')&&s.name&&pv.name!==s.name){const d=(pxToKm(LEG,s.x0+30)-fk);if(d>-0.005&&d<1.5&&(!best||d<best.d))best={d:d,name:s.name,lim:s.limit,exit:false};}
  if((pv.type==='town'||pv.type==='village')&&pv.name&&pv.name!==s.name){const d=(pxToKm(LEG,s.x0-40)-fk);if(d>-0.005&&d<0.5&&(!best||d<best.d))best={d:d,name:pv.name,lim:s.limit,exit:true};}
  if(s.x0>kmToPx(LEG,fk+2))break;}
 return best;}
function drawTownAdvisor(g,y){const tw=nextTown();if(!tw)return;const x=W-74,w=68,h=50,dm=Math.max(0,tw.d*1000),v=Math.max(0,P.kmh);
 let adv,ac;if(tw.exit){adv='MAJD '+tw.lim;ac='#5bd06a';}else if(v<=tw.lim+3){adv='JÓ TEMPÓ';ac='#5bd06a';}
 else{const dec=(Math.pow(v/3.6,2)-Math.pow(tw.lim/3.6,2))/(2*Math.max(1,dm));if(dec<1.2){adv='LASSÍTS';ac='#ffcf33';}else{adv='FÉKEZZ';ac='#ff8a7a';}}
 frr(g,UI_BG,x,y,w,h,10);g.strokeStyle=tw.exit?'#5bd06a':'#ffffff';g.lineWidth=1;rrect(g,x+0.5,y+0.5,w-1,h-1,10);g.stroke();
 // helységnévtábla (a végén áthúzva)
 frr(g,'#ffffff',x+4,y+4,w-8,14,2);g.strokeStyle='#111';g.lineWidth=0.8;rrect(g,x+5,y+5,w-10,12,1.5);g.stroke();
 const nm=String(locName(tw.name)).toUpperCase(),sc=Math.min(1,(w-14)/textW(nm));text(g,nm,x+w/2,y+11-3.5*sc,'#111',sc,'center',null);
 if(tw.exit)line(g,'#d32f2f',x+7,y+16,x+w-7,y+6,1.6);
 disc(g,'#d32f2f',x+12,y+27,7);disc(g,'#ffffff',x+12,y+27,5.3);{const s2=tw.lim>=100?0.5:0.68;text(g,String(tw.lim),x+12.3,y+27-3.5*s2,'#111',s2,'center',null);}
 text(g,dm<1000?Math.max(5,Math.round(dm/5)*5)+' m':fmt(tw.d,1)+' km',x+42,y+23.5,'#dfe6ee',1,'center',null);
 frr(g,ac,x+4,y+36,w-8,11,4);text(g,adv,x+w/2,y+38,'#10141c',adv.length>7?0.9:1,'center',null);}
/* ---- sávváltási útmutató: halvány, digitális szaggatott vonal az aszfalton a szabad sáv felé ---- */
function laneAdvice(){const front=P.dist+112,me=P.kmh;let b=null,bg=1e9;
 for(const e of ents){if(e.kind!=='traffic'&&e.kind!=='cone')continue;if(e.chase||e.lane!==P.lane)continue;const gap=e.x-front;if(gap<-10||gap>bg)continue;
  const rel=me-(e.kind==='traffic'?(e.cur||0):0);if(rel<4)continue;if(gap>Math.min(300,40+rel*14))continue;b=e;bg=gap;}
 if(!b)return null;const bw=b.w||24;
 const free=l=>{if(l<0||l>2)return false;for(const e of ents){if(e===b||(e.kind!=='traffic'&&e.kind!=='cone'))continue;if(e.lane!==l)continue;const x0=e.x,x1=e.x+(e.w||24);
  if(x1>P.dist-70&&x0<b.x+bw+90)return false;if(e.kind==='traffic'&&(e.cur||0)>me+5&&x1>P.dist-280&&x1<=P.dist-70)return false;}return true;};
 const to=free(P.lane+1)?P.lane+1:free(P.lane-1)?P.lane-1:null;return {to:to,b:b,bw:bw};}
function drawLaneGuide(g,t,L){if(!P||P.sub!=='drive'||P.auto||P.arriving||P.rev||P.flat||P.kmh<15){P.lgd=null;return;}
 if(t%6===0||P.lgd===undefined)P.lgd=laneAdvice();const a=P.lgd;if(!a||ents.indexOf(a.b)<0)return;
 const al=0.82*(0.8+0.2*Math.sin(t*0.15)),bx=a.b.x-P.dist+PX,x0=PX+114,y0=P.y-6;if(bx<x0-4)return;
 g.save();g.lineCap='round';
 if(a.to!==null){const y1=LANE[a.to]-6,x1=Math.max(x0+46,Math.min(bx-6,x0+150)),x2=Math.min(W-6,Math.max(x1+30,bx+a.bw+26)),mx=(x0+x1)/2;
  const path=()=>{g.beginPath();g.moveTo(x0,y0);g.bezierCurveTo(mx,y0,mx,y1,x1,y1);g.lineTo(x2,y1);};
  g.setLineDash([]);path();g.strokeStyle='rgba(90,210,255,'+(al*0.3)+')';g.lineWidth=7;g.stroke();
  g.setLineDash([5,4]);g.lineDashOffset=-(t*0.7)%9;path();g.strokeStyle='rgba(170,240,255,'+al+')';g.lineWidth=2.4;g.stroke();g.setLineDash([]);
  g.beginPath();g.moveTo(x2-6,y1-5);g.lineTo(x2,y1);g.lineTo(x2-6,y1+5);g.strokeStyle='rgba(170,240,255,'+al+')';g.lineWidth=2.4;g.stroke();}
 else{const sx=Math.max(x0+20,bx-12),yy=P.y;g.setLineDash([4,3]);g.lineDashOffset=-(t*0.5)%7;g.beginPath();g.moveTo(x0,yy-4);g.lineTo(sx,yy-4);g.strokeStyle='rgba(255,110,90,'+(al*0.8)+')';g.lineWidth=2;g.stroke();g.setLineDash([]);
  g.beginPath();g.moveTo(sx,yy-11);g.lineTo(sx,yy+3);g.moveTo(sx-5,yy-11);g.lineTo(sx-5,yy+3);g.strokeStyle='rgba(255,90,70,'+al+')';g.lineWidth=2.6;g.stroke();}
 g.restore();}
/* ---- lámpafigyelő: a legközelebbi jelzőlámpa állapota, hátralévő ideje, és hogy át fogsz-e érni ---- */
function drawLightAdvisor(g){if(!LEG||!P)return false;const front=P.dist+112,fk=pxToKm(LEG,front);let l=null,d=9;
 for(const q of LEG.lights){const dd=(pxToKm(LEG,q.x)-fk);if(dd>-0.005&&dd<0.45&&dd<d){d=dd;l=q;}}if(!l)return false;
 const t=G.t,st=lightState(l,t),c=(t+l.ph)%LG_C,rem=st==='green'?LG_G-c:st==='yellow'?LG_G+LG_Y-c:LG_C-c,len=st==='green'?LG_G:st==='yellow'?LG_Y:LG_R,secs=Math.ceil(rem/60);
 const v=Math.max(0,P.kmh)/3.6,dm=Math.max(0,d*1000),eta=v>0.8?dm/v*60:1e9,arr=eta<1e8?lightState(l,t+Math.round(eta)):st;
 let adv,ac;if(dm<6&&st!=='green'){adv='ÁLLJ';ac='#ff5a4a';}else if(st==='red'&&v<0.8){adv='VÁRJ';ac='#ff8a7a';}else if(arr==='green'){adv='ÁTÉRSZ';ac='#5bd06a';}else if(arr==='yellow'){adv='LASSÍTS';ac='#ffcf33';}else{adv='FÉKEZZ';ac='#ff8a7a';}
 const x=W-74,y=82,w=68,h=58,col=st==='red'?'#ff3b30':st==='yellow'?'#ffcc00':'#34c759';
 frr(g,UI_BG,x,y,w,h,10);g.strokeStyle=col;g.lineWidth=1;rrect(g,x+0.5,y+0.5,w-1,h-1,10);g.stroke();
 // lámpatest
 frr(g,'#1b1f26',x+5,y+5,15,44,4);g.strokeStyle='#3a404c';g.lineWidth=0.8;rrect(g,x+5,y+5,15,44,4);g.stroke();
 const lamps=[['red','#ff3b30','#3a1512'],['yellow','#ffcc00','#3a3212'],['green','#34c759','#0f2a16']];
 lamps.forEach(([k,on,off],i)=>{const ly=y+12+i*14,lit=st===k||(st==='yellow'&&k==='red'&&false);if(lit)glow(g,x+12.5,ly,9,on+'99');disc(g,lit?on:off,x+12.5,ly,4.6);if(lit)disc(g,'rgba(255,255,255,0.45)',x+11.2,ly-1.4,1.4);});
 // hátralévő idő: szám + fogyó csík
 text(g,secs+' mp',x+44,y+6,col,1.3,'center',null);frr(g,'#2a2f3a',x+24,y+19,40,3,1.5);frr(g,col,x+24,y+19,40*clamp(rem/len,0,1),3,1.5);
 text(g,dm<1000?Math.round(dm/5)*5+' m':fmt(d,1)+' km',x+44,y+27,'#dfe6ee',1,'center',null);
 frr(g,ac,x+22,y+38,44,13,4);text(g,adv,x+44,y+41,'#10141c',adv.length>6?0.9:1,'center',null);
 return true;}
function drawHUD(g){const L=LEGS[G.leg],T=G.trip,s=seg(),t=G.t,blinkOn=(t%40)<20;
 // bal oldal: műszerfal
 frr(g,UI_BG,3,3,204,46,10);g.strokeStyle='rgba(255,255,255,0.14)';g.lineWidth=0.7;rrect(g,3,3,204,46,10);g.stroke();
 const sp=Math.abs(P.kmh),over=P.kmh>s.limit+5;gauge(g,26,26,19,sp,200,10);text(g,String(Math.round(sp)),26,31,over?'#ff6b6b':'#ffffff',1,'center',null);
 gauge(g,67,27,15,P.rpm||0,7000,7,6/7);text(g,String(P.gear||'N'),67,29,'#ffd84a',1,'center',null);if(P.cruise){frr(g,'#123a5a',52,40,30,9,3);text(g,'T'+P.cruise,67,41,'#7fd1ff',1,'center',null);}
 const fl=T.fuel/CAR.tank;frr(g,'#1b212b',89,8,5,28,2);frr(g,fl>0.25?'#5bd06a':fl>0.12?'#ffcf33':'#ff4d4d',89.6,8.6+26.8*(1-fl),3.8,26.8*fl,1.6);text(g,'F',96,8,'#8a96a6',1,'left',null);text(g,'E',96,29,'#8a96a6',1,'left',null);
 text(g,fmt(T.fuel,0)+'l',93,39,T.fuel<7?'#ff6b6b':'#cfd6df',1,'center',null);
 {const lv=s.limit,big=lv>=100,ov=P.kmh>lv+5&&((t>>4)&1);disc(g,ov?'#ffeb3b':'#d32f2f',117,16.5,12.2);disc(g,'#ffffff',117,16.5,9.4);const sc=big?0.86:1.15;text(g,String(lv),117.4,16.5-3.5*sc,'#111',sc,'center',null);}
 const avg=P.avgKm>0.5?P.avgL/P.avgKm*100:0;text(g,'Ø'+(avg?fmt(avg,1):'-'),117,31,'#cfd6df',1,'center',null);
 const lamps=[['pos',P.lightMode>=1],['low',P.lightMode>=2],['high',P.lightMode===3||P.flashOn],['fogF',P.fogF],['fogR',P.fogR],
  ['blL',(P.haz||P.flat||P.blink>0&&P.lastLane>P.lane)&&blinkOn],['blR',(P.haz||P.flat||P.blink>0&&P.lastLane<P.lane)&&blinkOn],['haz',P.haz],['rev',P.rev],['door',P.door>0.05],
  ['fuel',T.fuel<7],['radio',radio.on],['tyre',!!P.flat||!T.spare],['brake',!!P.hb]];
 lamps.forEach((l,i)=>lamp(g,134+(i%5)*14,9+Math.floor(i/5)*12,l[0],l[1]));
 // közép: kedv
 frr(g,'rgba(8,11,18,0.6)',W/2-30,27,60,L.live?32:23,7);/* a szívek és a vezetési idő ne az égre íródjon */for(let i=0;i<5;i++)text(g,'♥',W/2-17+i*7,31,i<T.mood?'#ff4d6d':'#3a404c',1,'left',null);{const m=Math.floor((T.driveS||0)/60);text(g,'Vez. '+m+' p',W/2,(L.live?50:41),m>=30?((t>>4)&1?'#ff6b6b':'#ffcf33'):m>=25?'#ffcf33':'#8a96a6',1,'center',null);}if(L.live)text(g,fmt(L.temp,0)+' °C'.replace('°',''),W/2,41,'#9fd8ff',1,'center');
 // jobb oldal: út, pénz, készletek
 const rx=W-207;frr(g,UI_BG,rx,3,204,46,10);g.strokeStyle='rgba(255,255,255,0.14)';g.lineWidth=0.7;rrect(g,rx,3,204,46,10);g.stroke();
 const route=(L.from.split(',')[0]+' > '+L.to).toUpperCase();text(g,route.length>21?route.slice(0,20)+'.':route,rx+7,8,'#ffd84a',1,'left',null);{const lt=G.lastTx&&G.lastTx.t<110?G.lastTx:null;if(lt)lt.t++;const ms=lt&&lt.t<80?(lt.a>0?'+':'-')+fmt(Math.abs(lt.a))+' Ft':fmt(T.money)+' Ft';const mw=textW(ms)+16;
  frr(g,lt&&lt.t<80?(lt.a>0?'rgba(40,140,70,0.55)':'rgba(170,50,50,0.5)'):'rgba(255,255,255,0.08)',W-8-mw,3.5,mw+3,10,5);
  text(g,ms,W-13,6,lt&&lt.t<80?'#ffffff':T.money<0?'#ff8a8a':'#b7ffcf',1,'right',null);poly(g,'rgba(255,255,255,0.55)',[[W-10.5,6],[W-7.5,8.5],[W-10.5,11]]);}
 const lk=LEGS[G.leg].km,pr=Math.min(1,legKm()/lk),bx=rx+7,bw=190;frr(g,'#1b212b',bx,18,bw,4,2);frr(g,lg(g,bx,0,bx+bw,0,[[0,'#2f8fd8'],[1,'#4fc3f7']]),bx,18,bw*pr,4,2);
 for(const p of LEG.pois)if(p.type==='fuel')disc(g,'#5bd06a',bx+bw*pxToKm(LEG,p.x)/lk,20,1.1);disc(g,'#ffd84a',bx+bw*pr,20,2.2);
 {const k=legKm();text(g,(k<1?Math.floor(k*1000)+' m':fmt(Math.floor(k*1000)/1000,3))+' / '+fmt(L.km)+' km'+(LEG.ts>1?'  '+LEG.ts+'x':''),rx+7,26,'#ffffff',1,'left',null);}text(g,'Össz '+fmt(T.km,0)+' km',W-10,26,'#9fb0c2',1,'right',null);
 const bar=(x,lbl,v)=>{text(g,lbl,x,37,'#9fb0c2',1,'left',null);frr(g,'#1b212b',x+textW(lbl)+3,38,30,5,2);frr(g,v<20?'#ff6b6b':v<45?'#ffcf33':'#5bd06a',x+textW(lbl)+3,38,30*v/100,5,2);};
 bar(rx+7,'Kaja',T.food);bar(rx+70,'Baba',T.baby);bar(rx+133,'Autó',hpOf(T));
 // érkező dolgok listája jobb oldalt (a GPS külön gombbal nyílik)
 const mr=[W-112,52,109,0];/* a közeledő dolgok a felső haladási sávon (drawStrip), a lámpa a jobb oldali lámpafigyelőn */
 // jelzések
 const cxp=(W-mr[2]-8)/2+2;const pano=P.sub==='rest'&&P.rest&&P.rest.vista&&P.rest.t>55&&P.rest.t<475;let y=PERF.on?95:84;const pill=(txt,col)=>{if(pano)return;/* a panoráma idején a felirata a képen van */for(const ln of wrapTxt(txt,2*cxp-8)){const w=textW(ln.toUpperCase())+10;frr(g,UI_PILL,cxp-w/2,y-2,w,11,5);text(g,ln,cxp,y,col,1,'center',null);y+=13;}};
 if(G.segInfo)pill(G.segInfo.txt,'#ffffff');if(G.msg)pill(G.msg.txt,G.msg.col);
 if(P.ev&&EVDEF[P.ev.type]){const d=EVDEF[P.ev.type];pill(d.msg,'#ffb347');const pr2=P.ev.stopT/d.stop;frr(g,'#2a2f3a',cxp-60,y-3,120,4,2);frr(g,P.ev.stopT?'#5bd06a':'#ff8a5a',cxp-60,y-3,120*(P.ev.stopT?pr2:P.ev.t/d.time),4,2);y+=5;}
 G.chips=[];if(P.sub==='drive'){
  if(P.auto){const d=Math.max(0,kmBetween(LEG,P.dist,P.auto.tx));const tx='MEGÁLLÁS: '+POI_NAME[P.auto.type].toUpperCase()+' '+distStr(d).toUpperCase()+'   X MÉGSE';const w=textW(tx)+14;
   frr(g,'rgba(30,110,60,0.9)',cxp-w/2,y-3,w,13,6);g.strokeStyle='rgba(255,255,255,0.5)';g.lineWidth=0.6;rrect(g,cxp-w/2,y-3,w,13,6);g.stroke();text(g,tx,cxp,y,'#ffffff',1,'center',null);G.chips.push({r:[cxp-w/2-4,y-6,w+8,19],cancel:true});y+=16;}
  else if(!P.flat){const cs=stopChips();if(cs.length){const items=cs.map(c=>({c:c,t:'P '+poiName(c.p).toUpperCase()+' '+distStr(c.d).toUpperCase()}));const gap=4;let tw=-gap;for(const it of items){it.w=textW(it.t)+12;tw+=it.w+gap;}
   let x=cxp-tw/2;const pulse=0.5+0.5*Math.sin(G.t*0.12);for(const it of items){frr(g,UI_PILL,x,y-3,it.w,13,5);g.strokeStyle='rgba(124,217,156,'+(0.45+pulse*0.4)+')';g.lineWidth=0.8;rrect(g,x,y-3,it.w,13,6);g.stroke();
    frr(g,'#2e8b57',x+2,y-1.5,9,10,3);text(g,'P',x+6.5,y,'#ffffff',1,'center',null);text(g,it.t.slice(2),x+13,y,'#bff5cf',1,'left',null);G.chips.push({r:[x-2,y-7,it.w+4,21],p:it.c.p});x+=it.w+gap;}y+=16;}}
  const vd=LEG.pois.find(p=>p.type==='veda'&&!p.passed&&(p.x-P.dist)*LEG.kmPerPx>0.05&&(p.x-P.dist)*LEG.kmPerPx<0.6);if(vd)pill('Sebességmérés '+distStr((vd.x-P.dist)*LEG.kmPerPx),'#ffcf33');
  if(P.ev&&P.ev.type==='police'){const d=(P.ev.x-(P.dist+112))*LEG.kmPerPx;if(d>0)pill('Rendőri traffipax '+distStr(d)+' - max '+s.limit+' km/h',P.kmh>s.limit+5&&((t>>3)&1)?'#ff8a8a':'#7fb2ff');}}
 if(P.flat&&P.sub==='drive')pill('Defekt! Állj meg a szélső (felső) sávban!','#ff6b6b');
 if((T.driveS||0)>=1800&&P.sub==='drive'&&((t>>5)&1))pill('Apa fáradt: állj félre a szélső sávban!','#ffcf33');
 if(P.sub==='sos'&&P.sos&&P.sos.step==='help')pill('SOS: '+P.sos.nm+(P.sos.t<205?' - a szerelő úton van...':P.sos.t<415?' - dolgozik a szerelő':''),'#ffd84a');
 if(P.sub==='total')pill(P.tt<330?(P.towWhy==='sos'?'SOS: a tréler úton van...':'Totálkár: a tréler úton van...'):P.tt<630?'Az autót felhúzzák a trélerre':'Irány a szerviz, 1 km-rel vissza','#ff8a5a');
 if(P.sub==='repair'&&P.rp)pill('Szerviz: javítás '+Math.min(100,Math.round(P.rp.t/420*100))+'%'+(P.rp.t>150?' - koppints a továbbhoz':''),'#ffd84a');
 if(P.sub==='wash'&&P.wash&&P.wash.step==='run'){const pr=WASH_PROGS[P.wash.prog];pill('Autómosó: '+WASH_NAME[P.wash.phase]+' ('+(Math.floor(P.wash.t/110)+1)+'/'+(P.wash.ph||pr.ph).length+')','#7fd1ff');}
 if(P.rsT>0&&P.sub==='drive')pill('Félreállunk pihenni...','#bff5cf');
 if(P.sub==='rest'&&P.rest)pill((P.rest.road?'Pihenő az út szélén':P.rest.vista==='sea'?'Tengerparti megálló: strand, panoráma':P.rest.vista==='mt'?'Kilátó: hegyi panoráma':'Pihenő: nyújtózkodás, játszótér')+(P.rest.t>150?' - koppints a továbbhoz':''),'#bff5cf');
 if(P.cranky&&P.sub==='drive'&&((t>>5)&1))pill('A család nyűgös: állj félre a szélső sávban!','#ff8a5a');
 if(radio.show>0){g.globalAlpha=Math.min(1,radio.show/30);const nm=radio.on?STATIONS[radio.idx].name:'Rádió kikapcsolva';text(g,nm,W/2,isTouch?140:84,'#ffd84a',1.8,'center','#3a1a00');g.globalAlpha=1;}
 if(G.banner>0&&G.banner<230&&P.boarding<0){const a=Math.min(1,G.banner/30);g.globalAlpha=a;frr(g,UI_BG,70,100,340,50,10);text(g,L.from+' > '+L.to,W/2,108,'#ffd84a',1.3,'center');
  text(g,fmt(L.km)+' km  -  '+WNAME[L.weather]+TNAME[L.time]+'  -  benzin: '+L.price+' Ft/l',W/2,125,'#ffffff',1,'center');text(g,'Gáz: jobbra nyíl / GÁZ pedál',W/2,137,'#9fb0c2',1,'center');g.globalAlpha=1;}
 if(G.paused)R(g,'rgba(10,12,20,0.55)',0,0,W,H);}
function drawParts(g,world){for(const p of parts){if(!!p.world!==world)continue;const x=p.world?p.x-P.dist+PX:p.x,y=p.y;
 if(p.type==='puff'){disc(g,p.col,x,y,(p.sz||1)+(1-p.life/p.max)*(p.gr||4));}else frr(g,p.col,x,y,2,2,1);}}
/* szakaszonkénti tájegység (pl. az Alpok a Vršič-hágónál): a leg adatai, csak a tájegység más */
const LRG={};function legRg(L,rg){if(!rg||rg===L.region)return L;const k=G.leg+'|'+rg;let o=LRG[k];if(!o||o.weather!==L.weather||o.time!==L.time){o=LRG[k]=Object.assign({},L,{region:rg});}return o;}
/* LEJTŐ: a talaj (közeli táj, út, forgalom, autó) egy külön képre rajzolódik, majd 8 képpontos függőleges csíkokban,
   egész képpontnyi függőleges eltolással kerül a képernyőre: csak egyenes képmásolás (nincs ferdítés, nincs újramintavételezés),
   így a gyenge, videókártya nélkül rajzoló telefonon sem akad. Az épületek, fák, oszlopok függőlegesek maradnak.
   Egy képernyőn kb. 33 m út látszik, ezen belül a lejtő gyakorlatilag egyenes: elég az autó alatti meredekség. */
let GRC=null;const GRM=64;
const tiltE=()=>{const t=P.tilt||0;return Math.sign(t)*Math.max(0,Math.abs(t)-0.01);};
const tiltOn=()=>!LOWQ&&Math.abs(tiltE())>0.0015&&!P.carOff;
function scrDy(x){return tiltOn()?-tiltE()*(x-PX-56):0;}
function drawPlay(g){if(typeof TM!=='undefined'&&(TM.view!=='now'||TM.fx&&TM.fx.tun)){tmDraw(g);return;}const L0=LEGS[G.leg],t=G.t;lights=[];const s=seg();
 // tájegység-váltás (pl. alföld -> Alpok) lágy átúsztatással
 const L=legRg(L0,s.rg);if(G.rgCur!==L.region){G.rgPrev=G.rgCur;G.rgCur=L.region;G.rgT=G.rgPrev?60:0;}
 let ox=0,oy=0;if(G.shake>0){ox=rnd(-1.5,1.5);oy=rnd(-1.5,1.5);}
 const rough=P.kmh>10?(QAMP[s.q]*P.kmh/400):0;if(rough>0.05){const tm=performance.now()/1000;oy+=rough*0.55*(Math.sin(tm*23)*0.7+Math.sin(tm*37+1.3)*0.3);}/* egyenletes, finom rezgés a rossz úton (nem véletlenszerű ugrálás képkockánként) */
 g.save();g.translate(ox,oy);
 drawSky(g,L,t);drawClouds(g,L,P.dist,t);
 if(G.rgT>0&&G.rgPrev){const Lp=legRg(L0,G.rgPrev===L0.region?null:G.rgPrev);drawFar(g,Lp,s,P.dist,lights);g.globalAlpha=1-G.rgT/60;drawFar(g,L,s,P.dist,lights);g.globalAlpha=1;if(!G.paused)G.rgT--;}else drawFar(g,L,s,P.dist,lights);
 if(LEG.hps&&LEG.hps.length)drawSerpBG(g,LEG,P.dist);
 const tilt=tiltOn(),nL0=lights.length,g0=g;
 if(tilt){if(!GRC||GRC.sc!==SC){const [c,x]=mk(W,H+GRM*2,SC);GRC={c:c,g:x,sc:SC};}
  // a lejtő miatt fent kilátszó sáv kitöltése a közeli táj színével
  R(g,s.type==='town'?'#c4beb3':L.weather==='snow'?'#eef3f7':'#5d9a4e',0,ROADT-12,W,34);
  g=GRC.g;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,GRC.c.width,GRC.c.height);g.setTransform(SC,0,0,SC,ox*SC,(GRM+oy)*SC);}
 drawMid(g,L,LEG,P.dist,lights);
 if(L.weather==='fog')R(g,'rgba(222,228,234,0.55)',0,0,W,ROADT);
 if(G.leg===0&&P.dist<400){house(g,PX+14-P.dist,ROADT-8,'#f2e2b8','#b5452b',L.time==='night',lights,false,'12');roadSign(g,PX-66-P.dist,ROADT-4,'Táncsics Mihály utca','town');}
 drawNear(g,L,LEG,P.dist,lights,t);drawTerrainSigns(g,LEG,P.dist);if(LEG.tunnels&&LEG.tunnels.length)drawTunnels(g,LEG,P.dist,t,lights);drawRoad(g,L,LEG,P.dist,t);drawMarkings(g,LEG,P.dist,t);drawSvc(g,L,P.dist);drawSkids(g);
 drawPOIs(g,L,LEG,P.dist,lights,t);
 const dsx=LEG.len+260-P.dist+PX;if(dsx<W+150&&dsx>-200){const txt=(G.leg===LEGS.length-1?'Isten hozott itthon, '+HOME+'!':'Üdvözöl: '+L.to).toUpperCase(),w=textW(txt)+16;line(g,'#6b4a2b',dsx+6,ROADT-8,dsx+6,ROADT-70,2.4);line(g,'#6b4a2b',dsx+w-6,ROADT-8,dsx+w-6,ROADT-70,2.4);frr(g,'#ffffff',dsx,ROADT-88,w,24,2);frr(g,'#2e7d4f',dsx+2,ROADT-86,w-4,20,2);text(g,txt,dsx+8,ROADT-79,'#ffffff',1,'left',null);}
 for(const l of LEG.lights)drawTrafficLight(g,l,P.dist,t);
 if(P.ws!==undefined&&P.ws!==null)drawGarage(g,P.ws-P.dist+PX,L.time==='night'||L.time==='dusk',lights,t,P.sub==='repair');
 if(P.sub==='rest'&&P.rest)drawRest(g,t);
 const list=ents.map(e=>({y:e.y,e:e}));list.push({y:P.y+0.01,e:null});list.sort((a,b)=>a.y-b.y);
 if(P.sub==='wash'&&P.wash&&P.wash.step!=='menu')drawWashBack(g,t);
 for(const it of list){const e=it.e;if(!e){if(P.tw)drawTowTruck(g,P.tw.x+P.tw.dx,P.y,P.tw.tilt,t,lights,towHook());if(P.looseW)drawLooseW(g);if(P.carOff)towPose(g);drawPlayer(g,t);if(P.carOff)g.restore();if(P.sub==='sos')drawMechanic(g,t);if(P.sub==='wash')drawWashFront(g,t);if(P.sparkle>0){P.sparkle--;for(let k=0;k<6;k++){const ph=((t+k*17)%40)/40,sx=PX+10+hsh(k*7+((t/40)|0))*96,sy=P.y-50+hsh(k*3+((t/40)|0))*30,r=Math.sin(ph*Math.PI)*3;if(r>0.3){line(g,'#ffffff',sx-r,sy,sx+r,sy,0.6);line(g,'#ffffff',sx,sy-r,sx,sy+r,0.6);}}}continue;}const ex=e.x-P.dist+PX;if(ex+(e.w||40)<-40||ex>W+20)continue;
  if(e.kind==='traffic'){const cover=it.y>P.y&&ex<PX+112&&ex+e.w>PX&&e.y-P.y<46;e.fa=lerp(e.fa===undefined?1:e.fa,cover?(e.tp==='truck'||e.tp==='bus'?0.74:0.55):1,0.12);if(e.fa<0.98)g.globalAlpha=e.fa;drawTraffic(g,e,ex,lights,P.lightMode>=2,t);g.globalAlpha=1;if(e.help){if((t>>4)&1){glow(g,ex+e.w-1,e.y-14,6,'rgba(255,170,30,0.9)');glow(g,ex+1,e.y-16,6,'rgba(255,170,30,0.9)');}
   if(e.help==='truck')for(let k=0;k<5;k++)frr(g,['#b07a42','#c8955a','#8a5a2b'][k%3],ex-30+k*9,e.y-(k%2?16:8),8,8,1);if(!(P.ev&&P.ev.type==='help'&&P.ev.hs&&P.ev.x===e.x))person(g,ex-12,e.y+4,'idegen',t,'wave');triangle(g,ex-48,e.y+2);}}else if(e.kind==='animal')drawAnimal(g,e,ex,t);else if(e.kind==='spot')drawSpot(g,e,ex,t);else drawObstacle(g,e,ex,t);}
 for(const w of P.walk)person(g,w.x,w.y,w.w,w.t+(w.out?0:0),w.out&&w.x>=w.tx?'wave':'walk');
 if(P.ev&&P.ev.type==='help'&&P.ev.hs)drawHandshake(g,t);
 for(const p of LEG.pois)if(p.type==='veda')drawVedaFront(g,p,p.x-P.dist+PX);
 drawParts(g,true);
 if(tilt){g=g0;const c=GRC.c,st=8;for(let x=0;x<W;x+=st){const sx=Math.round(x*SC),sw=Math.round((x+st)*SC)-sx,dy=Math.round(scrDy(x+st/2)*SC)/SC;
   g.drawImage(c,sx,0,sw,c.height,sx/SC,dy-GRM,sw/SC,c.height/SC);}
  for(let i=nL0;i<lights.length;i++){const l=lights[i],d=scrDy(l.x);l.y+=d;if(l.cone)l.g+=d;}}
 drawWeather(g,L,t);darkness(g,L);drawLaneGuide(g,t,L);drawBubble(g);g.restore();drawParts(g,false);drawHUDc(g);if(P.sub==='rest'&&P.rest&&P.rest.vista)drawPano(g,P.rest,t);drawHelpBtn(g);if(P.sub==='drive'||P.sub==='total'||P.sub==='fix'||P.sub==='sos'){drawStrip(g);const la=drawLightAdvisor(g);if(P.sub==='drive')drawTownAdvisor(g,la?144:82);}if(P.fadeA>0)R(g,'rgba(0,0,0,'+P.fadeA+')',0,0,W,H);if(G.eyelid>0.02){const k=G.eyelid,hh=H*0.2*k;g.fillStyle=lg(g,0,0,0,hh+12,[[0,'#000'],[Math.max(0.01,hh/(hh+12)),'#000'],[1,'rgba(0,0,0,0)']]);g.fillRect(0,0,W,hh+12);g.fillStyle=lg(g,0,H,0,H-hh-12,[[0,'#000'],[Math.max(0.01,hh/(hh+12)),'#000'],[1,'rgba(0,0,0,0)']]);g.fillRect(0,H-hh-12,W,hh+12);const msg='Apa elbóbiskolt! Fáradt, állj meg pihenni!';const mw=textW(msg.toUpperCase())+16;frr(g,'rgba(120,20,20,0.9)',W/2-mw/2,H/2-8,mw,16,6);text(g,msg,W/2,H/2-3,'#ffffff',1,'center',null);}if(P.sub==='pump')drawPumpUI(g);if(P.sub==='wash')drawWashUI(g);if(P.sub==='sos')drawSOSUI(g);if(P.sub==='shop')drawShopUI(g);if(MG)drawMini(g);if(typeof TM!=='undefined')tmTop(g);}

/* ---------- képernyők ---------- */
const VIEWS=['side','front','rear','top'],VNAMES=['Oldalnézet','Elölnézet','Hátulnézet','Felülnézet'];
const TITLE_L={region:'hu',weather:'sun',time:'day'},TITLE_LEG={segs:[{type:'village',name:HOME,q:'good',x0:-1e9,x1:1e9,limit:50}]};
function drawView(g,v,t,ph){const o={pos:true,t:t,ang:t*0.09,door:(v==='side')?Math.max(0,Math.min(1,(ph-0.35)*8,(0.8-ph)*8)):0,blink:((t>>4)&1)===1,brake:((t>>5)&3)===0,wipe:(Math.sin(t*0.08)+1)/2,lightsOn:true,bounce:true,
 wF:Math.sin(t*0.12)*0.6,wR:Math.sin(t*0.12-1)*0.6,pitch:Math.sin(t*0.06)*0.01};
 if(v==='side'||v==='sideR')drawCarSide(g,0,0,0,o,null);else if(v==='front')drawFront(g,20,0,o);else if(v==='rear')drawRear(g,20,0,o);else drawTop(g,2,0,o);}
function titleOpts(){const o=[];if(G.save&&(G.save.leg>0||G.save.dist>0))o.push({l:'Folytatás ('+LEGS[G.save.leg].from.split(',')[0]+' > '+LEGS[G.save.leg].to+(G.save.dist?', '+fmt(G.save.km!=null?G.save.km:G.save.dist/(PXKM/(G.save.ts||1)),1)+' km':'')+')',a:'cont'});o.push({l:'Új utazás',a:'new'});
 o.push({l:'Autó színe: '+carColor,a:'color'});o.push({l:'Utazás: '+(TS_OPTS.find(q=>q[0]===G.ts)||TS_OPTS[0])[1],a:'ts'});o.push({l:'Az autó adatai',a:'specs'});return o;}
const TSCENES=[{L:{region:'hu',weather:'sun',time:'day'},type:'village',q:'good',lbl:'Komárom, Táncsics Mihály utca'},{L:{region:'hu',weather:'sun',time:'day'},type:'motorway',q:'good',lbl:'M1 autópálya'},
 {L:{region:'alps',weather:'snow',time:'day'},type:'country',q:'medium',lbl:'Alpok'},{L:{region:'it',weather:'sun',time:'day'},type:'village',q:'cobble',lbl:'Olasz tengerpart'},
 {L:{region:'provence',weather:'sun',time:'sunset'},type:'country',q:'good',lbl:'Provence, naplemente'},{L:{region:'fr',weather:'clear',time:'night'},type:'town',q:'good',lbl:'Párizs éjjel'}];
TSCENES.forEach(sc=>sc.leg={segs:[{type:sc.type,name:'',q:sc.q,x0:-1e12,x1:1e12,limit:LIMIT[sc.type],cc:''}],pois:[],lights:[],stations:[],kmPerPx:1/PXKM,kp0:1/PXKM});
/* előre elkészített filmes rétegek (egyszer rajzolva, utána csak egy képmásolás) */
let TFX=null,TGR=null;
function titleFX(){if(TFX&&TFX.sc===SC)return TFX.c;const [c,x]=mk(W,H,SC);
 x.fillStyle=lg(x,0,0,0,H,[[0,'rgba(0,95,150,0.16)'],[0.5,'rgba(0,0,0,0)'],[1,'rgba(255,140,60,0.14)']]);x.fillRect(0,0,W,H);
 x.fillStyle=rg(x,W*0.58,H*0.52,H*0.3,W*0.72,[[0,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,0.62)']]);x.fillRect(0,0,W,H);TFX={c:c,sc:SC};return c;}
function grainTile(){if(TGR)return TGR;const [c,x]=mk(W+16,H+16,1);for(let i=0;i<2600;i++){x.fillStyle=Math.random()>0.5?'rgba(255,255,255,0.07)':'rgba(0,0,0,0.09)';x.fillRect(Math.random()*(W+16),Math.random()*(H+16),1,1);}TGR=c;return c;}
/* gyenge módban a kijelző csak minden 3. képkockán rajzolódik újra, közben a kész képe másolódik */
let HUDC=null;
/* a műszerfal egy képbe rajzolódik, és csak minden 2. (takarékos módban 3.) lépésben frissül: így képkockánként 1 művelet ~110 helyett */
function drawHUDc(g){if(!HUDC||HUDC.sc!==SC){const [c,x]=mk(W,H,SC);HUDC={c:c,x:x,sc:SC,t:-9};}
 if(G.t-HUDC.t>=(LOWQ?3:2)||G.t<HUDC.t||TAPD||G.paused){const x=HUDC.x;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,HUDC.c.width,HUDC.c.height);x.setTransform(SC,0,0,SC,0,0);drawHUD(x);HUDC.t=G.t;}
 g.drawImage(HUDC.c,0,0,W,H);}
function introT(){return 999;}
function introT_old(){if(G.introSeen)return 999;if(G.st>=170)G.introSeen=true;return G.st;}
const CREDITS=['Apa','Anya','Anna (5)','Petra (3)','kis Atti (10 hó)','és a családi egyterű'];
/* ---- főmenü: egyetlen álló, filmplakát jellegű kép (egyszer rajzolódik, utána nincs animáció) ---- */
function drawPoster(g){const mR=Math.max(0,Math.min(W*0.6,G.menuR||W*0.36)),cx=Math.round((mR+W)/2),hz=166,road=236;
 // aranyóra: mély kék égbolt, a horizont felé narancs és barack
 g.fillStyle=lg(g,0,0,0,hz,[[0,'#0d1b3d'],[0.32,'#2c4377'],[0.62,'#b06a6e'],[0.84,'#f39a5c'],[1,'#ffd9a0']]);g.fillRect(0,0,W,hz+2);
 for(let i=0;i<60;i++){const x=hsh(i*7)*W,y=hsh(i*13)*55;g.fillStyle='rgba(255,255,255,'+(0.2+hsh(i)*0.5)*(1-y/55)+')';g.fillRect(x,y,0.6,0.6);}
 // nap a horizont fölött, nagy fénykoronával és sugarakkal
 const sx=Math.min(W-40,cx+86),sy=hz-16;
 g.fillStyle=rg(g,sx,sy,4,170,[[0,'rgba(255,236,190,0.75)'],[0.25,'rgba(255,190,120,0.35)'],[1,'rgba(255,140,90,0)']]);g.fillRect(0,0,W,hz+40);
 g.save();g.globalAlpha=0.08;g.fillStyle='#fff2cc';for(let k=0;k<9;k++){const a=-Math.PI*(0.08+k*0.105),l=260;g.beginPath();g.moveTo(sx,sy);g.lineTo(sx+Math.cos(a-0.03)*l,sy+Math.sin(a-0.03)*l);g.lineTo(sx+Math.cos(a+0.03)*l,sy+Math.sin(a+0.03)*l);g.closePath();g.fill();}g.restore();
 disc(g,'#fff6dc',sx,sy,11);disc(g,'rgba(255,250,235,0.9)',sx,sy,8);
 // alulról megvilágított bárányfelhők és fátyolfelhők
 // hosszú, elnyújtott, alulról megvilágított felhősávok
 for(let k=0;k<9;k++){const y=34+k*11+hsh(k*5)*6,x=mR-30+hsh(k*7)*(W-mR),w=60+hsh(k*3)*110,h=2.2+hsh(k*11)*3,lit=Math.min(1,0.35+k*0.09);
  g.fillStyle='rgba(70,55,105,'+(0.45-k*0.02)+')';g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);g.fill();
  g.fillStyle='rgba(255,'+Math.round(150+lit*60)+','+Math.round(120+lit*40)+','+(0.25+lit*0.35)+')';g.beginPath();g.ellipse(x+w*0.08,y+h*0.45,w*0.86,h*0.5,0,0,TAU);g.fill();}
 // hegyek: a távolabbiak halványabbak (légperspektíva)
 const ridge=(col,base,amp,f1,f2,seed)=>{g.fillStyle=col;g.beginPath();g.moveTo(0,hz+2);for(let x=0;x<=W;x+=3){const y=base-amp*(0.5+0.3*Math.sin(x*f1+seed)+0.2*Math.sin(x*f2+seed*3)+0.08*Math.sin(x*0.11+seed));g.lineTo(x,y);}g.lineTo(W,hz+2);g.closePath();g.fill();};
 ridge('rgba(150,120,160,0.75)',hz-4,34,0.013,0.031,1.3);ridge('rgba(112,92,135,0.85)',hz,24,0.02,0.047,4.1);
 g.fillStyle=lg(g,0,hz-30,0,hz+2,[[0,'rgba(255,200,150,0)'],[1,'rgba(255,200,150,0.35)']]);g.fillRect(0,hz-30,W,32);
 // a Balaton: tükröződő ég, csillogó napút
 const ly=hz+1,lh=30;g.fillStyle=lg(g,0,ly,0,ly+lh,[[0,'#f4b07a'],[0.35,'#b9787e'],[1,'#3b3f66']]);g.fillRect(0,ly,W,lh);
 for(let k=0;k<70;k++){const yy=ly+1+Math.pow(hsh(k*5),1.4)*(lh-3),spread=6+(yy-ly)*2.2,xx=sx+(hsh(k*11)-0.5)*spread*2,ww=2+hsh(k*3)*6*(1+(yy-ly)/lh);g.fillStyle='rgba(255,240,200,'+(0.35+hsh(k)*0.5)+')';g.fillRect(xx,yy,ww,0.7);}
 for(let k=0;k<26;k++){const yy=ly+3+hsh(k*9)*(lh-5),xx=hsh(k*17)*W;g.fillStyle='rgba(255,220,200,0.18)';g.fillRect(xx,yy,8+hsh(k)*14,0.5);}
 // vitorlás a tavon
 {const vx=sx-70,vy=ly+9;g.fillStyle='rgba(40,30,50,0.85)';g.beginPath();g.moveTo(vx,vy);g.lineTo(vx+1,vy-12);g.lineTo(vx+7,vy);g.closePath();g.fill();g.beginPath();g.moveTo(vx-1,vy-9);g.lineTo(vx-6,vy);g.lineTo(vx-1,vy);g.fill();R(g,'rgba(40,30,50,0.85)',vx-7,vy,15,1.4);}
 // túlpart: nyárfasor, falu templomtoronnyal, ellenfényben
 const shore=ly+lh;g.fillStyle='#2b2a3c';g.fillRect(0,shore-3,W,6);
 for(let k=0;k<40;k++){const x=hsh(k*7+2)*W,h=8+hsh(k*3)*14;g.fillStyle='#262536';g.beginPath();g.ellipse(x,shore-h/2,1.8+hsh(k)*1.6,h/2,0,0,TAU);g.fill();}
 {const tx=mR+50;R(g,'#24233a',tx,shore-26,5,24);g.fillStyle='#24233a';g.beginPath();g.moveTo(tx-1,shore-26);g.lineTo(tx+2.5,shore-36);g.lineTo(tx+6,shore-26);g.fill();for(let k=0;k<5;k++)R(g,'#2a2940',tx+8+k*11,shore-8-hsh(k)*5,9,10);
  for(let k=0;k<4;k++)R(g,'rgba(255,200,120,0.8)',tx+11+k*11,shore-5,1.6,1.6);}
 // rét a nap fényében és a mező szélén szalmabálák
 g.fillStyle=lg(g,0,shore,0,road-10,[[0,'#5f6a3a'],[0.5,'#8a7f3e'],[1,'#4c5a2c']]);g.fillRect(0,shore+3,W,road-10-shore-3);
 for(let k=0;k<120;k++){const x=hsh(k*13)*W,y=shore+5+hsh(k*7)*(road-shore-18);g.strokeStyle='rgba(255,214,140,'+(0.25+hsh(k)*0.3)+')';g.lineWidth=0.6;g.beginPath();g.moveTo(x,y);g.lineTo(x+0.8,y-2.5-hsh(k*3)*2);g.stroke();}
 for(let k=0;k<3;k++){const bx=mR+30+k*64+hsh(k)*20,by=shore+13+k*2;disc(g,'#b8903f',bx,by,4.2);disc(g,'rgba(255,220,150,0.6)',bx+1.2,by-1.2,2);disc(g,'rgba(40,30,20,0.35)',bx-1.5,by+1.5,2.4);}
 // út: aszfalt meleg csillogással, szalagkorlát, útszéli jelek
 g.fillStyle='#2a2b31';g.fillRect(0,road-10,W,2);for(let x=-4;x<W;x+=26){R(g,'#5b5d63',x,road-20,1.6,10);}
 g.fillStyle=lg(g,0,road-17,0,road-12,[[0,'#d9d2c6'],[1,'#8a8378']]);g.fillRect(0,road-17,W,3);
 g.fillStyle=lg(g,0,road-8,0,H,[[0,'#4a4646'],[0.4,'#33323a'],[1,'#17161d']]);g.fillRect(0,road-8,W,H-road+8);
 g.fillStyle=lg(g,sx-160,0,sx+60,0,[[0,'rgba(255,190,130,0)'],[0.7,'rgba(255,190,130,0.16)'],[1,'rgba(255,190,130,0)']]);g.fillRect(0,road-8,W,H-road+8);
 R(g,'rgba(240,236,225,0.85)',0,road-6,W,1.2);for(let x=0;x<W;x+=30)R(g,'rgba(240,236,225,0.75)',x,road+12,16,1.2);
 // mozgás: elmosott csíkok az úton és a réten
 for(let k=0;k<26;k++){const y=road-4+hsh(k*5)*24,x=hsh(k*9)*W,w=14+hsh(k)*40;g.fillStyle='rgba(255,230,200,'+(0.05+hsh(k*3)*0.07)+')';g.fillRect(x,y,w,0.6);}
 // a családi autó (a játékbeli), mindenki benne, menet közben, a nap felé
 const s=1.62,ax=cx-Math.round(57*s)-8;
 g.fillStyle=rg(g,ax+57*s-26,road+1,4,90,[[0,'rgba(0,0,0,0.6)'],[1,'rgba(0,0,0,0)']]);g.save();g.translate(ax+57*s-26,road+1);g.scale(1.4,0.1);g.beginPath();g.arc(0,0,80,0,TAU);g.fill();g.restore();
 g.save();g.translate(ax,road);g.scale(s,s);drawCarSide(g,0,-55.5,-55.5,{t:30,ang:0.7,pos:true,lightsOn:true,spd:90,bounce:false,pitch:0,dirt:0,dmg:0,live:true},null);g.restore();
 // ellenfény: meleg csillanás az autó elején (a nap felől)
 g.save();g.globalCompositeOperation='lighter';g.fillStyle=rg(g,ax+112*s,road-34*s,2,40*s,[[0,'rgba(255,170,90,0.28)'],[1,'rgba(255,170,90,0)']]);g.beginPath();g.arc(ax+112*s,road-34*s,40*s,0,TAU);g.fill();g.restore();
 glow(g,ax+114*s,road-16*s,16,'rgba(255,245,210,0.8)');
 // színkorrekció, vignetta, szemcse
 g.fillStyle=rg(g,cx,H*0.5,H*0.3,W*0.75,[[0,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,0.58)']]);g.fillRect(0,0,W,H);

 g.drawImage(grainTile(),0,0,W+16,H+16);
 // cím, alcím, szereplők
 const room=W-mR-16,fw=textW('VAKÁCIÓ',1),ts=Math.min(3.4,room/fw),s1=ts*0.62;
 // a sorközben az ékezet magassága (3 betűpont) is benne van, így az ékezetek nem lógnak bele a felső sorba
 text(g,homeArt()+' '+HOME+' - Európa - '+HOME+' kör',cx,10,'#ffd9b0',1,'center');
 const y1=19+s1*3,y2=y1+s1*7+3+ts*3;
 text(g,'Családi',cx,y1,'#ffd84a',s1,'center','#5a1d0c');text(g,'Vakáció',cx,y2,'#ffd84a',ts,'center','#5a1d0c');
 const ty=y2+ts*7+7;text(g,(['Apa egyedül','Két ember','Három ember','Négy ember','Öt ember'][(typeof crewCount==='function'?crewCount():5)-1]||'Öt ember')+'. Egy autó. '+fmt(Math.round(LEGS.reduce((a,L)=>a+L.km,0)/100)*100)+' kilométer.',cx,ty,'#ffffff',1,'center');
 g.fillStyle=lg(g,0,250,0,H,[[0,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,0.85)']]);g.fillRect(0,250,W,H-250);
 const cr='Apa · Anya · Anna · Petra · kis Atti';text(g,cr,cx,257,'#cfd6df',Math.min(1,(room+10)/textW(cr.toUpperCase())),'center',null);}
let POSTER=null;
function drawTitle(g){const key=SC+'|'+Math.round(G.menuR||0)+'|'+(typeof crewCount==='function'?crewCount():5);if(!POSTER||POSTER.key!==key){const [c,x]=mk(W,H,SC);drawPoster(x);POSTER={c:c,key:key};}g.drawImage(POSTER.c,0,0,W,H);}
function drawSpecs(g){R(g,'#141a26',0,0,W,H);g.save();g.translate(250,40);g.scale(1.8,1.8);drawCarSide(g,0,0,0,{t:G.t,ang:G.t*0.05,lightsOn:true},null);g.restore();
 text(g,'Az autó adatai',20,16,'#ffd84a',2);const rows=[['Típus','7 üléses egyterű'],['Motor','1.8 16V benzin'],['Teljesítmény',CAR.hp+' LE'],['Nyomaték',CAR.torque+' Nm'],['Végsebesség',CAR.top+' km/h'],['0-100 km/h',fmt(CAR.acc100,1)+' s'],
  ['Fogyasztás városban',fmt(CAR.urban,1)+' l/100 km'],['Fogyasztás országúton',fmt(CAR.extra,1)+' l/100 km'],['Vegyes fogyasztás',fmt(CAR.comb,1)+' l/100 km'],['Tank',CAR.tank+' l'],['Saját tömeg',fmt(CAR.mass)+' kg'],['Hossz',fmt(CAR.len,2)+' m'],['Gumiméret',CAR.tyre],['Ülések',CAR.seats+' (3. sor: csomagok)']];
 rows.forEach((r,i)=>{text(g,r[0],20,44+i*14,'#9fb0c2');text(g,r[1],150,44+i*14,'#ffffff');});
 text(g,'Utasok: Apa, Anya, Anna (5), Petra (3), kis Atti (10 hónapos)',20,248,'#ffd84a');text(g,isTouch?'Érintsd meg: vissza':'Enter: vissza',W-10,258,'#6f7d8c',1,'right');}
function drawMap(g){const t=G.st,i=G.leg,L=LEGS[i],T=G.trip,tt=G.t;
 // indulás előtti kép: a szakasz tája, az autó, és a cél képeslapja (a térkép a GPS gombbal nyílik)
 drawSky(g,L,tt);drawClouds(g,L,tt*0.4,tt);drawFar(g,L,TITLE_LEG.segs[0],tt*0.4,null);drawRoad(g,L,TITLE_LEG,0,tt);
 drawCarSide(g,26,232-55.5,232-55.5,{t:tt,ang:0},null);
 const to=L.to.split(' (')[0],from=L.from.split(',')[0],cw=108,ch=148,cx=W-cw-12,cy=12;frr(g,'rgba(0,0,0,0.35)',cx+3,cy+3,cw,ch,4);frr(g,'#f5ecd7',cx,cy,cw,ch,4);
 g.save();g.translate(cx+5,cy+5);g.scale(0.629,0.629);drawLandmark(g,lmkOf(L.to),0,0,156,188);g.restore();text(g,to,cx+cw/2,cy+ch-17,'#1b1f2a',to.length<=9?1.4:1,'center',null);
 const rows=[[fmt(L.km)+' km  -  '+WNAME[L.weather]+TNAME[L.time]+(L.live?' ('+fmt(L.temp,0)+' fok)':''),'#ffffff'],['Benzin (95): '+L.price+' Ft/l','#cfd6df'],
  ['Tank '+fmt(T.fuel,1)+' l   Pénz '+fmt(T.money)+' Ft','#cfd6df'],['Kaja '+Math.round(T.food)+'%   Baba '+Math.round(T.baby)+'%   Eddig '+fmt(T.km,0)+' km','#cfd6df']];
 const tw=Math.max(textW(((i+1)+'/'+LEGS.length+'. szakasz - következő úti cél').toUpperCase()),textW((from+' > '+to).toUpperCase())*1.4,...rows.map(r=>textW(r[0].toUpperCase())))+18;
 frr(g,'rgba(10,13,22,0.78)',10,12,Math.min(W-140,tw),40+rows.length*11,7);
 text(g,(i+1)+'/'+LEGS.length+'. szakasz - következő úti cél',18,17,'#ffd84a',1,'left',null);text(g,from+' > '+to,18,29,'#ffffff',1.4,'left',null);
 rows.forEach((r,k)=>text(g,r[0],18,47+k*11,r[1],1,'left',null));
 if(!isTouch&&t>25&&((t>>4)&1))text(g,'Enter: indulás   G: GPS',W-10,H-12,'#ffffff',1,'right');}
const lmkOf=to=>LMK[to]!==undefined?LMK[to]:/\(haza\)$/.test(to)?99:0;/* más kiinduló városnál a hazaérkezés képe az általános magyar kisváros */
const LMK={'Siófok':0,'Keszthely':1,'Bécs':2,'Prága':8,'Berlin':9,'Amszterdam':10,'Párizs':5,'Barcelona':11,'Nizza':6,'Velence':4,'Salzburg (Alpok)':3,'Komárom (haza)':7,
 'Zágráb':12,'Ljubljana':13,'Firenze':14,'Róma':15,'Madrid':16,'Lisszabon':17,'Bordeaux':18,'Hamburg':19,'Koppenhága':20,'Varsó':21,'Krakkó':22};
/* új képeslap-látványosságok (12-22) egyszerű, saját rajzzal */
function cityCard(g,i,w,h){const sun=[16,17,18].includes(i),gy=140;g.fillStyle=lg(g,0,0,0,h,sun?[[0,'#ff9a5a'],[0.6,'#ffd9a0'],[1,'#ffe9c0']]:[[0,'#6ab8ee'],[1,'#cdeeff']]);g.fillRect(0,0,w,h);
 const ground=(c)=>{R(g,c,0,gy,w,h-gy);},water=()=>{g.fillStyle=lg(g,0,gy,0,h,[[0,'#4fa3e0'],[1,'#2a6db0']]);g.fillRect(0,gy,w,h-gy);for(let k=0;k<6;k++)R(g,'rgba(255,255,255,0.35)',10+k*24,gy+12+k%3*10,12,1);};
 const roofs=(y,n,cols)=>{for(let k=0;k<n;k++){const x=k*w/n,ww=w/n-2,hh=16+hsh(k*7+i)*14;R(g,cols[k%cols.length],x,y-hh,ww,hh);g.fillStyle='#a8432e';g.beginPath();g.moveTo(x-1,y-hh);g.lineTo(x+ww/2,y-hh-8);g.lineTo(x+ww+1,y-hh);g.fill();for(let r=0;r<2;r++)R(g,'#3a4a5a',x+3,y-hh+4+r*7,3,4);}};
 if(i===12){ground('#6aa35a');roofs(gy,6,['#f2e2b8','#e8d6c8','#f4efe2']);for(const tx of [62,86]){R(g,'#e9e1cf',tx,52,14,70);g.fillStyle='#8a8478';g.beginPath();g.moveTo(tx-1,52);g.lineTo(tx+7,14);g.lineTo(tx+15,52);g.fill();}R(g,'#e9e1cf',56,92,50,30);}
 else if(i===13){ground('#5f9a5a');g.fillStyle='#6aa35a';g.beginPath();g.moveTo(10,gy);g.quadraticCurveTo(80,40,150,gy);g.fill();R(g,'#e9e1cf',66,58,32,24);R(g,'#e9e1cf',86,44,10,16);for(let k=0;k<5;k++)R(g,'#e9e1cf',66+k*7,54,4,4);water();R(g,'#d8d2c4',20,gy+6,116,5);for(const dx of [24,128])disc(g,'#5a9a4a',dx,gy+2,5);}
 else if(i===14){ground('#c9a87a');roofs(gy,7,['#f0d6a8','#e3b98f','#f2e2b8']);g.fillStyle='#b5552f';g.beginPath();g.arc(78,86,28,Math.PI,TAU);g.fill();for(let k=-2;k<=2;k++)line(g,'#ffffff',78+k*9,86,78+k*5,58,0.8);R(g,'#ffffff',72,50,12,8);R(g,'#f4efe2',50,86,56,30);R(g,'#f4efe2',114,50,12,70);R(g,'#b5552f',112,46,16,6);}
 else if(i===15){ground('#d8c39a');g.fillStyle='#d9b88a';g.beginPath();g.ellipse(78,100,62,46,0,Math.PI,TAU);g.fill();R(g,'#d9b88a',16,100,124,40);for(let r=0;r<3;r++)for(let k=0;k<10;k++)frr(g,'#7a5a3a',22+k*11.5,72+r*20,7,13,3);g.fillStyle='#ffd9a0';g.beginPath();g.moveTo(110,56);g.lineTo(140,70);g.lineTo(140,100);g.lineTo(118,100);g.closePath();g.fill();}
 else if(i===16){ground('#d8c39a');R(g,'#f2e6c8',14,70,128,70);for(let k=0;k<9;k++)R(g,'#e3d3b0',20+k*14,80,6,60);R(g,'#c9b994',14,64,128,8);R(g,'#c62828',70,30,24,6);R(g,'#ffcc00',70,36,24,6);R(g,'#c62828',70,42,24,6);line(g,'#555',70,30,70,64,1);}
 else if(i===17){water();g.strokeStyle='#c62828';g.lineWidth=3;for(const tx of [40,116]){line(g,'#c62828',tx,40,tx,gy+10,4);}g.beginPath();g.moveTo(0,70);g.quadraticCurveTo(40,40,78,96);g.quadraticCurveTo(116,40,156,70);g.stroke();line(g,'#c62828',0,96,156,96,3);
  frr(g,'#ffcc00',24,118,46,18,3);for(let k=0;k<4;k++)R(g,'#3a4a5a',28+k*10,121,7,6);disc(g,'#333',32,137,3);disc(g,'#333',62,137,3);}
 else if(i===18){ground('#7aa35a');for(let k=0;k<8;k++){g.strokeStyle='#4f7a3a';g.lineWidth=2;g.beginPath();g.moveTo(0,gy+6+k*6);g.lineTo(156,gy+2+k*7);g.stroke();}R(g,'#f2e6c8',46,80,64,50);g.fillStyle='#5a6a7a';g.beginPath();g.moveTo(42,80);g.lineTo(78,58);g.lineTo(114,80);g.fill();for(const tx of [46,104]){R(g,'#f2e6c8',tx-4,64,12,66);g.fillStyle='#5a6a7a';g.beginPath();g.moveTo(tx-6,64);g.lineTo(tx+2,48);g.lineTo(tx+10,64);g.fill();}}
 else if(i===19){water();for(const [cx,cy] of [[30,60],[70,48],[120,66]]){line(g,'#e53935',cx,cy,cx,gy,3);line(g,'#e53935',cx-20,cy,cx+26,cy,3);line(g,'#555',cx+20,cy,cx+20,cy+30,0.8);}frr(g,'#1e4fb5',20,118,116,18,3);for(let k=0;k<7;k++)R(g,['#e53935','#ffcc00','#43a047','#ffffff'][k%4],26+k*15,104,13,14);}
 else if(i===20){water();const cols=['#e53935','#ffcc00','#1e88e5','#43a047','#fb8c00','#f2e2b8','#8e24aa'];for(let k=0;k<7;k++){const x=k*22,hh=50+hsh(k*3)*24;R(g,cols[k],x,gy-hh,21,hh);g.fillStyle='#5a3d2a';g.beginPath();g.moveTo(x,gy-hh);g.lineTo(x+10.5,gy-hh-10);g.lineTo(x+21,gy-hh);g.fill();for(let r=0;r<3;r++)R(g,'#fff',x+4,gy-hh+8+r*14,5,7);}frr(g,'#8a5a2b',50,gy+10,50,8,3);line(g,'#8a5a2b',75,gy+10,75,gy-24,1.2);}
 else if(i===21){ground('#6aa35a');roofs(gy,6,['#f2e2b8','#d7a3a0','#c9d8e8']);for(let k=0;k<5;k++)R(g,'#e9e1cf',58+k*4,40+k*14,40-k*8,100-k*14);g.fillStyle='#c9b994';g.beginPath();g.moveTo(74,40);g.lineTo(78,4);g.lineTo(82,40);g.fill();}
 else{ground('#5f9a5a');g.fillStyle='#6aa35a';g.beginPath();g.moveTo(0,gy);g.quadraticCurveTo(70,70,156,gy);g.fill();R(g,'#f2e6c8',40,70,80,40);g.fillStyle='#a8432e';g.beginPath();g.moveTo(36,70);g.lineTo(80,52);g.lineTo(124,70);g.fill();R(g,'#f2e6c8',96,46,16,30);g.fillStyle='#b5852f';g.beginPath();g.arc(104,46,8,Math.PI,TAU);g.fill();water();}}
function drawLandmark(g,i,x,y,w,h){if(i>=12){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);cityCard(g,i,w,h);g.restore();return;}
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);const night=i===5;
 g.fillStyle=lg(g,0,0,0,h,[[0,night?'#0e1440':'#6ab8ee'],[1,night?'#2a3a70':'#cdeeff']]);g.fillRect(0,0,w,h);if(night)for(let k=0;k<30;k++)R(g,'#fff',hsh(k)*w,hsh(k+5)*h*0.6,0.8,0.8);
 if(i===0||i===1){g.fillStyle='#6aa35a';g.beginPath();g.moveTo(0,110);g.quadraticCurveTo(60,80,156,96);g.lineTo(156,120);g.lineTo(0,120);g.fill();g.fillStyle=lg(g,0,115,0,h,[[0,'#4fa3e0'],[1,'#2a6db0']]);g.fillRect(0,115,w,h);
  poly(g,'#ffffff',[[70,142],[70,112],[90,142]]);frr(g,'#8a5a2b',62,142,34,4,2);glow(g,125,30,30,'rgba(255,240,180,0.7)');disc(g,'#fff3b0',125,30,10);if(i===1){frr(g,'#f2e6c8',8,72,50,30,1);g.fillStyle='#8a3a2a';g.beginPath();g.moveTo(4,72);g.lineTo(33,56);g.lineTo(62,72);g.fill();}}
 else if(i===2){g.fillStyle='#8fb07a';g.fillRect(0,150,w,h);g.strokeStyle='#c62a35';g.lineWidth=1.4;g.beginPath();g.arc(78,80,50,0,TAU);g.stroke();for(let k=0;k<16;k++){const a=k*Math.PI/8+G.t*0.01;line(g,'#c62a35',78,80,78+Math.cos(a)*50,80+Math.sin(a)*50,0.8);frr(g,'#c62a35',75+Math.cos(a)*50,78+Math.sin(a)*50,6,5,1.5);}
  line(g,'#5a5f69',78,80,50,150,2);line(g,'#5a5f69',78,80,106,150,2);disc(g,'#5a5f69',78,80,3);}
 else if(i===3){g.fillStyle=lg(g,0,30,0,160,[[0,'#8fa0c0'],[1,'#5f7092']]);g.beginPath();g.moveTo(-20,160);g.quadraticCurveTo(50,50,78,30);g.quadraticCurveTo(110,50,176,160);g.fill();g.fillStyle='#f4f8fb';g.beginPath();g.moveTo(78,30);g.quadraticCurveTo(92,44,100,60);g.lineTo(88,56);g.lineTo(78,64);g.lineTo(66,56);g.lineTo(56,60);g.quadraticCurveTo(64,44,78,30);g.fill();R(g,'#eef3f7',0,150,w,h);house(g,90,160,'#9a6a3e','#5a3d22',false,null,true);pine(g,20,160,40,true);}
 else if(i===4){frr(g,'#e7c9a0',0,40,40,120,1);frr(g,'#d7a3a0',116,30,40,130,1);for(let k=0;k<3;k++){frr(g,'#5f6f7f',8+k*10,60,6,14,3);frr(g,'#5f6f7f',122+k*10,52,6,14,3);}g.fillStyle=lg(g,0,140,0,h,[[0,'#3a8fb8'],[1,'#21607f']]);g.fillRect(0,140,w,h);
  g.fillStyle='#151515';g.beginPath();g.moveTo(30,140);g.quadraticCurveTo(75,152,124,140);g.lineTo(116,146);g.quadraticCurveTo(75,152,34,146);g.closePath();g.fill();line(g,'#151515',97,146,99,118,1.2);person(g,92,146,'apa',0,'work');}
 else if(i===5){g.fillStyle='#1d2a3f';g.fillRect(0,160,w,h);g.fillStyle='#7a6a48';g.beginPath();g.moveTo(50,160);g.quadraticCurveTo(70,120,74,60);g.lineTo(78,20);g.lineTo(82,60);g.quadraticCurveTo(86,120,106,160);g.lineTo(96,160);g.quadraticCurveTo(78,130,60,160);g.closePath();g.fill();
  R(g,'#ffd77a',64,100,28,1.5);R(g,'#ffd77a',71,60,14,1.5);glow(g,78,90,40,'rgba(255,215,120,0.25)');}
 else if(i===6){g.fillStyle='#9c6bff';g.fillRect(0,120,w,h);for(let k=0;k<10;k++)poly(g,k%2?'#7a4fd8':'#b38cff',[[78,116],[k*18-8,190],[k*18+8,190]]);glow(g,30,50,30,'rgba(255,220,140,0.7)');disc(g,'#ffcf6b',30,50,12);house(g,90,120,'#f2e2b8','#c2552f',false,null,false);}
 else if(i===8){g.fillStyle='#5a7a9a';g.fillRect(0,150,w,h);for(let k=0;k<6;k++){frr(g,'#d8c8a8',8+k*24,96-((k%2)*14),18,60,1);g.fillStyle='#3f5f4a';g.beginPath();g.moveTo(8+k*24,96-((k%2)*14));g.lineTo(17+k*24,70-((k%2)*14));g.lineTo(26+k*24,96-((k%2)*14));g.fill();}
  g.strokeStyle='#c9b48a';g.lineWidth=3;for(let k=0;k<5;k++){g.beginPath();g.arc(16+k*32,156,14,Math.PI,TAU);g.stroke();}R(g,'#c9b48a',0,142,w,4);}
 else if(i===9){g.fillStyle='#8fb07a';g.fillRect(0,150,w,h);frr(g,'#e8dcc0',28,70,100,14,1);for(let k=0;k<6;k++)frr(g,'#e8dcc0',30+k*18,84,8,66,1);frr(g,'#7a8a6a',62,52,32,18,2);}
 else if(i===10){g.fillStyle='#3a7fb8';g.fillRect(0,140,w,h);for(let k=0;k<6;k++){const c=['#8a3a2a','#d8c8a8','#3a4a6a','#a85a2a','#5a6a3a','#e0d0b0'][k];frr(g,c,4+k*25,70+(k%3)*6,22,72,1);g.fillStyle=c;g.beginPath();g.moveTo(4+k*25,70+(k%3)*6);g.lineTo(15+k*25,58+(k%3)*6);g.lineTo(26+k*25,70+(k%3)*6);g.fill();for(let j=0;j<3;j++)frr(g,'#cfe6f3',8+k*25,80+j*16+(k%3)*6,6,8,1);}}
 else if(i===11){g.fillStyle=lg(g,0,110,0,h,[[0,'#3fa0d8'],[1,'#21608f']]);g.fillRect(0,110,w,h);R(g,'#e8d3a2',0,150,w,h);palm(g,20,160);palm(g,110,158);umbrellaPC(g,70,160);}
 else{g.fillStyle='#7cbf66';g.fillRect(0,150,w,h);house(g,50,160,'#f2e2b8','#b5452b',false,null,false,'12');roadSign(g,10,170,HOME,'town');}
 g.restore();}
function umbrellaPC(g,x,b){line(g,'#eee',x+12,b,x+12,b-26,1.4);for(let k=0;k<5;k++)poly(g,k%2?'#ffffff':'#e53935',[[k*6,0],[k*6+6,0],[13,-8]],x,b-26);}
function drawPostcard(g){const L=LEGS[G.leg],T=G.trip;g.fillStyle=lg(g,0,0,0,H,[[0,'#24314d'],[1,'#141b2c']]);g.fillRect(0,0,W,H);
 for(let k=0;k<40;k++)frr(g,['#ff5a7a','#ffd54f','#4fc3f7','#81c784'][k%4],(hsh(k)*W+G.t*0.3*(k%3+1))%W,(hsh(k+40)*H+G.t*(0.4+hsh(k)*0.6))%H,3,3,1);
 frr(g,'#1b1f2a',58,26,366,220,4);frr(g,'#f5ecd7',60,28,362,216,4);frr(g,'#e8dcc0',64,32,354,208,3);frr(g,'#f5ecd7',66,34,350,204,3);
 drawLandmark(g,lmkOf(L.to),74,42,156,188);R(g,'#c9b994',238,44,1,186);
 frr(g,'#c62a35',384,40,30,36,2);frr(g,'#f5ecd7',386,42,26,32,1);text(g,'2026',399,60,'#c62a35',1,'center',null);disc(g,'#c62a35',399,51,4);
 text(g,'Üdvözlet',246,46,'#c62a35',2);text(g,L.to,246,70,'#1b1f2a',L.to.length<=10?2:1,'left',null);
 const rows=['Megtett út: '+fmt(L.km)+' km','Összesen: '+fmt(T.km,0)+' km','Benzin: '+fmt(T.fuelUsed,1)+' l ('+(T.km>1?fmt(T.fuelUsed/T.km*100,1):'-')+' l/100)','Pénz: '+fmt(T.money)+' Ft','Szállás és bevásárlás: 18 000 Ft','Kaja és bébicsomag feltöltve!','Puszi: Apa, Anya, Anna,','Petra és kis Atti'];
 rows.forEach((r,k)=>{R(g,'#d9cba8',246,100+k*15,166,0.6);text(g,r,248,92+k*15,'#3a4a6a',1,'left',null);});
 if(G.st>40&&((G.t>>4)&1))text(g,isTouch?'Érintsd meg: tovább':'Enter: tovább',W/2,252,'#ffffff',1,'center');}
function drawOver(g){drawPlay(g);R(g,'rgba(10,13,22,0.78)',0,0,W,H);text(g,'Elfogyott a jókedv...',W/2,96,'#ff8a8a',2,'center');text(g,'A család pihen egyet a szálláson, aztán újra nekivág.',W/2,128,'#ffffff',1,'center');
 if(G.st>50&&((G.t>>4)&1))text(g,isTouch?'Érintsd meg: újra':'Enter: újrakezdés',W/2,156,'#ffd84a',1,'center');}
function drawWin(g){const t=G.t,T=G.trip;drawSky(g,LEGS[LEGS.length-1],t);drawClouds(g,LEGS[LEGS.length-1],t*0.4,t);drawFar(g,LEGS[LEGS.length-1],TITLE_LEG.segs[0],t*0.4,null);drawRoad(g,LEGS[LEGS.length-1],TITLE_LEG,0,t);
 house(g,150,ROADT-8,'#f2e2b8','#b5452b',false,null,false,'12');drawCarSide(g,W/2-30,232-55.5,232-55.5,{t:t,ang:0,door:1,hide:{apa:1,anya:1,anna:1,petra:1,atti:1}},null);
 ['apa','anya','anna','petra'].forEach((w,k)=>person(g,100+k*22,240,w,t,'wave'));
 for(let k=0;k<50;k++)frr(g,['#ff5a7a','#ffd54f','#4fc3f7','#81c784','#ba68c8'][k%5],hsh(k)*W+Math.sin(t*0.02+k)*20,(hsh(k+50)*H+t*(0.5+hsh(k)))%H,3,3,1);
 frr(g,'rgba(10,13,22,0.65)',40,20,400,130,6);text(g,HOME==='Komárom'?'Hazaértünk Komáromba!':'Itthon vagyunk: '+HOME+'!',W/2,30,'#ffd84a',2,'center','#7a3b12');
 const r=['Megtett út: '+fmt(T.km,0)+' km','Elfogyott benzin: '+fmt(T.fuelUsed,1)+' l  (átlag '+(T.km>1?fmt(T.fuelUsed/T.km*100,1):'-')+' l/100 km)','Benzinre költve: '+fmt(T.spentFuel)+' Ft','Boltban, szálláson: '+fmt(T.spentShop)+' Ft','Bírságok: '+fmt(T.fines)+' Ft','Mellékesen keresett: '+fmt(T.earned||0)+' Ft','Maradt: '+fmt(T.money)+' Ft'];
 r.forEach((s,k)=>text(g,s,W/2,56+k*12,'#ffffff',1,'center'));if(G.st>60&&((t>>4)&1))text(g,isTouch?'Érintsd meg: főmenü':'Enter: főmenü',W/2,134,'#cfd6df',1,'center');}

/* ---------- fő frissítés ---------- */
/* a szünet (és a háttérben töltött) valós ideje pihenésnek számít; közben semmi nem számol tovább */
function restBreak(sec){const T=G.trip;if(!T||!(sec>=60))return;const before=T.driveS||0;T.driveS=Math.max(0,before-sec);
 if(sec>=600){T.driveS=0;if(P)P.cranky=false;T.mood=Math.min(5,Math.max(T.mood,3));if(typeof toast==='function')toast('Hosszú szünet ('+Math.round(sec/60)+' perc): a család kipihente magát.',3200);}
 else if(before>0&&typeof toast==='function')toast('Szünet: '+Math.round(sec/60)+' perc, Apa kicsit kipihente magát.',2600);}
function pauseWatch(){const on=G.state==='play'&&((G.paused&&!G.gps)||document.hidden);if(on&&!G.pauseAt)G.pauseAt=Date.now();else if(!on&&G.pauseAt){const el=(Date.now()-G.pauseAt)/1000;G.pauseAt=0;restBreak(el);}}
function update(){pauseWatch();if(!window.LAZY_DONE&&G.state!=='title'&&G.state!=='specs'){G.t++;return;}if(G.ledger&&G.state!=='play'){G.t++;K.upP=K.dnP=K.enterP=K.enterKey=K.pauseP=false;K.num=0;TAP=TAPD=null;return;}G.t++;G.st++;{const play=G.state==='play'&&!G.paused&&!MG;if(K.horn&&!G.hornPrev&&play)K.honkP=true;G.hornPrev=K.horn;hornSet(K.horn&&play);}updateMusic(G.paused||G.state==='play'||radio.on||G.state!=='title'&&G.state!=='map');if(G.state==='play'&&!G.paused)updRadio();if(radio.show>0)radio.show--;if((G.state!=='play'&&G.state!=='crash')||G.paused)engine(0,0);
 if(G.state==='title'&&introT()<150&&(K.enterP||TAPD||TAP||K.upP||K.dnP)){G.st=150;G.introSeen=true;K.enterP=K.upP=K.dnP=false;TAPD=TAP=null;}
 if(G.state==='title'){const opts=titleOpts(),n=opts.length;if(G.menu>=n)G.menu=0;if(K.upP)G.menu=(G.menu+n-1)%n,SFX.click();if(K.dnP)G.menu=(G.menu+1)%n,SFX.click();
  if(TAP){const i=Math.floor((TAP.y-221)/9);if(i>=0&&i<n)G.menu=i;}
  if(K.enterP&&!G.confirm){SFX.click();const a=opts[G.menu].a;if(a==='color'){const ns=Object.keys(PALETTES);setColor(ns[(ns.indexOf(carColor)+1)%ns.length]);}
   else if(a==='ts'){const k=TS_OPTS.findIndex(q=>q[0]===G.ts);G.ts=TS_OPTS[(k+1)%TS_OPTS.length][0];try{localStorage.setItem('csaladi-vakacio-ts',G.ts);}catch(e){}}
   else if(a==='specs'){G.state='specs';G.st=0;}
   else{if(a==='cont'){G.leg=G.save.leg;G.trip=fixLog(G.save.trip);if(G.trip.savedAt)restBreak((Date.now()-G.trip.savedAt)/1000);/* a megtett út kilométerben jön vissza: a gyorsítás állításától függetlenül pontosan ugyanott folytatódik */G.resume=G.save.km!=null?G.save.km:(G.save.dist||0)*(G.save.ts||1)/PXKM;}else{G.leg=0;setHome(G.homePick||PROF.home);G.trip=newTrip();G.trip.crew=Object.assign({},G.crewPick||PROF.crew||{anya:1,anna:1,petra:1,atti:1});G.resume=0;}G.state='map';G.st=0;}}}
 else if(G.state==='specs'){if(K.enterP&&G.st>10){G.state='title';SFX.click();}}
 else if(G.state==='map'){if(G.st===1)fetchWeather(G.leg);if(K.gpsP){K.gpsP=false;if(typeof openGPS==='function')openGPS();}if(G.gps){K.enterP=false;}if(K.enterP&&G.st>25){SFX.click();startLeg(G.leg,G.resume);G.resume=0;}}
 else if(G.state==='play')updPlay();
 else if(G.state==='crash'){if(typeof updCrash==='function')updCrash();}
 else if(G.state==='postcard'){for(const p of parts){p.x+=p.vx;p.y+=p.vy;p.life--;}parts=parts.filter(p=>p.life>0);
  if(K.enterP&&G.st>40){SFX.click();G.leg++;if(G.leg>=LEGS.length){G.state='win';G.st=0;stat('wins');saveProf();checkAwards();SFX.win();try{localStorage.removeItem(saveKey());}catch(e){}G.save=null;}else{save(0);G.state='map';G.st=0;}}}
 else if(G.state==='over'){if(K.enterP&&G.st>50){SFX.click();G.trip.mood=3;startLeg(G.leg);}}
 else if(G.state==='win'){if(K.enterP&&G.st>60){SFX.click();G.state='title';G.menu=0;}}
 K.upP=K.dnP=K.honkP=K.enterP=K.pauseP=K.lightP=K.fogP=K.hazP=K.doorP=K.revP=K.radioP=K.hbP=false;K.enterKey=false;K.helpTap=false;K.cruiseP=false;K.stopP=false;K.logP=false;K.sosP=false;K.kronoP=false;TAPD=null;K.num=0;TAP=null;}
let TITLE_DRAWN=null;
function render(){if(G.state==='title'&&!G.ledger){const k=SC+'|'+Math.round(G.menuR||0)+'|'+cv.width+'|'+(typeof crewCount==='function'?crewCount():5);if(TITLE_DRAWN===k)return;TITLE_DRAWN=k;}else TITLE_DRAWN=null;
 ctx.setTransform(SC,0,0,SC,0,0);ctx.imageSmoothingEnabled=true;
 if(!window.LAZY_DONE&&G.state!=='title'&&G.state!=='specs'){R(ctx,'#0b0f17',0,0,W,H);text(ctx,'Betöltés...',W/2,H/2-4,'#ffd84a',1.4,'center');return;}
 if(G.state==='title')drawTitle(ctx);else if(G.state==='specs')drawSpecs(ctx);else if(G.state==='map')drawMap(ctx);else if(G.state==='play'){drawPlay(ctx);if(PERF.on)drawPerf(ctx);}
 else if(G.state==='crash'&&typeof drawCrash==='function')drawCrash(ctx);else if(G.state==='postcard')drawPostcard(ctx);else if(G.state==='over')drawOver(ctx);else if(G.state==='win')drawWin(ctx);
}
let last=performance.now(),acc=0,perfT=0,perfN=0;const STEP=1000/60;
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(G.state==='play'&&P){G.paused=true;if(!G.pauseAt)G.pauseAt=Date.now();save(P.dist);}if(AC&&AC.state==='running')AC.suspend();}else{last=performance.now();if(AC)AC.resume();}});
// minőségi fokozatok: renderfelbontás (SC) és effektek; a kijelző tényleges felbontásánál nem rajzol többet
// minőségi fokozatok: maximális renderfelbontás (a kijelző valódi pixelszámánál soha nem több) és effektek
const QTIERS=[3.5,3,2.5,2,1.6,1.35];let QT=null,QUP=0,RT=0,HALF=false,FRM=0,QCOOL=0,QCAP=0;
function wantSC(){const c=document.getElementById('c'),dpr=Math.min(window.devicePixelRatio||1,3);return Math.max(1,(c.clientWidth||W)*dpr/W);}
function applyQ(force){const sc=Math.max(1.25,Math.min(QTIERS[QT],BATT?2:9,Math.round(wantSC()*4)/4));LOWQ=QT>=4;HALF=false;
 if(Math.abs(sc-SC)>(force?0.01:0.3)){if(typeof elog==='function'&&SC)elog('info','Felbontás: '+SC.toFixed(2)+' -> '+sc.toFixed(2)+(LOWQ?' (takarékos)':''));setSC(sc);TFX=null;HUDC=null;TITLE_DRAWN=null;try{render();}catch(e){}if(typeof warmGlyphs==='function')warmGlyphs();}}
let QBAD=0,LONGF=0;
/* Minőség: csak a valóban késő képkockák számítanak (két kép között >26 ms, azaz 40 kép/mp alatti pillanat).
   A kijelző saját 60/90/120/144 Hz-es váltogatása nem számít akadásnak. Lassan és ritkán vált, mert minden váltás
   újraépíti a gyorsítótárakat; ha egy emelés után vissza kellett venni, azt a szintet többé nem próbálja. */
function qualityStep(slowFrac,ra){if(document.hidden)return;
 if(QT===null){const touch=isTouch,cores=navigator.hardwareConcurrency||4,mem=navigator.deviceMemory||8;QT=touch?(cores>=8?2:3):(cores>=6?1:2);
  if(mem<=2)QT=Math.max(QT,4);else if(mem<=4||cores<=4)QT=Math.max(QT,3);applyQ(true);warmGlyphs();return;}
 const now=performance.now();
 if(slowFrac>0.2&&QT<QTIERS.length-1&&now>QCOOL){QT++;QUP=0;QCAP=Math.max(QCAP,QT);QCOOL=now+8000;applyQ(true);}
 else if(slowFrac<0.02&&!QCAP&&QT>0&&(navigator.deviceMemory||8)>4&&now>QCOOL+30000&&wantSC()>QTIERS[QT]+0.2){if(++QUP>=5){QT--;QUP=0;QCOOL=now;applyQ(true);}}else if(slowFrac>=0.02)QUP=0;}
let RSZ=0;window.addEventListener('resize',()=>{clearTimeout(RSZ);RSZ=setTimeout(()=>{if(QT!==null)applyQ(false);},500);});
/* Sima mozgás minden kijelzőn: a játék 60 lépést tesz másodpercenként; a kép kb. 60-100 kép/mp-vel rajzolódik
   (nagy frissítésű kijelzőn minden második frissítésre), és a két lépés közötti helyzetet arányosan kiszámolja. */
let HZ=60,LASTR=0,DTS=[];
/* teljesítménymérő (Szünet menüből kapcsolható): kijelző Hz, kép/mp, felbontás, rajzolási idő, akadások */
const PERF={on:false,t0:0,n:0,rt:0,max:0,jank:0,fps:0,ms:0,mx:0,jk:0};try{PERF.on=localStorage.getItem('cv-perf')==='1';}catch(e){}
function perfTick(now,ri,rt){if(!PERF.on)return;PERF.n++;PERF.rt+=rt;if(ri>PERF.max)PERF.max=ri;if(ri>26)PERF.jank++;
 if(now-PERF.t0>=1000){PERF.fps=PERF.n*1000/(now-PERF.t0);PERF.ms=PERF.rt/Math.max(1,PERF.n);PERF.mx=PERF.max;PERF.jk=PERF.jank;PERF.t0=now;PERF.n=0;PERF.rt=0;PERF.max=0;PERF.jank=0;}}
function drawPerf(g){const s=Math.round(HZ)+' Hz  '+Math.round(PERF.fps)+' kép/mp  '+SC.toFixed(2)+'x  rajz '+PERF.ms.toFixed(1)+' ms  max '+Math.round(PERF.mx)+' ms  akad '+PERF.jk+(LOWQ?'  takarékos':'');
 frr(g,'rgba(0,0,0,0.65)',4,79,textW(s.toUpperCase())+8,11,4);text(g,s,8,82,PERF.jk>2?'#ff8a8a':'#9cff9c',1,'left',null);}
function snapPrev(){if(G.state==='play'&&P){P._pd=P.dist;P._py=P.y;P._pa=P.ang;for(const e of ents)e._px=e.x;}}
function renderI(a){if(G.state!=='play'||!P||G.paused||P._pd===undefined||MG){render();return;}
 const d=P.dist,pd=P._pd,y=P.y;if(Math.abs(d-pd)>40){render();return;}const sv=[];
 P.dist=pd+(d-pd)*a;if(P._py!==undefined&&Math.abs(y-P._py)<6)P.y=P._py+(y-P._py)*a;const pa=P.ang;if(P._pa!==undefined&&Math.abs(pa-P._pa)<3)P.ang=P._pa+(pa-P._pa)*a;
 for(const e of ents){const px=e._px;if(px!==undefined&&Math.abs(e.x-px)<40){sv.push(e,e.x);e.x=px+(e.x-px)*a;}}
 try{render();}finally{P.dist=d;P.y=y;P.ang=pa;for(let i=0;i<sv.length;i+=2)sv[i].x=sv[i+1];}}
let SLOWN=0,RENN=0;
function frame(now){cvCheck(FRM);if(TTS.on&&TTS.game&&(G.paused||G.state!=='play'))ttsStop();const dt=Math.min(200,now-last);if(dt>48&&dt<200&&G.state==='play'&&!G.paused)LONGF++;acc+=dt;last=now;if(dt>2&&dt<60)DTS.push(dt);
 if(G.state==='play'&&!G.paused&&P&&!document.hidden){PROF.stats.playS=(PROF.stats.playS||0)+dt/1000;if(P.kmh>(PROF.stats.vmax||0)+0.5&&P.sub==='drive')PROF.stats.vmax=Math.round(P.kmh);if((FRM&1023)===0)checkAwards();}
 let n=0;if(document.hidden)LASTR=0;try{while(acc>=STEP&&n<3){snapPrev();update();acc-=STEP;n++;}}catch(e){acc=0;elog('hiba','Játéklogika: '+(e&&e.message)+' | '+String(e&&e.stack||'').split('\n').slice(1,3).join(' ').trim());}if(n>=3)acc=0;FRM++;
 // legfeljebb kb. 100 kép/mp: 60/90 Hz-en minden frissítésre, 120/144 Hz-en minden másodikra rajzol
 if(!LASTR||now-LASTR>=(BATT?30:10.2)){const r0=performance.now();try{renderI(clamp(acc/STEP,0,1));}catch(e){elog('hiba','Rajzolás: '+(e&&e.message)+' | '+String(e&&e.stack||'').split('\n').slice(1,3).join(' ').trim());}const rt=performance.now()-r0;RT+=rt;
  if(LASTR&&!document.hidden){const ri=now-LASTR;RENN++;if(ri>26&&ri<200)SLOWN++;perfTick(now,ri,rt);}LASTR=now;}
 perfT+=dt;perfN++;if(perfN>=(QT===null?15:120)){
  if(DTS.length){DTS.sort((x,y)=>x-y);HZ=1000/DTS[DTS.length>>1];}DTS=[];
  const slow=RENN?SLOWN/RENN:0,ra=RT/perfN;perfT=0;perfN=0;RT=0;SLOWN=0;RENN=0;
  if(G.state==='play'&&!G.paused||QT===null)qualityStep(slow,ra);}
 /* a menük és gombok frissítése minden képkockán fut, akkor is, ha a főmenü képét épp nem kell újrarajzolni */
 if(typeof appTick==='function'){try{appTick();}catch(e){}}requestAnimationFrame(frame);}
requestAnimationFrame(frame);
