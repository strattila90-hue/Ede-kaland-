'use strict';
/* =========================================================
   IDŐGÉP – 88 km/h-n 5 másodpercig tartva az autó időutazásra indul:
   2026 -> krétakor (66 millió éve, 2 km) -> 2126, a jövő (2 km) -> vissza 2026-ba.
   Autó dizájnok: Családi, Kronosz időgép, Kréta-szafari (a múlt után), Lebegő 2126 (a jövő után).
   A game.js horgai: tmPre (updPlay), tmDraw/tmTop (drawPlay), tmUnder/tmCarO/tmCarFX (drawPlayer), tmReset (startLeg)
   ========================================================= */
const TM={era:'now',view:'now',armed:true,hold:0,fx:null,legDist:null,hide:false,trails:[],ents:[],rex:null,ban:0,flags:{},arc:null,hc:null,sky:null,panelR:null,svc:false};
const TM_PXK=PXKM/DIST_X,ERA_KM=4,ERA_PX=ERA_KM*TM_PXK,REX_AT=1.6*TM_PXK,TM_V=88,TM_HOLD=300;/* 4 km-es idősíkok; 88 km/h; 5 mp (60 kép/mp) */
/* idősíkok sorrendben; mindegyikben 3 "időüzemanyagot" kell gyűjteni a továbbutazáshoz (a rajzok és feladatok: eras.js) */
const ERA={
 past:{y:-66e6,nm:'Krétakor',tgt:'KRÉTAKOR',sub:'66 MILLIÓ ÉVVEL EZELŐTT',hud:'KRÉTAKOR, I. E. 66 MILLIÓ',col:'#ffb35a',it:'borostyán',amp:0.95,task:'Gyűjts 3 borostyánt, és vigyázz a T-rexre!',say:[['Apa! Dínók!!!','anna'],['Nagyon hosszú a nyakuk!','petra']]},
 stone:{y:-10000,nm:'Kőkorszak',tgt:'KŐKORSZAK',sub:'AZ ŐSEMBEREK KORA, 12 000 ÉVE',hud:'KŐKORSZAK, I. E. 10 000',col:'#bfe0ff',it:'tűzkő',amp:0.8,task:'Gyűjts 3 tűzkövet, és várd meg a mamutokat!',say:[['Ott egy mamut!','petra'],['Az ősemberek tüzet raknak!','anna']]},
 west:{y:1888,nm:'Vadnyugat, 1888',tgt:'1888',sub:'KAKTUSZOK, SZALON, GŐZMOZDONY',hud:'VADNYUGAT, 1888',col:'#ffc46a',it:'aranyrög',amp:0.6,task:'Gyűjts 3 aranyrögöt, kerüld az ördögszekeret!',say:[['Mint egy westernfilmben!','anya'],['Nézd, gőzmozdony!','anna']]},
 ww2:{y:1944,nm:'1944',tgt:'1944',sub:'HÁBORÚS IDŐK, ELSÖTÉTÍTÉS',hud:'1944, ELSÖTÉTÍTÉS',col:'#a9b8e0',it:'benzinkanna',amp:0.45,task:'Gyűjts 3 kannát! Fénycsóvánál lámpát le (L)!',say:[['Miért van ilyen sötét?','petra'],['Kapcsold le a lámpát, elsötétítés van!','anya']]},
 s70:{y:1975,nm:'A 70-es évek',tgt:'1975',sub:'DISZKÓ ÉS OLAJVÁLSÁG',hud:'1975, OLAJVÁLSÁG',col:'#ffb070',it:'benzinjegy',amp:0.15,task:'Gyűjts 3 benzinjegyet, előzd a lassú autókat!',say:[['Milyen fura régi autók!','anna'],['Ez a nagymama fiatalkora!','anya']]},
 s90:{y:1995,nm:'Filmváros, 1995',tgt:'1995',sub:'A 90-ES ÉVEK FILMSZTÁRJAI',hud:'FILMVÁROS, 1995',col:'#ffe066',it:'filmtekercs',amp:0.1,task:'Gyűjts 3 tekercset! Forgatás: 60-80 km/h-val át!',say:[['Filmforgatás! Szerepelhetünk?','anna'],['Ott a vörös szőnyeg!','petra']]},
 future:{y:2126,nm:'2126, a jövő',tgt:'2126',sub:'100 ÉVVEL KÉSŐBB',hud:'2126, A JÖVŐ',col:'#c9a2ff',it:'energiacella',amp:0,task:'Gyűjts 3 energiacellát! A nano-szerviz kapuja ingyen javít.',say:[['Repülnek az autók!','petra'],['Ez 2126? Itt mindenki lebeg!','anya']]},
 nano:{y:2500,nm:'Nanokor, 2500',tgt:'2500',sub:'MINDENT NANOROBOTOK ÉPÍTENEK',hud:'NANOKOR, 2500',col:'#7ff0e0',it:'nanomag',amp:0,task:'Gyűjts 3 nanomagot, kerüld a nanofelhőket!',say:[['Minden csillog!','petra'],['Ez a felhő robotokból van!','anna']]}};
const CHAIN=['past','stone','west','ww2','s70','s90','future','nano'],TM_NEED=3,HOVV={future:1,nano:1};
const TM_YR={now:2026},TM_TGT={now:'2026'},TM_NAME={now:'2026, a jelen'};for(const k in ERA){TM_YR[k]=ERA[k].y;TM_TGT[k]=ERA[k].tgt;TM_NAME[k]=ERA[k].nm;}
function tmAt(){return clamp(tmProf().at|0,0,CHAIN.length-1);}
function nextOf(e){if(e==='now')return CHAIN[tmAt()];const i=CHAIN.indexOf(e);return i>=0&&i+1<CHAIN.length?CHAIN[i+1]:'now';}
const DESIGNS=[
 {k:'family',nm:'Családi egyterű',d:'az eredeti, a választott színnel'},
 {k:'kronos',nm:'Kronosz időgép',d:'88 km/h-n 5 mp: időutazás',tm:true,pal:['#f3f5f6','#cfd5d9','#acb3b8','#878e94','#5b6167']},
 {k:'safari',nm:'Kréta-szafari',d:'a krétakorban nyílik',need:'past',pal:['#f1e4ba','#d8c58c','#baa669','#90804a','#5f5331']},
 {k:'hover',nm:'Lebegő 2126',d:'2126-ban nyílik, lebeg és időutazik',need:'future',tm:true,pal:['#ffffff','#eef2f7','#d4dce6','#aab6c5','#76839a']}];
try{TM.armed=localStorage.getItem('cv-krono')!=='0';}catch(e){}
let DSG='family';try{DSG=localStorage.getItem('cv-design')||'family';}catch(e){}
function tmProf(){return (typeof PROF!=='undefined'&&PROF)?(PROF.tm=PROF.tm||{}):{};}
function dsgOK(k){const d=DESIGNS.find(x=>x.k===k);return !!d&&(!d.need||!!tmProf()[d.need]);}
function curDsg(){return DESIGNS.find(x=>x.k===DSG&&dsgOK(x.k))||DESIGNS[0];}
function tmCan(){return !!curDsg().tm;}
function tmSay(msg,col,dur){if(G.state==='play'&&P)flash(msg,col||'#9fe8ff',dur||220);else if(typeof toast==='function')toast(msg,3000);}
function tmNextDesign(){if(TM.era!=='now'||TM.fx){tmSay('Dizájnt csak 2026-ban lehet váltani!','#ffb347');return;}
 const list=DESIGNS.filter(d=>dsgOK(d.k)),i=list.indexOf(curDsg()),d=list[(i+1)%list.length];DSG=d.k;try{localStorage.setItem('cv-design',DSG);}catch(e){}
 TM.armed=true;TM.hold=0;const lock=DESIGNS.length-list.length;
 tmSay('Autó dizájn: '+d.nm+(d.tm?' - 88 km/h, 5 mp!':'')+(lock?' ('+lock+' zárva)':''),'#9fe8ff',300);}
function tmToggle(){if(!tmCan()&&TM.era==='now'){tmSay('Időutazás: válts Kronosz dizájnra (Szünet menü)!','#ffb347');return;}
 TM.armed=!TM.armed;TM.hold=0;try{localStorage.setItem('cv-krono',TM.armed?'1':'0');}catch(e){}SFX.click();tmSay(TM.armed?'Időgép élesítve: 88 km/h, 5 másodperc!':'Időgép kikapcsolva','#9fe8ff',160);}
function tmReset(){TM.fuel=0;TM.cool=false;TM.era='now';TM.view='now';TM.fx=null;TM.legDist=null;TM.hide=false;TM.hold=0;TM.trails=[];TM.ents=[];TM.rex=null;TM.flags={};TM.chase=null;}
function tmFlush(){TM.hc=null;TM.sky=null;}
function yearStr(v){v=Math.round(v);if(v<0)return 'I. E. '+(v<=-1e6?fmt(-v/1e6,0)+' MILLIÓ':fmt(-v));return String(v);}

/* ---------------- vezérlés: töltés, indulás, átmenet ---------------- */
function tmReady(){return TM.era==='now'||(TM.fuel|0)>=TM_NEED;}/* korszakban 3 időüzemanyag kell */
function tmOkNow(){const T=G.trip;return P.sub==='drive'&&P.boarding<0&&!P.arriving&&!P.rev&&!P.flat&&!T.lostW&&!P.engineOff&&!P.chase&&!(P.ev&&P.ev.type==='help'&&P.ev.hs);}
function tmCharge(){if(K.kronoP){K.kronoP=false;tmToggle();}
 if(TAPD&&TM.panelR&&inRect(TAPD,TM.panelR)){TAPD=null;tmToggle();}
 if(TM.era!=='now'&&!tmReady()){TM.hold=0;return;}
 if(TM.cool&&P.kmh<80)TM.cool=false;
 const can=TM.era!=='now'||(tmCan()&&TM.armed&&!TM.cool);
 if(!can||!(TM.era!=='now'||tmOkNow())){TM.hold=0;return;}
 if(P.kmh>=TM_V-0.3){TM.hold++;const k=TM.hold/TM_HOLD;
  if(TM.hold===1){SFX.click();if(!TM.flags.h1){TM.flags.h1=1;say(TM.era==='now'?'Apa, mit csinál az autó?!':'Gyerünk, gyerünk!','anna');}}
  if(TM.hold%15===0)tone(260+k*900,0.14,'sawtooth',0.022+k*0.02);
  if(k>0.45&&G.t%3===0)for(const wx of WHEELS)parts.push({type:'dot',x:P.dist+wx-8,y:P.y-1,vx:rnd(-3,-1),vy:rnd(-2,-0.4),life:16,max:16,col:pick(['#bff4ff','#7fd8ff','#ffffff']),world:true});
  if(TM.hold>=TM_HOLD)tmStart(nextOf(TM.era));}
 else if(TM.hold>0){TM.hold=Math.max(0,TM.hold-4);}}
function tmStart(to){TM.hold=0;TM.fx={t:0,to:to,from:TM.era,white:0,tun:false};P.cruise=P.cruise||0;P.auto=null;
 TM.trails=[{x0:P.dist+WHEELS[0]-4,x1:P.dist+WHEELS[0]-4,dy:0,live:true},{x0:P.dist+WHEELS[0]-1,x1:P.dist+WHEELS[0]-1,dy:-6,live:true}];
 tone(180,1.1,'sawtooth',0.07,0,1500);tone(90,1.0,'square',0.03,0,600);vib([40,30,40]);stat('tmJumps');
 if(TM.era==='now')elog('info','Időutazás: '+yearStr(TM_YR[TM.era])+' -> '+yearStr(TM_YR[to]));}
/* az autó halad (átmenet és korszak közben is) */
function tmMove(){const pxf=P.kmh*KPX;P.dist+=pxf;P.ang+=pxf/WR;return pxf;}
function tmFxUpd(){const f=TM.fx;f.t++;
 for(const p of parts){p.x+=p.vx;p.y+=p.vy;if(p.type!=='puff'&&p.type!=='text')p.vy+=0.15;p.life--;}parts=parts.filter(p=>p.life>0);
 if(f.white>0)f.white=Math.max(0,f.white-0.025);
 if(f.t<45){tmMove();for(const tr of TM.trails)if(tr.live)tr.x1=P.dist+WHEELS[0]-4;tmSusp(0,0);engine(6200,1);
  if(f.t%2===0)for(const wx of WHEELS)parts.push({type:'dot',x:P.dist+wx-6,y:P.y-2,vx:rnd(-4,-1),vy:rnd(-2.6,-0.5),life:14,max:14,col:pick(['#ffffff','#9fe8ff','#ffd84a']),world:true});
  if(f.t%9===0){noise(0.12,0.12,0,5000);G.shake=Math.max(G.shake,2);}}
 else if(f.t===45){TM.hide=true;for(const tr of TM.trails)tr.live=false;f.white=1;G.shake=12;vib([90,40,160]);engine(0,0);
  noise(0.9,0.55,0,900);tone(70,0.9,'sine',0.35,0,-40);tone(1800,0.25,'square',0.05,0,-1500);
  const cx=P.dist+56,cy=P.y-26;for(let k=0;k<34;k++){const a=k/34*TAU;parts.push({type:'dot',x:cx,y:cy,vx:Math.cos(a)*rnd(1.5,4.5),vy:Math.sin(a)*rnd(1,3.2)-1,life:30,max:30,col:pick(['#ffffff','#bff4ff','#7fd8ff']),world:true});}}
 else if(f.t<120){engine(0,0);if(f.t===80)say(f.to==='now'?'Hazafelé!':f.from==='now'?'Hova tűnt az autó?!':'Megint eltűntünk!','anya');}
 else if(f.t===120){f.tun=true;noise(1.6,0.25,0,700);tone(120,1.4,'sawtooth',0.05,0,900);}
 else if(f.t<205){engine(0,0);}
 else if(f.t===205){tmEnter(f.to);f.tun=false;TM.hide=false;f.white=1;G.shake=9;vib([60,30,60]);noise(0.5,0.45,0,2600);tone(1200,0.3,'square',0.04,0,-900);
  for(let k=0;k<14;k++)parts.push({type:'puff',x:P.dist+rnd(4,108),y:P.y-rnd(6,44),vx:rnd(-0.6,0.2),vy:rnd(-0.5,-0.1),life:70,max:70,col:'rgba(235,248,255,0.7)',world:true});}
 else{tmMove();tmSusp(0,0);const ra=Math.abs(P.kmh);engine(850+Math.min(1,ra/186)*4600,0.3);
  if(f.t%5===0&&f.t<250)parts.push({type:'puff',x:P.dist+rnd(10,100),y:P.y-rnd(10,40),vx:-0.4,vy:-0.3,life:50,max:50,col:'rgba(230,245,255,0.55)',world:true});
  if(f.t>=270){TM.fx=null;tmArrived(f.to);}}}
function tmEnter(to){const from=TM.era,done=from==='nano'&&(TM.fuel|0)>=TM_NEED,pr=tmProf();
 if(from==='now')TM.legDist=P.dist;TM.justDone=done;TM.fuel=0;TM.dyn=null;TM.herd=null;TM.stunt=null;
 ents=[];parts=[];P.ev=null;P.chase=null;P.auto=null;P.skids=[];P.skid=null;P.looseW=null;G.chips=[];TM.trails=[];TM.rex=null;TM.chase=null;TM.mtCD=0;TM.fcCD=0;TM.flags={};TM.svc=false;
 if(to==='now'){P.dist=TM.legDist;TM.legDist=null;TM.era=TM.view='now';TM.ents=[];nextSpawn=P.dist+W+150;TM.cool=true;if(done){pr.at=0;stat('tmAll');try{saveProf();checkAwards();}catch(e){}}}
 else{P.dist=0;TM.era=TM.view=to;tmBuildEra(to);const first=!pr[to];pr[to]=pr[to]||Date.now();pr.at=CHAIN.indexOf(to);if(to==='past')stat('tmPast');if(to==='future')stat('tmFut');
  if(first){const d=DESIGNS.find(x=>x.need===to);if(d)setTimeout(()=>tmSay('Új autó dizájn nyílt: '+d.nm+'! (Szünet menü vagy Apa garázsa)','#ffd84a',320),5200);}
  try{saveProf();checkAwards();}catch(e){}}
 P._pd=P.dist;TM.ban=260;}
function tmArrived(to){const E=ERA[to];if(E){say(E.say[0][0],E.say[0][1]);flash(E.task,'#9fe8ff',360);setTimeout(()=>{if(TM.era===to)say(E.say[1][0],E.say[1][1]);},4200);}
 else if(TM.justDone){TM.justDone=false;say('Végigutaztuk az egész történelmet!','anya');flash('Minden idősíkot bejártatok! Újra: 80 alá, aztán 88.','#ffd84a',400);}
 else{say('Itthon vagyunk, 2026-ban. Ezt senki nem hiszi el!','anya');flash('Vissza 2026-ban! Újra: 80 alá, aztán 88. Ki: J','#9fe8ff',360);}}

/* ---------------- korszak közbeni vezetés (a szakasz helyzete közben áll) ---------------- */
function tmSusp(gas,brake){const hov=HOVV[TM.view]||curDsg().k==='hover',amp=hov?0:ERA[TM.view]?ERA[TM.view].amp:0.12;
 const h=x=>amp?vnoise(x/14)*amp*1.4+vnoise(x/5)*amp*0.5:0,xF=P.dist+WHEELS[1],xR=P.dist+WHEELS[0],k=0.13,c=0.3;
 const tF=-h(xF)+brake*0.9-gas*0.4,tR=-h(xR)-brake*0.4+gas*0.6;P.wF=-h(xF);P.wR=-h(xR);P.vF+=k*(tF-P.yF)-c*P.vF;P.yF+=P.vF;P.vR+=k*(tR-P.yR)-c*P.vR;P.yR+=P.vR;}
function tmEraUpd(){const T=G.trip,t=G.t;P.auto=null;P.rev=false;
 if(K.cruiseP)K.cruiseTap=true;if(K.cruiseSet!==undefined&&K.cruiseSet!==null){setCruise(K.cruiseSet);K.cruiseSet=null;}
 if(K.cruiseTap){K.cruiseTap=false;if(P.cruise)setCruise(0);else if(P.kmh<25)flash('A tempomat 30 km/h felett kapcsolható be.','#9fd8ff',120);else setCruise(clamp(Math.round(P.kmh/5)*5,30,130));}
 if(K.hazP){P.haz=!P.haz;SFX.click();}if(K.hbP){P.hb=false;}if(K.radioP)radioNext();
 if(K.lightP){const n=(lightStage(P)+1)%5;P.lightMode=[0,1,2,3,2][n];P.fogF=P.fogR=n===4;SFX.click();flash(['Világítás kikapcsolva','Helyzetjelző','Tompított fényszóró','Reflektor (távolsági)','Tompított + ködlámpák'][n],'#9fd8ff',90);}
 const brake=K.brake||K.pump;let gas=K.gas&&!P.engineOff,a=0,hold=false;
 if(brake&&P.cruise){P.cruise=0;flash('Tempomat kikapcsolva (fék)','#9fd8ff',80);}
 if(P.cruise&&!gas&&!brake){if(P.kmh<P.cruise-0.4)gas=true;else if(P.kmh<P.cruise+0.4){P.kmh=lerp(P.kmh,P.cruise,0.05);hold=true;}else P.kmh-=Math.min(0.25,(P.kmh-P.cruise)*0.12);}
 if(gas){a=0.15*(1-Math.pow(P.kmh/CAR.top,2));if(P.cruise&&!K.gas)a=Math.min(a,Math.max(0.02,(P.cruise-P.kmh)*0.03));P.kmh+=a;}else if(!hold)P.kmh-=0.012+0.0000035*P.kmh*P.kmh;
 if(brake)P.kmh-=0.5;P.kmh=clamp(P.kmh,0,CAR.top);const vmx=hpMax();if(P.kmh>vmx)P.kmh=Math.max(vmx,P.kmh-0.3);
 P.brake=brake||P.kmh<0.5;P.gasF=gas?a/0.15:0;
 const lt=brake&&P.kmh>3?Math.min(1,P.kmh/45)*2.4:gas?-0.5*Math.min(1,P.kmh/60+0.3):0;P.lean=lerp(P.lean||0,lt,lt>(P.lean||0)?0.22:0.08);P.scare=Math.max(0,(P.scare||0)-0.005);
 tmMove();
 if(K.upP&&P.lane>0){P.lastLane=P.lane;P.lane--;P.blink=120;}if(K.dnP&&P.lane<2){P.lastLane=P.lane;P.lane++;P.blink=120;}
 {const dy=LANE[P.lane]-P.y,sp=Math.min(P.kmh,130)/130,vmax=0.2+0.2*sp,amax=0.012+0.01*sp,vd=clamp(dy*0.055,-vmax,vmax);P.vy=(P.vy||0)+clamp(vd-(P.vy||0),-amax,amax);P.y+=P.vy;if(Math.abs(dy)<0.06&&Math.abs(P.vy)<0.015){P.y=LANE[P.lane];P.vy=0;}}
 {const bo=(t%40)<20,bl=P.blink>0||P.haz;if(bl&&bo!==P.lastBo)blinkTick(bo);P.lastBo=bo;}if(P.blink>0)P.blink--;if(P.inv>0)P.inv--;
 tmSusp(P.gasF,brake?1:0);
 {const gears=[0,20,38,60,90,125,186],av=P.kmh;let gi=1;while(gi<gears.length-1&&av>gears[gi])gi++;const rpm=P.engineOff?0:850+(av-gears[gi-1])/(gears[gi]-gears[gi-1])*4600;
  engine(HOVV[TM.view]?rpm*0.6+600:rpm,clamp(P.gasF,0,1));P.rpm=rpm;P.gear=av<1?'N':gi;}
 if(t%8===0&&P.kmh>1&&ERA[TM.view].amp>0.5)parts.push({type:'puff',x:P.dist+rnd(10,100),y:P.y-1,vx:-0.5,vy:-0.25,life:36,max:36,col:TM.view==='west'?'rgba(225,195,140,0.45)':'rgba(190,150,100,0.4)',world:true});
 if(t%3===0&&HOVV[TM.view]&&P.kmh>1)for(const wx of WHEELS)parts.push({type:'dot',x:P.dist+wx-4,y:P.y-3,vx:rnd(-2.4,-1),vy:rnd(-0.2,0.4),life:10,max:10,col:pick(['#7fe8ff','#c9a2ff']),world:true});
 tmItems();if(typeof ERA_LOGIC!=='undefined'&&ERA_LOGIC[TM.view])ERA_LOGIC[TM.view](t);if(typeof npcLogic==='function')npcLogic(t);tmEnd();
 tmCharge();
 for(const p of parts){p.x+=p.vx;p.y+=p.vy;if(p.type!=='puff'&&p.type!=='text')p.vy+=0.15;p.life--;}parts=parts.filter(p=>p.life>0);
 if(P.bub){P.bub.t--;if(P.bub.t<=0)P.bub=null;}if(G.msg&&G.msg.t<99999)G.msg.t--;if(G.msg&&G.msg.t<=0)G.msg=null;if(TM.ban>0)TM.ban--;}
function tmPre(){if(TM.fx){tmFxUpd();return true;}if(TM.era!=='now'){tmEraUpd();return true;}if(P.sub==='drive')tmCharge();else TM.hold=0;return false;}

/* ---------------- a korszakok tartalma ---------------- */
function tmBuildEra(to){TM.ents=[];TM.portX=ERA_PX;TM.gateX=0.8*TM_PXK;TM.dynCD=120;
 const n=to==='past'?9:to==='ww2'||to==='nano'?9:7;for(let k=0;k<n;k++){const x=(0.3+k*((ERA_KM-0.9)/n))*TM_PXK+rnd(-150,150),ln=(hsh(k*13+G.t)*3)|0;TM.ents.push({k:'item',x:x,lane:ln,y:LANE[ln]+0.02,w:12});}
 if(typeof ERA_SETUP!=='undefined'&&ERA_SETUP[to])ERA_SETUP[to]();if(typeof npcSetup==='function')npcSetup(to);}
/* időüzemanyag felvétele a sávban */
function tmItems(){const fr=P.dist+112,E=ERA[TM.view];
 for(const e of TM.ents)if(e.k==='item'&&!e.got&&P.lane===e.lane&&Math.abs(P.y-LANE[e.lane])<6&&e.x<fr-4&&e.x+e.w>P.dist+8){e.got=true;TM.fuel=(TM.fuel|0)+1;SFX.cash();
  for(let k=0;k<10;k++)parts.push({type:'dot',x:e.x+6,y:e.y-6,vx:rnd(-1.5,1.5),vy:rnd(-3,-1),life:24,max:24,col:pick(['#ffffff','#ffd84a',E.col]),world:true});
  if(TM.view==='past'){book(8000,'income','Borostyán a krétakorból');stat('amber');if(!TM.flags.am){TM.flags.am=1;say('Benne van egy szúnyog!','anna');}}
  if(TM.fuel===TM_NEED){tone(660,0.12,'sine',0.06);tone(990,0.18,'sine',0.06,0.13);flash('Megvan az időüzemanyag! 88 km/h 5 mp-ig: irány '+TM_NAME[nextOf(TM.era)]+'!','#7cff9c',300);}
  else if(TM.fuel<TM_NEED)flash(E.it.charAt(0).toUpperCase()+E.it.slice(1)+': '+TM.fuel+'/'+TM_NEED+(TM.view==='past'?' (+8 000 Ft)':''),'#ffd84a',160);}
 TM.ents=TM.ents.filter(e=>e.k!=='item'||!e.got);}
/* az idősík végén: ha megvan az üzemanyag, továbbvisz, különben haza */
function tmEnd(){if(TM.fx)return;const fr=P.dist+112;if(fr<(TM.view==='past'?ERA_PX-60:TM.portX+20))return;
 if(tmReady()){flash('Az időkapu továbbvisz: '+TM_NAME[nextOf(TM.era)]+'!','#9fe8ff',260);tmStart(nextOf(TM.era));}
 else{flash((TM.view==='past'?'Láva! ':'')+'Kevés üzemanyag ('+(TM.fuel|0)+'/'+TM_NEED+'): haza. Innen folytatod.','#ff8a5a',340);tmStart('now');}}
function tmBump(d,msg,z){const T=G.trip;G.shake=Math.max(G.shake,9);vib([80,40,80]);SFX.hit();
 if(!PROF.easy){T.hp=Math.max(20,hpOf(T)-d);const dz=dzOf(T);dz[z||'f']=Math.min(1,dz[z||'f']+d/34);}crashFX(z||'f',d);P.scare=1;flash(msg+' ('+hpOf(T)+'%)','#ff8a5a',220);}
function tmPastLogic(t){const T=G.trip;
 // T-rex üldözés 0,8 km-től
 if(!TM.rex&&!TM.flags.rex&&P.dist>REX_AT){TM.flags.rex=1;TM.rex={k:'rex',x:P.dist-300,lane:P.lane,y:LANE[P.lane],kmh:40,stun:0,ph:0,bite:0};TM.ents.push(TM.rex);roar();G.shake=6;
  flash('T-rex üldöz! Gyorsíts, gyűjtsd a borostyánt!','#ff8a5a',360);say('Apa, gázt!!!','anya');P.scare=1;}
 const r=TM.rex;if(r){if(r.stun>0){r.stun--;r.kmh=lerp(r.kmh,25,0.06);}else r.kmh=lerp(r.kmh,82,0.02);r.x+=r.kmh*KPX;r.ph+=r.kmh*0.0045;if(r.bite>0)r.bite--;
  if(r.lane!==P.lane&&t%45===0)r.lane=P.lane;r.y=lerp(r.y,LANE[r.lane]+0.03,0.06);
  const gap=P.dist-r.x;
  if(K.honkP&&gap<320&&!(r.stun>0)){r.stun=80;if(!TM.flags.honk){TM.flags.honk=1;flash('A duda egy pillanatra megijesztette!','#9fe8ff',160);}}
  if(gap<2&&Math.abs(r.y-P.y)<9&&!(r.stun>0)){r.stun=120;r.bite=24;r.x-=30;G.shake=11;vib([120,40,120]);roar();noise(0.3,0.4,0,1800);
   const hp=hpOf(T);if(!PROF.easy){T.hp=Math.max(20,hp-6);const z=dzOf(T);z.r=Math.min(1,z.r+0.12);T.mood=Math.max(0,T.mood-1);checkMood();}P.scare=1;
   crashFX('r',8);flash('A T-rex beleharapott a csomagtartóba! ('+hpOf(T)+'%) Gyorsabban!','#ff6b6b',240);say(pick(['Jajj, a bőröndöm!','Apaaa!']),pick(['anna','petra']));}
  if(gap>900){TM.ents=TM.ents.filter(e=>e!==r);TM.rex=null;flash('Leráztuk a T-rexet!','#7cff7c',200);say('Hű, ez meleg helyzet volt.','apa');}
  if(t%240===0&&gap<500)roar();}
}
function tmFutLogic(t){const T=G.trip,fr=P.dist+112;
 if(!TM.svc&&P.dist+60>TM.gateX){TM.svc=true;const fixd=hpOf(T)<100||T.lostW||T.fuel<CAR.tank-1||(T.dirt||0)>0.05;T.hp=100;T.dz={f:0,s:0,r:0};T.airbag=0;T.lostW=null;P.flat=null;T.spare=true;T.dirt=0;T.fuel=CAR.tank;P.engineOff=false;P.sparkle=120;
  tone(880,0.12,'sine',0.06);tone(1320,0.16,'sine',0.06,0.12);tone(1760,0.22,'sine',0.06,0.26);stat('nano');
  flash(fixd?'Nano-szerviz: teli tank, hibátlan autó, ingyen!':'Nano-szerviz 2126: minden rendben, teli tank!','#7fe8ff',300);say('Ez gyorsabb volt, mint egy autómosó!','anya');}
}
function roar(){tone(120,0.7,'sawtooth',0.12,0,-60);tone(170,0.6,'square',0.05,0.05,-90);noise(0.7,0.25,0,500);}

/* ---------------- autó: dizájn, lebegés, effektek ---------------- */
function tmHover(){return !TM.hide&&(!!HOVV[TM.view]||curDsg().k==='hover'&&P.sub==='drive'&&!P.flat&&!(G.trip&&G.trip.lostW));}
function tmCarO(o,still){const d=curDsg();let rs=null;
 if(d.pal){const sv=[CP.hl,CP.l,CP.m,CP.d,CP.dd];[CP.hl,CP.l,CP.m,CP.d,CP.dd]=d.pal;rs=()=>{[CP.hl,CP.l,CP.m,CP.d,CP.dd]=sv;};}
 if(d.k!=='family')o.deco=(g,t)=>tmDeco(g,t,d.k);
 if(!still&&tmHover()){o.noWheels=true;o.hov=5+Math.sin(G.t*0.07)*1.2;o.bounce=false;}
 return rs;}
function tmLevel(){const f=TM.fx;if(f)return f.t<45?1:0;return TM.hold/TM_HOLD;}
function archClip(g){bodyPath(g);for(const cx of WHEELS){g.moveTo(cx+ARCH+0.6,WCY);g.arc(cx,WCY,ARCH+0.6,0,TAU);}g.clip('evenodd');}
function tmDeco(g,t,k){const lv=tmLevel();
 if(k==='kronos'){// tetőre szerelt Kronomodul, tekercsekkel
  frr(g,lg(g,0,0,0,10,[[0,'#6a737c'],[1,'#1e2329']]),15.5,1.2,50,8.4,3.6);frr(g,'rgba(255,255,255,0.25)',19,1.9,40,0.8,0.4);
  for(const cx of [23,31,39]){frr(g,'#b8692e',cx-1.7,0.2,3.4,10,1.2);frr(g,'#e8a060',cx-1.2,0.8,0.8,8.8,0.4);}
  frr(g,'#0d1a24',46,2.6,16,4.6,2);frr(g,'rgba(110,225,255,'+(0.45+0.55*lv)+')',47,3.4,14*Math.max(0.15,lv),3,1.4);
  g.strokeStyle='#14181d';g.lineWidth=1.2;g.beginPath();g.moveTo(16.5,6);g.bezierCurveTo(7,8,2.6,16,1.6,29);g.stroke();
  g.strokeStyle='#c4402c';g.lineWidth=0.7;g.beginPath();g.moveTo(17,7.8);g.bezierCurveTo(9.4,10,4.6,18,3.6,29.5);g.stroke();
  frr(g,'#262b32',-3,30.4,6.4,10,1.6);for(const vy of [31.8,34.4,37])frr(g,'#c9cfd4',-2.6,vy,5.2,1.1,0.5);
  g.save();archClip(g);R(g,'#23272d',0,37.6,120,6);R(g,'rgba(90,225,255,'+(0.35+0.65*lv)+')',0,37,120,0.8);
  g.strokeStyle='rgba(0,0,0,0.35)';g.lineWidth=0.5;for(let x=26;x<76;x+=4){g.beginPath();g.moveTo(x,38.4);g.lineTo(x,43);g.stroke();}g.restore();
  g.strokeStyle='#e3e8ec';g.lineWidth=1;for(const cx of WHEELS){g.beginPath();g.arc(cx,WCY,ARCH+1,Math.PI*1.04,Math.PI*1.96);g.stroke();}}
 else if(k==='safari'){g.save();archClip(g);g.fillStyle='rgba(88,66,30,0.72)';
  for(let i=0;i<8;i++){const x=10+i*13.2;g.beginPath();g.moveTo(x,13);g.quadraticCurveTo(x+6,24,x-1,46);g.lineTo(x+3,46);g.quadraticCurveTo(x+10,26,x+5,13);g.closePath();g.fill();}
  R(g,'rgba(90,64,30,0.55)',0,41,120,8);g.restore();
  frr(g,'#1c1f24',21,-1.6,40,2.6,1);for(let i=0;i<4;i++){disc(g,'#fff4cc',26+i*9.5,-0.3,1.3);}line(g,'#1c1f24',24,1,24,3,1);line(g,'#1c1f24',58,1,58,3,1);
  g.strokeStyle='#2a2d31';g.lineWidth=1.6;g.beginPath();g.moveTo(106,29.5);g.quadraticCurveTo(115.5,33,113.6,47);g.stroke();line(g,'#2a2d31',108.5,37,114.5,37,1.2);line(g,'#2a2d31',108,42.5,114,42.5,1.2);
  line(g,'#1c1f24',93,40,95.6,13,1.8);frr(g,'#1c1f24',93.6,11,5,3,1);}
 else if(k==='hover'){frr(g,lg(g,0,0,0,9,[[0,'#ffffff'],[1,'#b9c5d4']]),18,2.2,44,7,3.5);frr(g,'rgba(90,230,255,0.85)',22,6.4,34,0.8,0.4);
  const pu=0.6+0.4*Math.sin(t*0.08);g.save();archClip(g);g.strokeStyle='rgba(70,230,255,'+pu+')';g.lineWidth=0.9;g.beginPath();g.moveTo(5,28.4);g.bezierCurveTo(40,27.9,80,28.5,101,30.6);g.stroke();
  R(g,'rgba(200,110,255,'+(0.5+0.4*pu)+')',0,43,120,0.9);g.restore();}}
/* az autó alatti dolgok: lángcsóvák az úton, lebegés fénye */
function tmUnder(g,t){
 for(const tr of TM.trails){const age=TM.fx?TM.fx.t:999,a=age<90?1:Math.max(0,1-(age-90)/40);if(a<=0)continue;const y=P.y+tr.dy;
  tmFlame(g,tr.x0-P.dist+PX,tr.x1-P.dist+PX,y,a*(tr.dy?0.75:1),t,!!tr.dy);
  for(let x=tr.x0;x<tr.x1;x+=70){const sx=x-P.dist+PX;if(sx>-20&&sx<W+20)lights.push({x:sx,y:y-3,r:16*a});}}
 if(tmHover()){const gy=P.y;for(const wx of WHEELS){g.fillStyle=rg(g,PX+wx,gy,1,14,[[0,'rgba(120,235,255,0.55)'],[1,'rgba(120,235,255,0)']]);g.fillRect(PX+wx-14,gy-6,28,10);}}}
function tmFlame(g,xa,xb,y,a,t,thin){xa=Math.max(-8,xa);xb=Math.min(W+8,xb);if(xb-xa<2)return;const s=thin?0.6:1;g.globalAlpha=a;
 g.fillStyle=lg(g,0,y-12*s,0,y+1,[[0,'rgba(255,80,20,0)'],[0.4,'rgba(255,110,30,0.85)'],[0.8,'#ffcf40'],[1,'#fff6d8']]);
 g.beginPath();g.moveTo(xa,y+1);for(let x=xa;x<xb+4;x+=4){const wx=Math.round(x+P.dist),h=(3.5+7*Math.abs(Math.sin(wx*0.19+t*0.41))*(0.45+0.55*hsh((wx>>2)*31+((t/5)|0)*131)))*s;g.lineTo(Math.min(x,xb),y-h);}
 g.lineTo(xb,y+1);g.closePath();g.fill();R(g,'#fff7dc',xa,y-1.4*s,xb-xa,1.4*s);g.globalAlpha=1;}
function tmCarFX(g,t,by,gy,o){const lv=tmLevel(),fx=TM.fx&&TM.fx.t<45;
 if(o.noWheels){for(const wx of WHEELS){const x=PX+wx,y=by+WCY+3;ell(g,'#15181d',x,y,WR,3);ell(g,'#3b4350',x,y-0.8,WR-1.6,1.6);
   g.fillStyle=lg(g,0,y,0,y+10,[[0,'rgba(140,240,255,0.75)'],[1,'rgba(140,240,255,0)']]);g.beginPath();g.moveTo(x-WR+2,y+1);g.lineTo(x+WR-2,y+1);g.lineTo(x+WR-5,y+9);g.lineTo(x-WR+5,y+9);g.closePath();g.fill();
   R(g,'rgba(200,250,255,0.9)',x-WR+2.5,y+0.6,WR*2-5,0.9);}}
 if(lv<0.12)return;
 // kékes sáv fut végig az autón (elölről hátra)
 g.save();g.translate(PX,by);bodyPath(g);g.clip();const sp=fx?9:2+lv*6,n=fx?2:1;
 for(let k=0;k<n;k++){const u=125-(((t*sp)+k*70)%150);g.fillStyle=lg(g,u-12,0,u+12,0,[[0,'rgba(120,210,255,0)'],[0.45,'rgba(150,225,255,'+(0.75*lv)+')'],[0.5,'rgba(255,255,255,'+(0.9*lv)+')'],[0.55,'rgba(150,225,255,'+(0.75*lv)+')'],[1,'rgba(120,210,255,0)']]);g.fillRect(u-12,0,24,56);}
 g.restore();
 // villanó kerékjárati ívek
 if(lv>0.3){const a=fx?(0.7+0.3*Math.random()):clamp((lv-0.3)/0.7,0,1)*(0.55+0.45*Math.sin(t*0.9));
  for(const wx of WHEELS){g.strokeStyle='rgba(200,240,255,'+a+')';g.lineWidth=fx?2.2:1.5;g.beginPath();g.arc(PX+wx,by+WCY,ARCH+1.2,Math.PI*1.02,Math.PI*1.98);g.stroke();glow(g,PX+wx,by+WCY-6,8+8*lv,'rgba(120,210,255,'+(0.45*a)+')');}}
 // elektromos ívek
 if(lv>0.3&&(fx||t%Math.max(3,(14-lv*10)|0)<2)){const x0=PX+rnd(10,100),y0=by+rnd(4,30),x1=PX+rnd(0,112),y1=by+rnd(10,46);g.strokeStyle='rgba(170,235,255,0.95)';g.lineWidth=0.9;g.beginPath();g.moveTo(x0,y0);
  for(let i=1;i<=6;i++){const u=i/6;g.lineTo(lerp(x0,x1,u)+rnd(-4,4),lerp(y0,y1,u)+rnd(-4,4));}g.stroke();}
 // fényes lángcsóva a kerekek mögött
 if((lv>0.7||fx)&&!o.noWheels){const L=fx?22:6+(lv-0.7)*40;for(const wx of WHEELS){const x=PX+wx-WR+2,y=gy-1,fl=L*(0.8+0.3*Math.random());
   poly(g,'rgba(255,110,30,0.8)',[[x,y-6],[x-fl,y-1],[x,y+1]]);poly(g,'rgba(255,210,70,0.95)',[[x,y-4],[x-fl*0.7,y-0.6],[x,y+0.8]]);poly(g,'#fff7dc',[[x,y-2],[x-fl*0.4,y-0.3],[x,y+0.5]]);glow(g,x-3,y-2,10,'rgba(255,170,60,0.6)');}}}

/* ---------------- rajz: korszakok ---------------- */
function tmSky(g,v){const k=v+'|'+SC;if(!TM.sky||TM.sky.k!==k){const [c,x]=TM.sky&&TM.sky.c.width===Math.round(W*SC)?[TM.sky.c,TM.sky.x]:mk(W,ROADT,SC);x.setTransform(SC,0,0,SC,0,0);x.clearRect(0,0,W,ROADT);
  if(v==='past'){x.fillStyle=lg(x,0,0,0,ROADT,[[0,'#d9684e'],[0.45,'#f3a565'],[1,'#ffe2a4']]);x.fillRect(0,0,W,ROADT);x.fillStyle=rg(x,360,74,6,70,[[0,'rgba(255,250,215,0.95)'],[0.3,'rgba(255,236,170,0.5)'],[1,'rgba(255,220,150,0)']]);x.fillRect(290,4,140,140);disc(x,'#fff6d6',360,74,15);
   for(let i=0;i<7;i++){const cx=hsh(i*7)*W,cy=20+hsh(i*3)*60;ell(x,'rgba(255,214,170,0.45)',cx,cy,30+hsh(i)*30,4+hsh(i*5)*3);}}
  else if(v!=='future'&&typeof ERA_SKY!=='undefined'&&ERA_SKY[v])ERA_SKY[v](x);
  else{x.fillStyle=lg(x,0,0,0,ROADT,[[0,'#0b0630'],[0.4,'#34196a'],[0.75,'#b4477f'],[1,'#ffab73']]);x.fillRect(0,0,W,ROADT);
   for(let i=0;i<70;i++){const a=0.3+hsh(i*9)*0.7;R(x,'rgba(255,255,255,'+(a*(1-hsh(i*5)*0.5)).toFixed(2)+')',hsh(i*3)*W,hsh(i*7)*ROADT*0.55,hsh(i)>0.85?1.4:0.8,hsh(i)>0.85?1.4:0.8);}
   disc(x,'#f1d9ff',96,52,22);disc(x,'rgba(170,120,210,0.35)',90,48,22);x.strokeStyle='rgba(255,220,255,0.6)';x.lineWidth=1.4;x.beginPath();x.ellipse(96,52,40,7,-0.25,0,TAU);x.stroke();
   for(let i=0;i<5;i++)R(x,'rgba(255,170,220,0.12)',0,ROADT-60+i*11,W,3);}
  TM.sky={c:c,x:x,k:k};}
 g.drawImage(TM.sky.c,0,0,W,ROADT);}
/* -- krétakor elemei -- */
function fern(g,x,b,s,col){g.strokeStyle=col||'#3f7a2e';g.lineWidth=1.3*s;for(let k=-3;k<=3;k++){g.beginPath();g.moveTo(x,b);g.quadraticCurveTo(x+k*4*s,b-12*s,x+k*8*s,b-(9-Math.abs(k))*2.2*s);g.stroke();}}
function treeFern(g,x,b,h){frr(g,'#5a4128',x-1.6,b-h,3.2,h,1.2);for(let k=0;k<7;k++){const a=-Math.PI+k*Math.PI/6;g.strokeStyle=k%2?'#2f6a2a':'#3f8a35';g.lineWidth=2.2;g.beginPath();g.moveTo(x,b-h);g.quadraticCurveTo(x+Math.cos(a)*10,b-h-8,x+Math.cos(a)*22,b-h+4+Math.abs(Math.sin(a))*2);g.stroke();}}
function arauc(g,x,b,h){frr(g,'#4b3524',x-1.4,b-h,2.8,h,1);for(let k=0;k<5;k++){const y=b-h+k*h*0.15,w=6+k*2;ell(g,k%2?'#2c5a33':'#36693b',x,y,w,2.6);}}
function cycad(g,x,b){frr(g,'#6b5232',x-3,b-10,6,10,2);for(let k=0;k<6;k++){const a=-Math.PI*0.95+k*Math.PI*0.18;g.strokeStyle='#4c8a3a';g.lineWidth=1.8;g.beginPath();g.moveTo(x,b-10);g.quadraticCurveTo(x+Math.cos(a)*7,b-18,x+Math.cos(a)*14,b-8);g.stroke();}}
function trike(g,x,b,c){c=c||'#8a6f4a';const d=shade(c,0.72),l=shade(c,1.15);g.save();g.translate(x,b);ell(g,'rgba(0,0,0,0.18)',0,0,18,2.2);
 for(const lx of [-10,8])frr(g,d,lx-2,-7,4.4,7,1.6);
 line(g,c,-14,-9,-24,-5,4);line(g,c,-22,-5.4,-29,-3.4,2);
 g.fillStyle=lg(g,0,-17,0,-3,[[0,l],[1,d]]);g.beginPath();g.ellipse(-1,-9.6,15,7.4,0,0,TAU);g.fill();
 for(let k=0;k<5;k++)ell(g,'rgba(60,40,20,0.25)',-10+k*4.6,-13.4,1.4,1);
 g.fillStyle=shade(c,1.05);g.beginPath();g.moveTo(10,-6);g.quadraticCurveTo(8,-22,16,-23);g.quadraticCurveTo(22,-22,20,-10);g.closePath();g.fill();
 g.strokeStyle=d;g.lineWidth=0.7;for(let k=0;k<5;k++){g.beginPath();g.arc(15,-11,4+k*2.2,Math.PI*1.05,Math.PI*1.75);g.stroke();}
 g.fillStyle=c;g.beginPath();g.moveTo(14,-10);g.quadraticCurveTo(18,-15,24,-12);g.lineTo(27.4,-8.6);g.lineTo(24,-6.6);g.quadraticCurveTo(18,-5,14,-6.4);g.closePath();g.fill();
 poly(g,'#4a3a2a',[[25.6,-10],[28.6,-8.2],[25.4,-7]]);
 poly(g,'#f1ead6',[[18,-12.8],[24,-19.6],[19.6,-11.4]]);poly(g,'#f1ead6',[[20.4,-12],[27,-17.4],[21.6,-10.8]]);poly(g,'#f1ead6',[[24.4,-11.6],[26.6,-14.2],[25.6,-11]]);
 disc(g,'#1a1a1a',20.8,-10.6,0.7);
 for(const lx of [-7,11]){frr(g,c,lx-2.2,-8,4.6,8,1.6);R(g,'#3a2a1a',lx-2.4,-1,5,1);}g.restore();}
function bones(g,x,b){line(g,'#efe6cf',x,b-2,x+10,b-3,1.6);disc(g,'#efe6cf',x,b-2,1.4);disc(g,'#efe6cf',x+10,b-3,1.4);g.strokeStyle='#e6dcc2';g.lineWidth=1;for(let k=0;k<4;k++){g.beginPath();g.arc(x+18,b-1,3+k*1.5,Math.PI,Math.PI*1.6);g.stroke();}}
function nest(g,x,b){ell(g,'#8a6a3e',x,b-1.5,9,3);for(let k=0;k<3;k++)ell(g,'#f2ecd8',x-4+k*4,b-4,2.2,3);}
function sauro(g,x,b,ph,s,c){g.save();g.translate(x,b);g.scale(s,s);c=c||'#7d8d66';const d=shade(c,0.75),l=shade(c,1.15);
 const lgs=(lx,o,col)=>{const sw=Math.sin(ph+o)*3;g.fillStyle=col;g.beginPath();g.moveTo(lx-3.6,-16);g.lineTo(lx+3.6,-16);g.lineTo(lx+3+sw,-1);g.lineTo(lx-3.4+sw,-1);g.closePath();g.fill();R(g,shade(col,0.7),lx-3.6+sw,-1.6,7,1.6);};
 lgs(-14,0,d);lgs(12,Math.PI,d);
 g.fillStyle=lg(g,0,-40,0,-12,[[0,l],[1,d]]);g.beginPath();g.moveTo(-20,-30);g.quadraticCurveTo(-50,-24,-80,-3);g.quadraticCurveTo(-50,-14,-20,-16);g.closePath();g.fill();
 g.beginPath();g.moveTo(10,-32);g.quadraticCurveTo(28,-56,34,-74+Math.sin(ph*0.5)*2);g.lineTo(40,-76+Math.sin(ph*0.5)*2);g.quadraticCurveTo(34,-52,22,-18);g.closePath();g.fill();
 ell(g,c,41,-75.6+Math.sin(ph*0.5)*2,6.6,3.4);disc(g,'#1a1a1a',42.4,-76.6+Math.sin(ph*0.5)*2,0.8);line(g,d,44,-74.2+Math.sin(ph*0.5)*2,47,-74.6+Math.sin(ph*0.5)*2,0.6);
 g.fillStyle=lg(g,0,-40,0,-10,[[0,l],[0.6,c],[1,d]]);g.beginPath();g.ellipse(-2,-24,26,13,0,0,TAU);g.fill();ell(g,'rgba(255,255,255,0.12)',-4,-31,18,4);
 for(let k=0;k<6;k++)ell(g,'rgba(40,50,30,0.22)',-18+k*7,-28+Math.abs(k-2.5)*0.8,2.4,1.4);
 lgs(-10,Math.PI,c);lgs(16,0,c);g.restore();}
function ptero(g,x,y,ph){const f=Math.sin(ph)*7;poly(g,'#6b4a3a',[[x-2,y],[x-18,y-f],[x-12,y+2]]);poly(g,'#7a5545',[[x+2,y],[x+18,y-f],[x+12,y+2]]);ell(g,'#5a3c30',x,y+1,4,2);poly(g,'#5a3c30',[[x+3,y],[x+10,y+1],[x+3,y+2]]);poly(g,'#c0503a',[[x+1,y-1],[x-5,y-4],[x+2,y+0.5]]);}
function trex(g,x,gy,ph,bite){g.save();g.translate(x,gy);g.scale(0.9,0.9);const c='#55683a',d='#3a4a26',bl='#b0a270',l='#6a7f48';
 ell(g,'rgba(0,0,0,0.25)',-40,1,44,3.6);
 const st=Math.sin(ph),l1=st*9,l2=-st*9;
 /* hátsó láb */const leg=(o,col,w)=>{g.fillStyle=col;g.beginPath();g.ellipse(-40,-34,9,13,0.3,0,TAU);g.fill();line(g,col,-38,-26,-44+o*0.5,-14,w);line(g,col,-44+o*0.5,-14,-38+o,-3,w*0.75);
  poly(g,col,[[-44+o,-4],[-30+o,-4],[-28+o,-0.6],[-44+o,-0.6]]);for(let k=0;k<3;k++)poly(g,'#e8e0c0',[[-31+o+k*1.4,-1.6],[-28.6+o+k*1.4,-0.8],[-31+o+k*1.4,0]]);};
 leg(l2,d,7);
 /* farok: elkeskenyedő */
 g.fillStyle=lg(g,0,-56,0,-34,[[0,l],[1,d]]);g.beginPath();g.moveTo(-50,-56);g.quadraticCurveTo(-84,-56,-124,-44+st*2.6);g.quadraticCurveTo(-86,-42,-50,-34);g.closePath();g.fill();
 /* törzs */g.save();g.translate(-34,-48);g.rotate(-0.2);g.fillStyle=lg(g,0,-16,0,16,[[0,l],[0.55,c],[1,d]]);g.beginPath();g.ellipse(0,0,27,15.6,0,0,TAU);g.fill();ell(g,bl,5,8,19,6);
 for(let k=0;k<6;k++){g.fillStyle='rgba(36,48,22,0.55)';g.beginPath();g.moveTo(-20+k*7,-14);g.lineTo(-16+k*7,-14.6);g.lineTo(-19+k*7,-5);g.closePath();g.fill();}g.restore();
 leg(l1,c,8);
 /* nyak, fej */
 g.fillStyle=c;g.beginPath();g.moveTo(-22,-60);g.quadraticCurveTo(-14,-68,-4,-68);g.lineTo(-2,-58);g.quadraticCurveTo(-8,-50,-14,-46);g.closePath();g.fill();
 /* apró mellső láb */line(g,d,-14,-46,-8,-40,2.4);line(g,d,-8,-40,-5.4,-42,1.4);line(g,d,-8,-40,-5,-39,1.2);
 const jo=bite>0?0.5:0.12+Math.abs(Math.sin(ph*0.7))*0.18;
 g.save();g.translate(-16,-63);
 g.fillStyle=lg(g,0,-8,0,6,[[0,l],[1,c]]);g.beginPath();g.moveTo(-6,-4);g.quadraticCurveTo(-4,-9,6,-8);g.lineTo(18,-6.4);g.quadraticCurveTo(22,-5,21.4,-1);g.lineTo(21,3);g.lineTo(-4,4.6);g.closePath();g.fill();
 ell(g,d,1.6,-5.2,4,1.2);/* szemöldökív */disc(g,'#ffcf40',3.6,-3,1.5);disc(g,'#1a1a1a',4,-3,0.7);disc(g,d,19.6,-4.6,0.7);
 for(let k=0;k<6;k++)poly(g,'#fffbe8',[[2+k*3.2,3.4],[3.5+k*3.2,6.8],[5+k*3.2,3.4]]);line(g,d,-2,0,20,0.8,0.5);
 g.rotate(jo);g.fillStyle=shade(c,0.85);g.beginPath();g.moveTo(-3,3);g.lineTo(19,3.4);g.quadraticCurveTo(19,7,15,8);g.lineTo(-2,8);g.closePath();g.fill();R(g,'#a04040',0,3,17,1.4);
 for(let k=0;k<5;k++)poly(g,'#fffbe8',[[3+k*3.2,3.4],[4.5+k*3.2,0.6],[6+k*3.2,3.4]]);g.restore();
 g.restore();}
function amber(g,x,y,t){const b=Math.sin(t*0.1+x)*1.2;g.fillStyle=rg(g,x+6,y-6+b,1,12,[[0,'rgba(255,200,80,0.6)'],[1,'rgba(255,170,40,0)']]);g.fillRect(x-6,y-18+b,24,24);
 poly(g,'#e88a14',[[x+2,y-2+b],[x+10,y-2+b],[x+12,y-7+b],[x+8,y-12+b],[x+3,y-11+b],[x,y-7+b]]);poly(g,'#ffc451',[[x+3,y-4+b],[x+8,y-4+b],[x+9,y-8+b],[x+6,y-10+b],[x+3.5,y-9+b]]);disc(g,'#5a2a08',x+6,y-7+b,0.9);}
function pastBG(g,t){const d=P.dist;tmSky(g,'past');
 // vulkánok és hegyek
 layerTiles(g,'tmPf',0.05,d,ROADT-150,150,(x,dd)=>{const o=dd*0.05;for(let i=Math.floor(o/170)-1;i<Math.floor((o+W)/170)+2;i++){const px=i*170-o,h=hsh(i*31+5),ph=50+h*60;
   x.fillStyle=h>0.55?'#7d4f60':'#8f6070';x.beginPath();x.moveTo(px-120,ROADT);x.quadraticCurveTo(px-40,ROADT-ph,px,ROADT-ph-6);x.quadraticCurveTo(px+40,ROADT-ph,px+120,ROADT);x.fill();}
  for(let i=Math.floor(o/520)-1;i<Math.floor((o+W)/520)+2;i++){const px=i*520-o+200,ph=112;x.fillStyle=lg(x,0,ROADT-ph,0,ROADT,[[0,'#4a3040'],[1,'#6a4250']]);x.beginPath();x.moveTo(px-130,ROADT);x.lineTo(px-18,ROADT-ph);x.lineTo(px+18,ROADT-ph);x.lineTo(px+130,ROADT);x.closePath();x.fill();
   x.fillStyle='#ff6a1a';x.beginPath();x.moveTo(px-12,ROADT-ph);x.lineTo(px-24,ROADT-ph+36);x.lineTo(px-17,ROADT-ph+30);x.lineTo(px-14,ROADT-ph+52);x.lineTo(px-6,ROADT-ph);x.closePath();x.fill();R(x,'#ffb02e',px-16,ROADT-ph-2,32,3);}
  x.fillStyle='rgba(255,210,160,0.35)';x.fillRect(0,ROADT-46,W,46);});
 {const o=d*0.05;for(let i=Math.floor(o/520)-1;i<Math.floor((o+W)/520)+2;i++){const px=i*520-o+200,top=ROADT-114;if(px<-150||px>W+150)continue;glow(g,px,top,26,'rgba(255,120,40,0.55)');
   for(let k=0;k<7;k++){const u=((t*0.35+k*22)%154)/154;disc(g,'rgba('+(110-u*40|0)+','+(85-u*30|0)+','+(80-u*20|0)+','+(0.55*(1-u)).toFixed(2)+')',px+u*60+Math.sin(k+t*0.01)*6,top-u*110,6+u*20);}}}
 for(let k=0;k<3;k++){const px=W+60-((t*(0.5+k*0.17)+k*210)%(W+140)),py=40+k*26+Math.sin(t*0.02+k)*6;ptero(g,px,py,t*0.18+k*2);}
 // dzsungel
 layerTiles(g,'tmPm',0.25,d,ROADT-100,100,(x,dd)=>{const o=dd*0.25;x.fillStyle='#4f7a3a';x.beginPath();x.moveTo(0,ROADT);for(let px=0;px<=W+2;px+=8)x.lineTo(px,ROADT-22-Math.sin((px+o)*0.013)*7-Math.sin((px+o)*0.031)*4);x.lineTo(W+2,ROADT);x.fill();
  for(let i=Math.floor(o/46)-2;i<Math.floor((o+W)/46)+2;i++){const px=i*46-o,h=hsh(i*17+2),b=ROADT-16-h*6;if(h<0.33)arauc(x,px,b,46+h*40);else if(h<0.7)treeFern(x,px,b,24+h*22);else cycad(x,px,b);}});
 // hosszú nyakú dínók a távolban
 {const o=d*0.38,sl=760;for(let i=Math.floor(o/sl)-1;i<Math.floor((o+W)/sl)+2;i++){const px=i*sl-o+300+Math.sin(t*0.004+i)*20,h=hsh(i*41+9);if(px<-120||px>W+120)continue;sauro(g,px,ROADT-14,t*0.05+i,0.62+h*0.25,h>0.5?'#7d8d66':'#8a8460');}}
 // közeli sáv: páfrányok, triceratopsz, csontok, fészek
 layerTiles(g,'tmPg',1,d,ROADT-34,H-ROADT+34,(x,dd)=>{R(x,'#5e8a3c',0,ROADT-12,W+2,12);for(let i=Math.floor(dd/30)-1;i<Math.floor((dd+W)/30)+2;i++){const px=i*30-dd,h=hsh(i*7+1);
   if(h<0.08)trike(x,px,ROADT-2,'#8a6f4a');else if(h<0.13)bones(x,px,ROADT-1);else if(h<0.17)nest(x,px,ROADT-2);else if(h<0.55)fern(x,px,ROADT-1,0.8+h*0.6,h<0.3?'#3f7a2e':'#4f8a36');else if(h<0.7){ell(x,'#8a7a6a',px,ROADT-3,6,4);ell(x,'#a09080',px-1,ROADT-4.5,4,2);}}
  // földút
  x.fillStyle=lg(x,0,ROADT,0,ROADB,[[0,'#8d6a42'],[0.5,'#a57d4e'],[1,'#8a6640']]);x.fillRect(0,ROADT,W+2,ROADB-ROADT);
  for(const ly of LANE){R(x,'rgba(90,62,34,0.35)',0,ly-3,W+2,2.4);R(x,'rgba(90,62,34,0.25)',0,ly+1,W+2,1.4);}
  for(let i=Math.floor(dd/9)-1;i<Math.floor((dd+W)/9)+2;i++){const px=i*9-dd,h=hsh(i*13+4);if(h<0.5)ell(x,h<0.2?'#c9a77a':'#6f5034',px,ROADT+6+hsh(i*3)*(ROADB-ROADT-10),1+h*2.4,0.8+h);else if(h<0.58)fern(x,px,ROADT+4,0.5,'#5a8a3a');}
  R(x,'#4f7a32',0,ROADB,W+2,H-ROADB);for(let i=Math.floor(dd/16)-1;i<Math.floor((dd+W)/16)+2;i++)fern(x,i*16-dd,H,0.7+hsh(i)*0.4,'#3f7a2e');});
 // lávafolyam a 2 km végén
 const lx=ERA_PX+40-d+PX;if(lx<W+60&&lx>-160){g.fillStyle=lg(g,lx,0,lx+90,0,[[0,'#ff3a10'],[0.5,'#ffb02e'],[1,'#ff4a10']]);g.beginPath();g.moveTo(lx+10,ROADT-8);g.lineTo(lx+70,ROADT-8);g.lineTo(lx+100,H);g.lineTo(lx-30,H);g.closePath();g.fill();
  glow(g,lx+40,ROADT+30,70,'rgba(255,120,30,0.45)');for(let k=0;k<6;k++){const u=((t*0.8+k*30)%60)/60;disc(g,'rgba(80,60,60,'+(0.5*(1-u)).toFixed(2)+')',lx+20+k*10,ROADT-10-u*60,4+u*10);}
  frr(g,'#2b2622',lx-44,ROADT-40,4,34,1);frr(g,'#ffd84a',lx-62,ROADT-52,40,14,2);text(g,'LÁVA!',lx-42,ROADT-48,'#7a1a00',1,'center',null);}}
/* -- 2126 elemei -- */
function ftower(x,px,b,w,h,i,col){x.fillStyle=lg(x,px,0,px+w,0,[[0,col],[0.6,shade(col,1.25)],[1,shade(col,0.7)]]);x.fillRect(px,b-h,w,h);
 for(let yy=b-h+5;yy<b-4;yy+=5)for(let xx=px+3;xx<px+w-3;xx+=4)if(hsh(i*97+xx*3+yy*7)>0.45)R(x,hsh(xx+yy)>0.8?'rgba(255,140,220,0.85)':'rgba(140,230,255,0.75)',xx,yy,2,1.6);
 R(x,'rgba(120,240,255,0.8)',px,b-h,w,1);line(x,'#bfc6ff',px+w/2,b-h,px+w/2,b-h-10,0.8);disc(x,'#ff4a6a',px+w/2,b-h-10,1.1);}
function holo(x,px,y,txt,col){const w=textW(txt)+10;frr(x,'rgba(20,10,50,0.55)',px,y,w,13,2);x.strokeStyle=col;x.lineWidth=0.8;rrect(x,px,y,w,13,2);x.stroke();text(x,txt,px+5,y+3,col,1,'left',null);}
function fcar(g,x,y,dir,col,s){g.save();g.translate(x,y);g.scale(dir*s,s);R(g,'rgba(140,230,255,0.25)',-28,-0.5,22,1);frr(g,col,-8,-3,18,6,3);frr(g,'#9fe2ff',-1,-5.4,8,3.6,1.6);R(g,'#ffffff',9,-1,1.6,1.2);R(g,'#ff4a6a',-8.4,-1,1.4,1.2);
 g.fillStyle='rgba(140,240,255,0.5)';g.fillRect(-6,3,14,1.2);g.restore();}
const FCOLS=['#e9eef5','#ff5a8a','#5af0ff','#ffd84a','#b98aff','#7cff9c'];
function futBG(g,t){const d=P.dist;tmSky(g,'future');
 layerTiles(g,'tmFf',0.05,d,ROADT-170,170,(x,dd)=>{const o=dd*0.05;for(let i=Math.floor(o/26)-1;i<Math.floor((o+W)/26)+2;i++){const px=i*26-o,h=hsh(i*19+7),hh=50+h*110,w=14+hsh(i*5)*12;
   x.fillStyle=h>0.5?'#2a1a50':'#331f5e';x.fillRect(px,ROADT-hh,w,hh);if(h>0.75){x.beginPath();x.moveTo(px,ROADT-hh);x.lineTo(px+w/2,ROADT-hh-24);x.lineTo(px+w,ROADT-hh);x.fill();}
   for(let yy=ROADT-hh+4;yy<ROADT-6;yy+=7)if(hsh(i*7+yy)>0.4)R(x,'rgba(255,190,240,0.35)',px+3,yy,w-6,1);}});
 for(let k=0;k<10;k++){const dir=k%2?1:-1,sp=0.6+hsh(k*3)*1.4,yy=30+hsh(k*7)*100,span=W+120,u=((t*sp+k*97)%span);const px=dir>0?u-60:W+60-u;fcar(g,px,yy,dir,FCOLS[k%FCOLS.length],0.45+hsh(k)*0.3);}
 layerTiles(g,'tmFm',0.3,d,ROADT-150,150,(x,dd)=>{const o=dd*0.3;for(let i=Math.floor(o/70)-1;i<Math.floor((o+W)/70)+2;i++){const px=i*70-o,h=hsh(i*23+1),hh=60+h*80,w=26+hsh(i*9)*16;
   ftower(x,px,ROADT-8,w,hh,i,h>0.5?'#3b3f8a':'#2f5a7a');if(h>0.35&&h<0.7)holo(x,px+2,ROADT-8-hh*0.55,['2126','NANO','IDŐKAPU','BURGER PONT','LEBEGŐ AUTÓ','KOMÁROM 2126'][(i%6+6)%6],h>0.5?'#ff8ad8':'#7fe8ff');
   if(h>0.8)R(x,'rgba(160,220,255,0.5)',px+w,ROADT-8-hh*0.7,44,2);}
  R(x,'#1c1440',0,ROADT-62,W+2,4);R(x,'rgba(120,240,255,0.7)',0,ROADT-62,W+2,0.8);for(let i=Math.floor(o/90)-1;i<Math.floor((o+W)/90)+2;i++)R(x,'#24195a',i*90-o,ROADT-58,5,50);});
 {const per=900,u=t%per;if(u<240){const tx=W+40-u*3.2;frr(g,'#eef2ff',tx,ROADT-74,240,11,5);for(let k=0;k<24;k++)R(g,'#3aa0d8',tx+8+k*9.4,ROADT-71,6,3.4);R(g,'rgba(120,240,255,0.9)',tx,ROADT-64,240,1);}}
 layerTiles(g,'tmFg',1,d,ROADT-40,H-ROADT+40,(x,dd)=>{R(x,'#2a2350',0,ROADT-10,W+2,10);R(x,'rgba(255,120,220,0.8)',0,ROADT-10,W+2,0.9);
  for(let i=Math.floor(dd/60)-1;i<Math.floor((dd+W)/60)+2;i++){const px=i*60-dd,h=hsh(i*11+3);line(x,'#b8c2ff',px,ROADT-8,px,ROADT-36,1.4);ell(x,'#e8fbff',px,ROADT-37,4,1.4);x.fillStyle=lg(x,0,ROADT-36,0,ROADT-10,[[0,'rgba(150,240,255,0.35)'],[1,'rgba(150,240,255,0)']]);x.fillRect(px-7,ROADT-36,14,26);
   if(h>0.5){frr(x,'rgba(170,230,255,0.35)',px+22,ROADT-22,12,13,5);disc(x,'#3fbf7a',px+28,ROADT-22,6);disc(x,'#5fdf9a',px+27,ROADT-24,3.6);}}
  x.fillStyle=lg(x,0,ROADT,0,ROADB,[[0,'#1d1a38'],[0.5,'#26224a'],[1,'#1a1734']]);x.fillRect(0,ROADT,W+2,ROADB-ROADT);
  R(x,'#7fe8ff',0,ROADT+3,W+2,1);R(x,'#ff7ad8',0,ROADB-4,W+2,1);for(let i=Math.floor(dd/40)-1;i<Math.floor((dd+W)/40)+2;i++){const px=i*40-dd;R(x,'rgba(127,232,255,0.85)',px,221.6,20,1);R(x,'rgba(127,232,255,0.85)',px,241.6,20,1);}
  for(let i=Math.floor(dd/24)-1;i<Math.floor((dd+W)/24)+2;i++)R(x,'rgba(255,255,255,0.05)',i*24-dd,ROADT+8+hsh(i)*50,10,0.8);
  R(x,'#2a2350',0,ROADB,W+2,H-ROADB);R(x,'rgba(127,232,255,0.4)',0,ROADB+1,W+2,0.8);});
 // nano-szerviz kapu (hátsó oszlop és gerenda)
 const gx=TM.gateX-d+PX;if(gx>-80&&gx<W+40){frr(g,'#3a3f6a',gx-3,ROADT-84,6,86,2);poly(g,'#4a4f8a',[[gx-3,ROADT-88],[gx+3,ROADT-88],[gx+18,ROADB-84],[gx+12,ROADB-84]]);holo(g,gx-30,ROADT-104,'NANO-SZERVIZ','#7fe8ff');}
}
function futFG(g,t){const d=P.dist;
 const gx=TM.gateX-d+PX;if(gx>-80&&gx<W+40){frr(g,'#3a3f6a',gx+12,ROADB-84,6,90,2);glow(g,gx+15,ROADB-84,8,'rgba(120,240,255,0.8)');
  if(Math.abs(gx-PX-56)<70){g.fillStyle='rgba(120,240,255,0.18)';g.beginPath();g.moveTo(gx-2,ROADT-84);g.lineTo(gx+16,ROADB-84);g.lineTo(gx+16,ROADB+4);g.lineTo(gx-2,ROADT);g.closePath();g.fill();}}

 for(let k=0;k<2;k++){const sp=2.2+k*0.9,u=((t*sp+k*400)%(W+300)),x=u-150,yy=ROADT-26-k*30+Math.sin(t*0.05+k)*3;fcar(g,x,yy,1,k?'#ff5a8a':'#e9eef5',1.6);}}
function tmDrawEnt(g,e,t){const sx=e.x-P.dist+PX;if(sx<-140||sx>W+40)return;
 if(e.k==='item'){if(typeof itemDraw==='function')itemDraw(g,sx,e.y,t,TM.view);else amber(g,sx,e.y,t);}else if(e.k==='rex')trex(g,sx,e.y,e.ph,e.bite);else if(typeof ERA_ENT!=='undefined'&&ERA_ENT[e.k])ERA_ENT[e.k](g,e,sx,t);}
function tmDraw(g){const t=G.t,v=TM.view;lights=[];
 if(TM.fx&&TM.fx.tun){tmTunnel(g,TM.fx,t);tmTop(g);return;}
 let ox=0,oy=0;if(G.shake>0){ox=rnd(-1.5,1.5);oy=rnd(-1.5,1.5);}g.save();g.translate(ox,oy);
 if(v==='past')pastBG(g,t);else if(v==='future')futBG(g,t);else if(typeof ERA_BG!=='undefined'&&ERA_BG[v])ERA_BG[v](g,t);
 if(v!=='past'&&typeof portalBack==='function')portalBack(g,t);
 const list=TM.ents.map(e=>({y:e.y,e:e}));list.push({y:P.y+0.01,e:null});list.sort((a,b)=>a.y-b.y);
 for(const it of list){if(!it.e)drawPlayer(g,t);else tmDrawEnt(g,it.e,t);}
 drawParts(g,true);if(v==='future')futFG(g,t);if(v!=='past'&&typeof portalFront==='function')portalFront(g,t);if(v==='ww2')darkness(g,{time:'x',weather:'storm'});if(typeof npcUI==='function')npcUI(g,t);
 {const r=TM.rex;if(r&&r.x-P.dist+PX<12){const gap=Math.max(0,(P.dist-r.x)/TM_PXK*1000),y=r.y-40,bl=(t>>3)&1;frr(g,'rgba(120,20,10,0.85)',2,y-9,58,18,5);poly(g,bl?'#ff6b4a':'#ffb347',[[4,y],[11,y-6],[11,y+6]]);text(g,'T-REX',14,y-7,'#ffd84a',1,'left',null);text(g,Math.round(gap)+' M',14,y+1,'#ffffff',1,'left',null);}}drawBubble(g);g.restore();drawParts(g,false);tmHUD(g);tmTop(g);}
/* időalagút: évszámláló */
function tmTunnel(g,f,t){const u=clamp((f.t-120)/85,0,1),cx=W/2,cy=H/2-6;R(g,'#03030c',0,0,W,H);
 g.fillStyle=rg(g,cx,cy,4,200,[[0,'rgba(160,220,255,0.9)'],[0.25,'rgba(60,90,220,0.45)'],[1,'rgba(10,8,40,0)']]);g.fillRect(0,0,W,H);
 for(let k=0;k<7;k++){const r=((t*5+k*44)%300);g.strokeStyle='rgba(150,210,255,'+(0.5*(1-r/300)).toFixed(2)+')';g.lineWidth=1+r/90;g.beginPath();g.ellipse(cx,cy,r*1.6,r*0.8,0,0,TAU);g.stroke();}
 g.strokeStyle='rgba(220,240,255,0.55)';g.lineWidth=1;g.beginPath();for(let k=0;k<40;k++){const a=hsh(k*7)*TAU,r0=20+((t*7+hsh(k*3)*300)%260),r1=r0+20+hsh(k)*30;g.moveTo(cx+Math.cos(a)*r0*1.6,cy+Math.sin(a)*r0*0.8);g.lineTo(cx+Math.cos(a)*r1*1.6,cy+Math.sin(a)*r1*0.8);}g.stroke();
 g.save();g.translate(cx-56,cy-24+Math.sin(t*0.2)*1.5);g.scale(1,1);const o={t:t,ang:P.ang,hide:P.hide,pos:true,lightsOn:true};const rs=tmCarO(o,true);try{drawCarSide(g,0,0,0,o,null);}finally{if(rs)rs();}g.restore();
 const e=u<0.5?2*u*u:1-Math.pow(-2*u+2,2)/2,y0=TM_YR[f.from],y1=TM_YR[f.to];let yv=y0+(y1-y0)*e;if(y0<0||y1<0){const s0=Math.sign(y0)*Math.log10(Math.abs(y0)+1),s1=Math.sign(y1)*Math.log10(Math.abs(y1)+1),s=s0+(s1-s0)*e;yv=Math.sign(s)*(Math.pow(10,Math.abs(s))-1);}
 text(g,'IDŐUTAZÁS',cx,30,'#9fe8ff',1.4,'center');text(g,yearStr(u>=1?y1:yv),cx,H-62,'#ffffff',2.6,'center');text(g,'CÉL: '+TM_NAME[f.to],cx,H-32,'#ffd84a',1.2,'center');}
/* képernyő teteje: KRONO panel, felirat, villanás */
function tmTop(g){const t=G.t,f=TM.fx,show=TM.era!=='now'||tmCan();TM.panelR=null;
 if(show&&G.state==='play'&&!MG&&(P.sub==='drive'||f)){
  /* a bal oldali gombsor (#ctlrow) ne takarja: ha a panel helyén van, mellé csúszik (a helyét félmásodpercenként nézi) */
  if(G.t%30===0||TM.colR===undefined){const e=document.getElementById('ctlrow');TM.colR=null;if(e&&e.offsetParent!==null){const c=cv.getBoundingClientRect(),r=e.getBoundingClientRect();if(r.width&&c.width)TM.colR=[(r.left-c.left)/c.width*W,(r.top-c.top)/c.height*H,(r.right-c.left)/c.width*W,(r.bottom-c.top)/c.height*H];}}
  const cr=TM.colR,x=cr&&cr[1]<150&&cr[3]>120&&cr[0]<106?Math.ceil(cr[2])+3:4,y=120,w=102,h=30,rdy=tmReady(),arm=TM.era!=='now'||TM.armed,lv=f?1:rdy?TM.hold/TM_HOLD:(TM.fuel|0)/TM_NEED,on=!f&&arm&&rdy&&P.kmh>=TM_V-0.3;
  frr(g,UI_BG,x,y,w,h,7);g.strokeStyle=arm?'rgba(110,225,255,'+(0.5+0.4*Math.sin(t*0.1))+')':'rgba(255,255,255,0.2)';g.lineWidth=0.8;rrect(g,x,y,w,h,7);g.stroke();
  text(g,'KRONO',x+6,y+4,arm?'#7fe8ff':'#8a96a6',1,'left',null);text(g,on?fmt(Math.max(0,(TM_HOLD-TM.hold)/60),1)+' MP':!rdy&&!f?'ÜZ. '+(TM.fuel|0)+'/'+TM_NEED:arm?'ÉLES':'KI',x+w-6,y+4,on?'#ffffff':!rdy&&!f?'#ffb347':arm?'#7cff9c':'#ffb347',1,'right',null);
  text(g,arm?'CÉL: '+TM_TGT[nextOf(TM.era)]:'KOPPINTS IDE!',x+6,y+13,arm?'#ffd84a':'#ffb347',1,'left',null);
  frr(g,'#1b2130',x+6,y+23,w-12,4,2);if(lv>0)frr(g,lv>0.99?'#ffffff':!rdy?'#ff9a3a':lg(g,x+6,0,x+w-6,0,[[0,'#2f8fd8'],[1,'#9fe8ff']]),x+6,y+23,(w-12)*Math.min(1,lv),4,2);
  TM.panelR=[x,y,w,h];}
 if(TM.ban>0&&TM.era!=='now'&&!(f&&f.tun)){const a=Math.min(1,TM.ban/40,(260-TM.ban)/30);if(a>0){g.globalAlpha=a;frr(g,UI_BG,W/2-130,104,260,38,7);
  const E=ERA[TM.era];text(g,E.nm,W/2,110,E.col,1.6,'center');text(g,E.sub,W/2,128,'#ffffff',1,'center');g.globalAlpha=1;}}
 if(f&&f.white>0){R(g,'rgba(235,248,255,'+f.white.toFixed(3)+')',0,0,W,H);}
 if(f&&f.t>205&&f.t<235){const k=f.t-205;if(k%6<3){g.strokeStyle='rgba(220,245,255,0.95)';g.lineWidth=1.4;g.beginPath();for(let b=0;b<2;b++){let x=PX+20+b*60+rnd(-10,10),y=0;g.moveTo(x,y);while(y<P.y-30){y+=rnd(8,16);x+=rnd(-8,8);g.lineTo(x,y);}}g.stroke();}}}
/* korszak HUD (egyszerűbb műszerfal, képbe rajzolva) */
function tmHUD(g){if(!TM.hc||TM.hc.sc!==SC){const [c,x]=mk(W,86,SC);TM.hc={c:c,x:x,sc:SC,t:-9};}
 if(G.t-TM.hc.t>=2||G.t<TM.hc.t||G.paused){const x=TM.hc.x,T=G.trip;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,TM.hc.c.width,TM.hc.c.height);x.setTransform(SC,0,0,SC,0,0);
  frr(x,UI_BG,3,3,112,46,10);const sp=Math.abs(P.kmh);gauge(x,26,26,19,sp,200,10);text(x,String(Math.round(sp)),26,31,sp>=TM_V-0.3?'#7fe8ff':'#ffffff',1,'center',null);gauge(x,67,27,15,P.rpm||0,7000,7,6/7);text(x,String(P.gear||'N'),67,29,'#ffd84a',1,'center',null);
  if(P.cruise){frr(x,'#123a5a',52,40,30,9,3);text(x,'T'+P.cruise,67,41,'#7fd1ff',1,'center',null);}text(x,'HP',94,9,'#8a96a6',1,'center',null);text(x,String(hpOf(T)),94,20,hpOf(T)<40?'#ff6b6b':'#cfd6df',1,'center',null);text(x,fmt(T.fuel,0)+'L',94,33,'#cfd6df',1,'center',null);
  for(let i=0;i<5;i++)text(x,'♥',W/2-17+i*7,8,i<T.mood?'#ff4d6d':'#3a404c',1,'left',null);
  const rx=W-207;frr(x,UI_BG,rx,3,204,46,10);const E=ERA[TM.era];text(x,E.hud,W-10,8,E.col,1,'right',null);
  const pr=clamp(P.dist/ERA_PX,0,1),bx=rx+7,bw=190;frr(x,'#1b212b',bx,18,bw,4,2);frr(x,E.col,bx,18,bw*pr,4,2);disc(x,'#ffd84a',bx+bw*pr,20,2.2);
  text(x,fmt(Math.max(0,P.dist/TM_PXK),2)+' / '+ERA_KM+' KM',rx+7,26,'#ffffff',1,'left',null);text(x,fmt(T.money)+' FT',W-10,26,T.money<0?'#ff8a8a':'#b7ffcf',1,'right',null);
  text(x,!tmReady()?(E.it+': '+(TM.fuel|0)+'/'+TM_NEED).toUpperCase():'88 KM/H 5 MP: '+TM_TGT[nextOf(TM.era)],rx+7,38,tmReady()?'#7cff9c':'#ffb347',1,'left',null);
  if(G.msg){let yy=58;for(const ln of wrapTxt(G.msg.txt,W-8)){const s=ln.toUpperCase(),w=textW(s)+10;frr(x,UI_PILL,W/2-w/2,yy-2,w,12,5);text(x,s,W/2,yy,G.msg.col,1,'center',null);yy+=13;}}
  TM.hc.t=G.t;}
 g.drawImage(TM.hc.c,0,0,W,86);}
