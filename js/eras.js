'use strict';
/* =========================================================
   IDŐSÍKOK (a time.js kiegészítése): kőkorszak, vadnyugat 1888, 1944, 1975, filmváros 1995, nanokor 2500.
   Mindegyikben: égbolt (ERA_SKY, egyszer megrajzolva), 3 réteg layerTiles-szal (ERA_BG), saját feladat (ERA_SETUP / ERA_LOGIC),
   saját szereplők (ERA_ENT) és az időüzemanyag rajza (itemDraw). A filmcímek és a feliratok kitaláltak.
   ========================================================= */
function ridge(x,o,col,base,amp,f1,f2,seed){x.fillStyle=col;x.beginPath();x.moveTo(0,ROADT);for(let px=0;px<=W+6;px+=6)x.lineTo(px,base-amp*(0.6+0.4*Math.sin((px+o)*f1+seed))-amp*0.5*Math.sin((px+o)*f2+seed*2));x.lineTo(W+6,ROADT);x.closePath();x.fill();}
function slots(dd,f,sl,fn){const o=dd*f;for(let i=Math.floor(o/sl)-1;i<Math.floor((o+W)/sl)+2;i++)fn(i*sl-o,i);}
/* közeli sáv + út + alsó sáv egy csempében (a képtár 8 csempés: idősíkonként legfeljebb 3 réteg) */
function eraGround(x,dd,c){R(x,c.band,0,ROADT-12,W+2,12);
 if(c.deco)slots(dd,1,30,(px,i)=>c.deco(x,px,hsh(i*7+c.seed),i));
 x.fillStyle=lg(x,0,ROADT,0,ROADB,[[0,c.road[0]],[0.5,c.road[1]],[1,c.road[2]]]);x.fillRect(0,ROADT,W+2,ROADB-ROADT);
 if(c.mark==='ruts')for(const ly of LANE){R(x,'rgba(0,0,0,0.16)',0,ly-3,W+2,2.4);R(x,'rgba(0,0,0,0.1)',0,ly+1,W+2,1.4);}
 else if(c.mark==='cobble'){for(let r=0;r<10;r++)slots(dd,1,8,(px,i)=>frr(x,'rgba(0,0,0,0.16)',px+(r%2)*4,ROADT+3+r*6.6,7,5.6,1.5));}
 else if(c.mark==='dash'||c.mark==='hex'){R(x,c.line,0,ROADT+4,W+2,0.9);R(x,c.line,0,ROADB-4,W+2,0.9);slots(dd,1,26,px=>{R(x,c.line,px,221.6,13,0.9);R(x,c.line,px,241.6,13,0.9);});
  if(c.mark==='hex'){x.strokeStyle='rgba(90,200,230,0.28)';x.lineWidth=0.6;x.beginPath();for(let r=0;r<6;r++)slots(dd,1,18,px=>{const y=ROADT+7+r*11,ox=px+(r%2)*9;x.moveTo(ox,y);x.lineTo(ox+5,y-4);x.lineTo(ox+13,y-4);x.lineTo(ox+18,y);});x.stroke();}}
 slots(dd,1,9,(px,i)=>{const h=hsh(i*13+c.seed);if(h<0.4)ell(x,c.speck[(h*10|0)%c.speck.length],px,ROADT+6+hsh(i*3)*(ROADB-ROADT-10),1+h*2,0.7+h);});
 R(x,c.bottom,0,ROADB,W+2,H-ROADB);if(c.bdeco)slots(dd,1,16,(px,i)=>c.bdeco(x,px,hsh(i+c.seed)));}
function tuft(x,px,b,col){x.strokeStyle=col;x.lineWidth=1;x.beginPath();for(let k=-2;k<=2;k++){x.moveTo(px,b);x.lineTo(px+k*2,b-4-Math.abs(k)%2*2);}x.stroke();}

/* ---------------- égboltok (időkor szerint egyszer megrajzolva) ---------------- */
const ERA_SKY={
 stone:x=>{x.fillStyle=lg(x,0,0,0,ROADT,[[0,'#7fa8cc'],[0.6,'#c8dcea'],[1,'#eef2f0']]);x.fillRect(0,0,W,ROADT);x.fillStyle=rg(x,120,70,4,50,[[0,'rgba(255,252,235,0.95)'],[1,'rgba(255,250,230,0)']]);x.fillRect(70,20,100,100);
  for(let i=0;i<6;i++)ell(x,'rgba(255,255,255,0.55)',hsh(i*5)*W,24+hsh(i*9)*50,26+hsh(i)*24,5);},
 west:x=>{x.fillStyle=lg(x,0,0,0,ROADT,[[0,'#5fa8e0'],[0.62,'#f2d9a0'],[1,'#ffcf86']]);x.fillRect(0,0,W,ROADT);x.fillStyle=rg(x,390,110,8,70,[[0,'rgba(255,248,210,1)'],[0.3,'rgba(255,230,160,0.6)'],[1,'rgba(255,220,150,0)']]);x.fillRect(320,40,140,140);disc(x,'#fff4d0',390,110,16);},
 ww2:x=>{x.fillStyle=lg(x,0,0,0,ROADT,[[0,'#060a1a'],[0.6,'#141c34'],[1,'#2c3550']]);x.fillRect(0,0,W,ROADT);for(let i=0;i<60;i++)R(x,'rgba(255,255,255,'+(0.25+hsh(i*7)*0.6).toFixed(2)+')',hsh(i*3)*W,hsh(i*11)*ROADT*0.6,1,1);
  disc(x,'#f4eed0',380,40,11);disc(x,'#0f1528',385,37,10);},
 s70:x=>{x.fillStyle=lg(x,0,0,0,ROADT,[[0,'#3fb0c8'],[0.55,'#f6c27c'],[1,'#ff9a5a']]);x.fillRect(0,0,W,ROADT);disc(x,'#ffe27a',120,110,30);for(let k=0;k<5;k++)R(x,'#f6a86a',88,116+k*5,64,1.6+k*0.5);},
 s90:x=>{x.fillStyle=lg(x,0,0,0,ROADT,[[0,'#3a9ae8'],[0.6,'#9fd0f8'],[1,'#e8f4ff']]);x.fillRect(0,0,W,ROADT);for(let i=0;i<5;i++){const cx=hsh(i*7)*W,cy=20+hsh(i*3)*40;ell(x,'#ffffff',cx,cy,22,6);ell(x,'#ffffff',cx+12,cy-4,12,6);}},
 nano:x=>{x.fillStyle=lg(x,0,0,0,ROADT,[[0,'#d8eefc'],[0.55,'#f4fbff'],[1,'#c4ecef']]);x.fillRect(0,0,W,ROADT);
  for(let i=0;i<5;i++){const cx=40+i*100+hsh(i)*30,cy=30+hsh(i*5)*50,w=18+hsh(i*3)*20;x.fillStyle='#9aa8b4';x.beginPath();x.moveTo(cx-w,cy);x.lineTo(cx+w,cy);x.lineTo(cx,cy+w*0.9);x.closePath();x.fill();ell(x,'#7fd8a0',cx,cy,w,3.5);disc(x,'#4fbf7a',cx-4,cy-5,4);R(x,'rgba(110,220,255,0.6)',cx-w,cy+1,w*2,0.8);}
  for(let i=0;i<40;i++)R(x,'rgba(120,210,240,0.6)',hsh(i*13)*W,hsh(i*17)*ROADT*0.8,1,1);}};

/* ---------------- kőkorszak ---------------- */
function mammoth(g,x,b,ph,s){g.save();g.translate(x,b);g.scale(s,s);const c='#6b4a2e',d='#4e3420';
 for(const [lx,o] of [[-14,0],[10,Math.PI]]){const sw=Math.sin(ph+o)*3;frr(g,d,lx-4+sw,-16,8,16,3);}
 ell(g,c,0,-28,26,17);ell(g,'#7d5636',-4,-37,20,8);ell(g,c,22,-34,11,11);ell(g,'#7d5636',20,-42,7,4);
 g.strokeStyle=c;g.lineWidth=4.5;g.lineCap='round';g.beginPath();g.moveTo(30,-30);g.quadraticCurveTo(36,-14,32,-4+Math.sin(ph)*1.5);g.stroke();
 g.strokeStyle='#f3ecd8';g.lineWidth=2.4;g.beginPath();g.moveTo(26,-24);g.quadraticCurveTo(42,-18,39,-31);g.stroke();disc(g,'#1a1a1a',25,-37,1);
 for(const [lx,o] of [[-10,Math.PI],[14,0]]){const sw=Math.sin(ph+o)*3;frr(g,c,lx-4.4+sw,-18,8.8,18,3);}
 g.strokeStyle=d;g.lineWidth=1;g.beginPath();for(let k=0;k<7;k++){g.moveTo(-22+k*7,-14);g.lineTo(-23+k*7,-9);}g.stroke();g.restore();}
function cave(x,px,b){ell(x,'#7c7a78',px,b-6,22,16);ell(x,'#8e8c88',px-6,b-12,12,7);x.fillStyle='#1c1612';x.beginPath();x.moveTo(px-8,b);x.quadraticCurveTo(px,b-18,px+8,b);x.fill();
 x.fillStyle=rg(x,px,b-4,1,12,[[0,'rgba(255,170,60,0.8)'],[1,'rgba(255,120,30,0)']]);x.fillRect(px-12,b-16,24,16);poly(x,'#ffb02e',[[px-3,b],[px,b-7],[px+3,b]]);}
function boneHut(x,px,b){x.fillStyle='#8a6a48';x.beginPath();x.arc(px,b,13,Math.PI,TAU);x.fill();x.strokeStyle='#f1ead6';x.lineWidth=1.4;for(const k of [-8,0,8]){x.beginPath();x.arc(px+k,b,6,Math.PI*1.1,Math.PI*1.9);x.stroke();}R(x,'#2a1c12',px-3,b-7,6,7);}
function caveman(x,px,b,t){disc(x,'#5a3a1e',px,b-21,3.4);disc(x,'#e2b088',px+0.6,b-19.6,2.6);x.fillStyle='#8a5a2e';x.beginPath();x.moveTo(px-4,b-16);x.lineTo(px+4,b-16);x.lineTo(px+5,b-7);x.lineTo(px-5,b-7);x.closePath();x.fill();
 line(x,'#e2b088',px-2,b-7,px-2.5,b,1.6);line(x,'#e2b088',px+2,b-7,px+2.5,b,1.6);line(x,'#e2b088',px+3.5,b-15,px+7,b-21,1.4);line(x,'#e2b088',px-3.5,b-15,px-6,b-10,1.4);}
function campfire(x,px,b){for(let k=0;k<5;k++)ell(x,'#6a6460',px-6+k*3,b-1,1.8,1.4);x.fillStyle=rg(x,px,b-4,1,10,[[0,'rgba(255,180,60,0.7)'],[1,'rgba(255,120,30,0)']]);x.fillRect(px-10,b-14,20,14);poly(x,'#ff7a1a',[[px-4,b-1],[px,b-10],[px+4,b-1]]);poly(x,'#ffd84a',[[px-2,b-1],[px,b-6],[px+2,b-1]]);}
function stoneBG(g,t){const d=P.dist;tmSky(g,'stone');
 layerTiles(g,'tmSf',0.05,d,ROADT-150,150,(x,dd)=>{slots(dd,0.05,150,(px,i)=>{const h=hsh(i*29+3),ph=60+h*80;x.fillStyle=h>0.5?'#7d8fa8':'#8d9fb6';x.beginPath();x.moveTo(px-110,ROADT);x.lineTo(px,ROADT-ph);x.lineTo(px+110,ROADT);x.closePath();x.fill();
   x.fillStyle='#f4f8fb';x.beginPath();x.moveTo(px,ROADT-ph);x.lineTo(px-ph*0.33,ROADT-ph*0.6);x.lineTo(px-8,ROADT-ph*0.7);x.lineTo(px+4,ROADT-ph*0.58);x.lineTo(px+ph*0.33,ROADT-ph*0.6);x.closePath();x.fill();});
  x.fillStyle='rgba(235,242,248,0.4)';x.fillRect(0,ROADT-40,W+2,40);});
 {const o=d*0.38,sl=620;for(let i=Math.floor(o/sl)-1;i<Math.floor((o+W)/sl)+2;i++){const px=i*sl-o+200,h=hsh(i*41+5);if(px<-90||px>W+90)continue;mammoth(g,px,ROADT-15,t*0.05+i,0.5+h*0.18);mammoth(g,px+46,ROADT-16,t*0.05+i+1.7,0.42);}}
 layerTiles(g,'tmSm',0.25,d,ROADT-100,100,(x,dd)=>{ridge(x,dd*0.25,'#5b7a4e',ROADT-22,8,0.012,0.03,1);slots(dd,0.25,40,(px,i)=>{const h=hsh(i*11+4);
   if(h<0.12)cave(x,px,ROADT-16);else if(h<0.2)boneHut(x,px,ROADT-16);else if(h<0.75)pine(x,px-7,ROADT-16,24+h*26,h>0.62);});});
 layerTiles(g,'tmSg',1,d,ROADT-34,H-ROADT+34,(x,dd)=>eraGround(x,dd,{seed:3,band:'#7d9a5e',road:['#857257','#9a8566','#7d6a50'],mark:'ruts',speck:['#6a5a44','#b0a088'],bottom:'#6f8f52',
  deco:(x,px,h)=>{if(h<0.07)caveman(x,px,ROADT-2);else if(h<0.13)campfire(x,px,ROADT-2);else if(h<0.2){ell(x,'#8a8a86',px,ROADT-3,6,4);}else if(h<0.55)tuft(x,px,ROADT-1,'#4f7a3a');},bdeco:(x,px,h)=>{if(h<0.6)tuft(x,px,H,'#5a8a44');}}));}
function stoneSetup(){const x=1.05*TM_PXK;TM.herd={k:'herd',x:x,y:ROADT-30,st:0,t:0,dur:480};TM.ents.push(TM.herd);TM.ents.push({k:'tablet',x:x-900,y:ROADT-3});TM.ents=TM.ents.filter(e=>e.k!=='item'||Math.abs(e.x-x)>300);}
function stoneLogic(t){const h=TM.herd,fr=P.dist+112;if(!h)return;
 if(h.st===0&&fr>h.x-900){h.st=1;h.t=0;flash('Mamutcsorda kel át az úton! Állj meg előttük, és várd meg őket!','#ffcf33',320);say('Mamutok! Óriásiak!','petra');tone(140,0.8,'sawtooth',0.06,0,40);}
 if(h.st===1){h.t++;h.y=lerp(ROADT-30,ROADB+60,h.t/h.dur);if(h.t%90===1)tone(110+rnd(0,40),0.6,'sawtooth',0.05,0,60);
  if(fr>h.x-2&&P.dist<h.x+120){if(P.kmh>6)tmBump(6,'Nekimentél a mamutcsordának! Várd meg, amíg átkelnek.','f');P.kmh=0;P.cruise=0;P.dist=h.x-2-112;}
  if(h.t>=h.dur){h.st=2;flash('Átkelt a csorda, mehetsz tovább!','#7cff7c',200);}}}
function drawHerd(g,e,sx,t){if(e.st===2)return;const u=e.st===1?e.t/e.dur:0;for(let k=0;k<3;k++){const y=e.st===1?lerp(ROADT-30,ROADB+60,u)-k*26+26:ROADT-26-k*4,x=sx+34+k*28;if(y<ROADT-40||y>H+50)continue;mammoth(g,x,y,t*0.06+k,0.85);}}
function drawTablet(g,e,sx){frr(g,'#8a8682',sx-12,e.y-30,26,22,4);text(g,'MAMUTOK!',sx+1,e.y-24,'#3a2a1a',0.7,'center',null);line(g,'#6b4a2b',sx+1,e.y-8,sx+1,e.y,2);}

/* ---------------- vadnyugat, 1888 ---------------- */
function saguaro(x,px,b,h){frr(x,'#4f8a3e',px-2.5,b-h,5,h,2.5);frr(x,'#4f8a3e',px-9,b-h*0.6,4,h*0.3,2);frr(x,'#4f8a3e',px-9,b-h*0.45,7,3,1.5);frr(x,'#4f8a3e',px+5,b-h*0.75,4,h*0.35,2);frr(x,'#4f8a3e',px+2,b-h*0.5,7,3,1.5);R(x,'rgba(255,255,255,0.15)',px-1.5,b-h+2,1,h-4);}
const WEST_N=['SZALON','SERIFF','BANK','PATKOLÓ','POSTA','HOTEL','BOLT'];
function westHouse(x,px,b,i){const c=['#a7744a','#b98a5a','#8f6040','#c49a6a'][(i%4+4)%4],w=40,nm=WEST_N[(i%7+7)%7];frr(x,c,px,b-34,w,34,0.5);frr(x,shade(c,0.85),px+4,b-44,w-8,12,0.5);
 frr(x,'#f2e2c0',px+6,b-42,w-12,7,1);text(x,nm,px+w/2,b-41,'#5a2a12',0.6,'center',null);R(x,'#6b4a2b',px-2,b-20,w+4,2.4);for(const k of [0,w-2])R(x,'#6b4a2b',px+k,b-18,2,18);
 R(x,'#2a1c12',px+w/2-4,b-15,8,15);frr(x,'#3a3020',px+5,b-30,8,7,0.5);frr(x,'#3a3020',px+w-13,b-30,8,7,0.5);}
function westBG(g,t){const d=P.dist;tmSky(g,'west');
 layerTiles(g,'tmWf',0.05,d,ROADT-120,120,(x,dd)=>{slots(dd,0.05,190,(px,i)=>{const h=hsh(i*17+2),ph=34+h*50,w=50+h*40;x.fillStyle='#b5603a';x.beginPath();x.moveTo(px-w-20,ROADT);x.lineTo(px-w,ROADT-ph);x.lineTo(px+w,ROADT-ph);x.lineTo(px+w+20,ROADT);x.closePath();x.fill();R(x,'#d07a4a',px-w,ROADT-ph,w*2,4);R(x,'rgba(0,0,0,0.12)',px,ROADT-ph+4,w,ph-4);});
  x.fillStyle='rgba(255,220,170,0.35)';x.fillRect(0,ROADT-30,W+2,30);});
 {const per=1500,u=t%per;if(u<420){const tx=W+60-u*1.4,ty=ROADT-30;R(g,'#5a4030',0,ty+1,W,1);frr(g,'#2a2a2e',tx,ty-12,30,12,2);frr(g,'#2a2a2e',tx+20,ty-18,10,8,1);frr(g,'#2a2a2e',tx+3,ty-17,4,6,1);disc(g,'#c9a030',tx+2,ty-8,2);
   for(let k=0;k<3;k++)frr(g,['#8a3a2a','#6a4a2a','#8a3a2a'][k],tx+33+k*28,ty-11,26,10,1.5);for(let k=0;k<5;k++){const a=((t*0.8+k*14)%70)/70;disc(g,'rgba(230,230,230,'+(0.6*(1-a)).toFixed(2)+')',tx+5+a*30,ty-20-a*22,2+a*6);}}}
 layerTiles(g,'tmWm',0.25,d,ROADT-100,100,(x,dd)=>{ridge(x,dd*0.25,'#d9b37a',ROADT-16,6,0.01,0.04,2);slots(dd,0.25,46,(px,i)=>{const h=hsh(i*19+6);
   if(h<0.3)westHouse(x,px,ROADT-14,i);else if(h<0.36){line(x,'#6b4a2b',px,ROADT-14,px-6,ROADT-50,1.6);line(x,'#6b4a2b',px+12,ROADT-14,px+18,ROADT-50,1.6);frr(x,'#8a6a48',px-10,ROADT-62,32,14,2);}else if(h<0.7)saguaro(x,px,ROADT-14,18+h*24);});});
 layerTiles(g,'tmWg',1,d,ROADT-34,H-ROADT+34,(x,dd)=>eraGround(x,dd,{seed:5,band:'#d4b27a',road:['#c09768','#cfa774','#b88e60'],mark:'ruts',speck:['#a88456','#e2c49a'],bottom:'#d8b47c',
  deco:(x,px,h)=>{if(h<0.08){ell(x,'#efe6cf',px,ROADT-3,4,2.4);line(x,'#efe6cf',px-4,ROADT-4,px-7,ROADT-7,1);line(x,'#efe6cf',px+4,ROADT-4,px+7,ROADT-7,1);}else if(h<0.2)saguaro(x,px,ROADT-1,8+h*20);else if(h<0.28){frr(x,'#7a5432',px-4,ROADT-10,8,10,2);R(x,'#4a3020',px-4,ROADT-7,8,1);}else if(h<0.4)R(x,'#8a6a48',px,ROADT-9,2,9);},
  bdeco:(x,px,h)=>{if(h<0.3)tuft(x,px,H,'#a8944a');}}));}
function westLogic(t){if(TM.dynCD>0)TM.dynCD--;else if(P.dist<ERA_PX-900){TM.ents.push({k:'weed',x:P.dist+W+rnd(40,200),y:rnd(ROADT+8,ROADB-6),vy:pick([-1,1])*rnd(0.2,0.45),vx:-rnd(0.4,1.4),ph:0,hit:0});TM.dynCD=rnd(70,160)|0;}
 for(const e of TM.ents){if(e.k!=='weed')continue;e.x+=e.vx;e.y+=e.vy;e.ph+=0.25+P.kmh*0.003;if(e.y<ROADT+6||e.y>ROADB-4)e.vy=-e.vy;
  if(!e.hit&&Math.abs(e.y-P.y)<7&&e.x+8>P.dist+4&&e.x-8<P.dist+112){e.hit=1;e.vx=P.kmh*KPX*1.1;e.vy=-2;tmBump(2,TM.flags.weed?'Ördögszekér!':'Elütöttél egy ördögszekeret! Kerüld ki (sávváltás)!','f');TM.flags.weed=1;}}
 TM.ents=TM.ents.filter(e=>e.k!=='weed'||e.x>P.dist-200);}
function drawWeed(g,e,sx,t){ell(g,'rgba(0,0,0,0.18)',sx,e.y,7,1.6);g.save();g.translate(sx,e.y-7);g.rotate(-e.ph);g.strokeStyle='#a0804a';g.lineWidth=0.9;g.beginPath();for(let k=0;k<7;k++){const a=k*0.9;g.moveTo(Math.cos(a)*7,Math.sin(a)*7);g.quadraticCurveTo(0,0,Math.cos(a+2.4)*7,Math.sin(a+2.4)*7);}g.stroke();g.strokeStyle='#7a5a30';g.beginPath();g.arc(0,0,6.5,0,TAU);g.stroke();g.restore();}

/* ---------------- 1944: elsötétítés (nincs fegyver és jelkép) ---------------- */
function ruin(x,px,b,w,h,i){x.fillStyle='#463834';x.beginPath();x.moveTo(px,b);x.lineTo(px,b-h);for(let k=1;k<=6;k++)x.lineTo(px+w*k/6,b-h+(hsh(i*7+k)*h*0.45));x.lineTo(px+w,b);x.closePath();x.fill();
 for(let yy=b-h+10;yy<b-6;yy+=9)for(let xx=px+4;xx<px+w-6;xx+=8)if(hsh(i*31+xx+yy*3)>0.55)R(x,'#1a1418',xx,yy,4,5);}
function armyTruck(x,px,b){frr(x,'#4a5230',px,b-16,46,10,1);x.fillStyle='#5a6238';x.beginPath();x.moveTo(px+2,b-16);x.quadraticCurveTo(px+16,b-34,px+32,b-16);x.closePath();x.fill();frr(x,'#4a5230',px+34,b-24,14,14,2);R(x,'#2a3040',px+38,b-22,7,5);for(const wx of [px+8,px+38])disc(x,'#1a1a1a',wx,b-5,5);}
function ww2BG(g,t){const d=P.dist;tmSky(g,'ww2');
 for(let k=0;k<3;k++){const bx=60+k*170-((d*0.05)%170),a=-Math.PI/2+Math.sin(t*0.008+k*2)*0.5,L=220;g.fillStyle='rgba(220,230,255,0.10)';g.beginPath();g.moveTo(bx-2,ROADT-20);g.lineTo(bx+Math.cos(a-0.05)*L,ROADT-20+Math.sin(a-0.05)*L);g.lineTo(bx+Math.cos(a+0.05)*L,ROADT-20+Math.sin(a+0.05)*L);g.lineTo(bx+2,ROADT-20);g.closePath();g.fill();}
 layerTiles(g,'tmXf',0.05,d,ROADT-140,140,(x,dd)=>{slots(dd,0.05,30,(px,i)=>{const h=hsh(i*13+1),hh=30+h*70;x.fillStyle='#1b2236';x.fillRect(px,ROADT-hh,28,hh);if(h>0.6){x.beginPath();x.moveTo(px,ROADT-hh);x.lineTo(px+14,ROADT-hh-16);x.lineTo(px+28,ROADT-hh);x.fill();}if(h<0.2){x.fillStyle='#141a2a';x.fillRect(px+18,ROADT-hh-12,4,12);}});});
 layerTiles(g,'tmXm',0.25,d,ROADT-100,100,(x,dd)=>{slots(dd,0.25,60,(px,i)=>{const h=hsh(i*23+8);if(h<0.45)ruin(x,px,ROADT-12,44,30+h*60,i);else if(h<0.6)armyTruck(x,px,ROADT-12);
   else if(h<0.7){frr(x,'#2a3040',px+4,ROADT-44,30,12,1);text(x,'ÓVÓHELY',px+19,ROADT-41,'#e8e0c0',0.6,'center',null);line(x,'#3a3a40',px+19,ROADT-32,px+19,ROADT-12,1.4);}
   for(let k=0;k<4;k++)ell(x,'#6a5e46',px+30+k*6,ROADT-14,3.4,2.4);});});
 layerTiles(g,'tmXg',1,d,ROADT-34,H-ROADT+34,(x,dd)=>eraGround(x,dd,{seed:7,band:'#3b3d42',road:['#3a3c44','#45484f','#36383f'],mark:'cobble',speck:['#2a2c30','#5a5c62'],bottom:'#2e3036',
  deco:(x,px,h)=>{if(h<0.25){ell(x,'#55504a',px,ROADT-3,5,3);ell(x,'#47423e',px+5,ROADT-2,4,2.4);}else if(h<0.32){line(x,'#2a2a30',px,ROADT-1,px,ROADT-30,1.6);R(x,'#2a2a30',px-3,ROADT-32,7,2);}}}));}
function ww2Setup(){for(const km of [0.5,0.95,1.4])TM.ents.push({k:'beam',x0:km*TM_PXK,x:km*TM_PXK,y:ROADT+2,ph:km*3,cd:0});}
function ww2Logic(t){if(!TM.flags.lt&&P.lightMode>=2){TM.flags.lt=1;flash('Elsötétítés! Kapcsold le a fényszórót (L / világítás gomb)!','#ffcf33',300);}
 for(const e of TM.ents){if(e.k!=='beam')continue;e.x=e.x0+Math.sin(t*0.012+e.ph)*170;if(e.cd>0)e.cd--;
  if(Math.abs(e.x-(P.dist+56))<44&&P.lightMode>=2&&e.cd<=0){e.cd=200;if(TM.fuel>0){TM.fuel--;flash('A fényszóród elárult! Elvesztettél egy benzinkannát ('+TM.fuel+'/'+TM_NEED+'). Lámpát le (L)!','#ff8a5a',300);}else flash('Lámpát le (L)! A fénycsóva észrevett!','#ff8a5a',240);tone(520,0.4,'square',0.05);tone(440,0.4,'square',0.05,0.4);say('Apa, a lámpát!','anya');}}}
function drawBeam(g,e,sx,t){g.fillStyle='rgba(230,236,255,0.10)';g.beginPath();g.moveTo(sx-30,ROADT-200);g.lineTo(sx+30,ROADT-200);g.lineTo(sx+40,ROADB-6);g.lineTo(sx-40,ROADB-6);g.closePath();g.fill();
 g.fillStyle=rg(g,sx,(ROADT+ROADB)/2,4,46,[[0,'rgba(240,244,255,0.42)'],[1,'rgba(240,244,255,0)']]);g.fillRect(sx-46,ROADT,92,ROADB-ROADT);}

/* ---------------- 1975: olajválság ---------------- */
function panelHouse(x,px,b,h,i){R(x,'#d8d0c0',px,b-h,40,h);for(let yy=b-h+4;yy<b-4;yy+=6)for(let xx=px+3;xx<px+37;xx+=6)R(x,hsh(i*7+xx+yy)>0.85?'#ffd890':'#6a7a8a',xx,yy,3.6,3);R(x,'rgba(0,0,0,0.12)',px+28,b-h,12,h);}
const S70_N=['BÜFÉ','DISZKÓ','TEJBÁR','PRESSZÓ','ÁFÉSZ','FODRÁSZ'];
function shop70(x,px,b,i){const c=['#e8a040','#4ab0a0','#d8603a','#f0d070','#9a70c0'][(i%5+5)%5],nm=S70_N[(i%6+6)%6];frr(x,'#efe6d0',px,b-30,46,30,1);frr(x,c,px-2,b-38,50,10,3);text(x,nm,px+23,b-36,'#ffffff',0.7,'center',null);
 R(x,'#7fb8d0',px+4,b-24,22,14);R(x,'#5a4030',px+31,b-22,10,22);if(nm==='DISZKÓ'){disc(x,'#d8dde4',px+23,b-46,5);for(let k=0;k<6;k++)R(x,'#ffffff',px+19+(k%3)*3,b-49+((k/3)|0)*3,1.4,1.4);}}
function fuelStation70(x,px,b){frr(x,'#f4f0e4',px,b-26,60,26,1);R(x,'#d83a2a',px-2,b-34,64,8);text(x,'BENZINKÚT',px+30,b-33,'#ffffff',0.6,'center',null);frr(x,'#ffd84a',px+8,b-20,44,9,1);text(x,'NINCS BENZIN',px+30,b-18,'#a01a10',0.55,'center',null);}
function lolly(x,px,b){R(x,'#6a4a2a',px-1,b-14,2,14);disc(x,'#4f9a3a',px,b-18,7);disc(x,'#6aba4a',px-2,b-20,3.6);}
function s70BG(g,t){const d=P.dist;tmSky(g,'s70');
 layerTiles(g,'tmTf',0.05,d,ROADT-120,120,(x,dd)=>{ridge(x,dd*0.05,'#8ab07a',ROADT-28,10,0.008,0.02,3);slots(dd,0.05,70,(px,i)=>{const h=hsh(i*11+2);if(h<0.7)panelHouse(x,px,ROADT-20,40+h*50,i);});});
 layerTiles(g,'tmTm',0.25,d,ROADT-100,100,(x,dd)=>{slots(dd,0.25,64,(px,i)=>{const h=hsh(i*29+3);if(h<0.12)fuelStation70(x,px,ROADT-12);else if(h<0.55)shop70(x,px,ROADT-12,i);else lolly(x,px+20,ROADT-12);});});
 layerTiles(g,'tmTg',1,d,ROADT-34,H-ROADT+34,(x,dd)=>eraGround(x,dd,{seed:9,band:'#86b05a',road:['#55565c','#5e5f65','#505157'],mark:'dash',line:'#f0e2a0',speck:['#48494e','#6a6b70'],bottom:'#7aa452',
  deco:(x,px,h)=>{if(h<0.2)lolly(x,px,ROADT-1);else if(h<0.27){R(x,'#c8c8c8',px,ROADT-14,2,14);disc(x,'#3a7ad8',px+1,ROADT-17,4);text(x,'P',px+1,ROADT-19,'#ffffff',0.6,'center',null);}},bdeco:(x,px,h)=>{if(h<0.4)tuft(x,px,H,'#5a8a3a');}}));}
function s70Logic(t){if(TM.dynCD>0)TM.dynCD--;else if(P.dist<ERA_PX-900&&TM.ents.filter(e=>e.k==='oldcar').length<3){const ln=(Math.random()*3)|0;TM.ents.push({k:'oldcar',x:P.dist+W+80,lane:ln,y:LANE[ln]+0.04,kmh:rnd(38,52),col:pick(['#e0a030','#d05a3a','#3a8a7a','#c8c0a0','#6a4a8a','#7a9a3a']),w:96,ang:0});TM.dynCD=rnd(200,380)|0;}
 for(const e of TM.ents){if(e.k!=='oldcar')continue;const px=e.kmh*KPX;e.x+=px;e.ang+=px/7.5;
  if(Math.abs(e.y-P.y)<8&&P.dist+112>e.x&&P.dist<e.x+e.w){if(P.kmh>e.kmh+3){tmBump(4,TM.flags.oc?'Koccanás!':'Nekimentél egy lassú veterán autónak! Előzd meg sávváltással!','f');TM.flags.oc=1;SFX.honk();}P.kmh=Math.min(P.kmh,e.kmh-2);P.dist=e.x-113;}}
 TM.ents=TM.ents.filter(e=>e.k!=='oldcar'||e.x>P.dist-260);}
function drawOldCar(g,e,sx,t){const c=e.col;g.save();g.translate(sx,e.y);ell(g,'rgba(0,0,0,0.25)',48,0,48,3);frr(g,c,2,-24,92,14,4);poly(g,shade(c,0.9),[[22,-24],[30,-38],[66,-38],[78,-24]]);
 poly(g,'#9fc4d8',[[26,-25],[32,-35.5],[47,-35.5],[47,-25]]);poly(g,'#9fc4d8',[[50,-25],[50,-35.5],[64,-35.5],[73,-25]]);R(g,'#e8e8e8',0,-12,96,2.4);R(g,'rgba(255,255,255,0.3)',4,-22,88,1);
 disc(g,'#fff3c4',93,-19,2.2);R(g,'#c62a35',1,-21,3,4);twheel(g,22,-7,7.5,e.ang);twheel(g,76,-7,7.5,e.ang);g.restore();}

/* ---------------- Filmváros, 1995 (kitalált filmcímek) ---------------- */
const FILMS=['A NAGY ÜLDÖZÉS','ÉJFÉLI VONAT','CSILLAGHAJÓ 3','A SZÁGULDÓ NAGYI','HOLDFÉNY-ÖBÖL','KALÓZOK ÉS KOKOSZ'];
function palm(x,px,b,h){x.strokeStyle='#7a5a3a';x.lineWidth=2.4;x.beginPath();x.moveTo(px,b);x.quadraticCurveTo(px+4,b-h*0.6,px+2,b-h);x.stroke();for(let k=0;k<6;k++){const a=-Math.PI+k*Math.PI/5;x.strokeStyle=k%2?'#2f7a3a':'#3f9a4a';x.lineWidth=2;x.beginPath();x.moveTo(px+2,b-h);x.quadraticCurveTo(px+2+Math.cos(a)*8,b-h-6,px+2+Math.cos(a)*16,b-h+5);x.stroke();}}
function stage(x,px,b,i){frr(x,'#e6d8bc',px,b-34,58,34,1);x.fillStyle='#d4c4a4';x.beginPath();x.moveTo(px,b-34);x.quadraticCurveTo(px+29,b-50,px+58,b-34);x.closePath();x.fill();text(x,String((i%9+9)%9+1),px+29,b-28,'#a04a2a',1.4,'center',null);R(x,'#7a6a5a',px+20,b-14,18,14);}
function billboard(x,px,b,i){line(x,'#6a6a70',px+8,b,px+8,b-26,1.6);line(x,'#6a6a70',px+52,b,px+52,b-26,1.6);frr(x,'#20242c',px,b-50,60,26,1);x.fillStyle=lg(x,px,0,px+60,0,[[0,['#c03a5a','#3a5ac0','#c08a2a'][(i%3+3)%3]],[1,'#20242c']]);x.fillRect(px+2,b-48,56,22);
 const nm=FILMS[(i%6+6)%6];text(x,nm.length>11?nm.slice(0,nm.lastIndexOf(' ')):nm,px+30,b-45,'#ffffff',0.55,'center',null);if(nm.length>11)text(x,nm.slice(nm.lastIndexOf(' ')+1),px+30,b-37,'#ffd84a',0.6,'center',null);}
function s90BG(g,t){const d=P.dist;tmSky(g,'s90');
 layerTiles(g,'tmNf',0.05,d,ROADT-120,120,(x,dd)=>{ridge(x,dd*0.05,'#b9a77a',ROADT-44,14,0.007,0.018,4);slots(dd,0.05,240,(px,i)=>{if(hsh(i*7)<0.6)text(x,'FILMVÁROS',px+20,ROADT-70,'#ffffff',1.5,'left',null);});ridge(x,dd*0.05,'#a8986a',ROADT-22,8,0.012,0.03,7);});
 layerTiles(g,'tmNm',0.25,d,ROADT-100,100,(x,dd)=>{slots(dd,0.25,66,(px,i)=>{const h=hsh(i*31+2);if(h<0.35)stage(x,px,ROADT-12,i);else if(h<0.6)billboard(x,px,ROADT-12,i);palm(x,px+(h<0.6?62:30),ROADT-12,34+h*20);});});
 layerTiles(g,'tmNg',1,d,ROADT-34,H-ROADT+34,(x,dd)=>eraGround(x,dd,{seed:11,band:'#a8c870',road:['#5a5c62','#64666c','#55575d'],mark:'dash',line:'#ffffff',speck:['#4e5056','#76787e'],bottom:'#9cbf68',
  deco:(x,px,h)=>{if(h<0.25)palm(x,px,ROADT-1,16+h*20);else if(h<0.33){R(x,'#c0203a',px-10,ROADT-3,24,3);}},bdeco:(x,px,h)=>{if(h<0.3)tuft(x,px,H,'#6a9a44');}}));}
function s90Setup(){const x0=1.0*TM_PXK;TM.stunt={k:'stunt',x0:x0,x1:x0+0.15*TM_PXK,y:ROADT+1,mn:999,mx:0,done:false,res:0};TM.ents.push(TM.stunt);TM.ents=TM.ents.filter(e=>e.k!=='item'||e.x<x0-300||e.x>x0+0.15*TM_PXK+200);}
function s90Logic(t){const s=TM.stunt,c=P.dist+56;if(!s)return;
 if(!TM.flags.st&&c>s.x0-900){TM.flags.st=1;flash('Kaszkadőrjelenet! A bóják között hajts 60-80 km/h-val!','#ffe066',320);say('Felvétel indul! Csend legyen!','anya');}
 if(!s.done&&c>=s.x0&&c<=s.x1){s.mn=Math.min(s.mn,P.kmh);s.mx=Math.max(s.mx,P.kmh);if(!s.on){s.on=1;tone(1000,0.08,'square',0.05);}}
 if(!s.done&&c>s.x1){s.done=true;if(s.mn>=59.5&&s.mx<=80.5){s.res=1;TM.fuel=(TM.fuel|0)+1;book(20000,'income','Kaszkadőr gázsi (Filmváros)');SFX.cash();flash('Tökéletes jelenet, egy felvétel! Gázsi 20 000 Ft + 1 filmtekercs ('+TM.fuel+'/'+TM_NEED+')','#7cff9c',320);say('Apa filmsztár lett!','anna');}
  else{s.res=2;flash('Vágás! '+(s.mx>80.5?'Túl gyors':'Túl lassú')+' volt ('+Math.round(s.mn)+'-'+Math.round(s.mx)+' km/h). Most nem lett tekercs.','#ffb347',300);}}}
function drawStunt(g,e,sx,t){const sx1=e.x1-P.dist+PX;for(const x of [sx,sx1])for(const y of [ROADT+4,ROADB-2]){poly(g,'#ff7a1a',[[x-3,y],[x,y-8],[x+3,y]]);R(g,'#ffffff',x-1.8,y-4.5,3.6,1);}
 const cx=sx+60;line(g,'#3a3a40',cx,ROADT-2,cx,ROADT-46,2);line(g,'#3a3a40',cx,ROADT-46,cx+40,ROADT-60,1.6);frr(g,'#1a1c20',cx+36,ROADT-66,14,9,1.5);disc(g,'#5a6a7a',cx+50,ROADT-62,2.4);
 frr(g,'#1a1a1a',sx-30,ROADT-34,26,14,1);for(let k=0;k<4;k++)R(g,'#ffffff',sx-28+k*6,ROADT-34,3,3);text(g,'FELVÉTEL',sx-17,ROADT-27,'#ffffff',0.5,'center',null);line(g,'#6b4a2b',sx-17,ROADT-20,sx-17,ROADT-2,1.4);
 if(e.on&&!e.done&&(t>>3)&1)disc(g,'#ff3a3a',cx+43,ROADT-68,1.6);}

/* ---------------- nanokor, 2500 ---------------- */
function crystal(x,px,b,h,c){x.fillStyle=c;x.beginPath();x.moveTo(px-6,b);x.lineTo(px-3,b-h);x.lineTo(px,b-h-8);x.lineTo(px+3,b-h);x.lineTo(px+6,b);x.closePath();x.fill();R(x,'rgba(255,255,255,0.5)',px-1,b-h,1,h);}
function hexTower(x,px,b,h,i){x.fillStyle=lg(x,px,0,px+24,0,[[0,'#f4fbff'],[1,'#b9d4e0']]);x.fillRect(px,b-h,24,h);for(let yy=b-h+6;yy<b-4;yy+=8)R(x,'rgba(80,200,230,0.55)',px+2,yy,20,0.8);poly(x,'#e0f4fa',[[px-3,b-h],[px+12,b-h-10],[px+27,b-h]]);disc(x,'#5ae0ff',px+12,b-h-12,1.6);}
function nanoBG(g,t){const d=P.dist;tmSky(g,'nano');
 layerTiles(g,'tmZf',0.05,d,ROADT-160,160,(x,dd)=>{slots(dd,0.05,44,(px,i)=>{const h=hsh(i*17+5);crystal(x,px,ROADT,40+h*100,h>0.5?'rgba(140,220,240,0.55)':'rgba(190,170,240,0.5)');});});
 for(let k=0;k<24;k++){const px=((hsh(k*3)*W-t*(0.2+hsh(k)*0.4))%W+W)%W,py=40+hsh(k*7)*100+Math.sin(t*0.03+k)*6;R(g,k%3?'rgba(80,90,110,0.7)':'rgba(90,220,255,0.8)',px,py,1.4,1.4);}
 layerTiles(g,'tmZm',0.25,d,ROADT-110,110,(x,dd)=>{slots(dd,0.25,56,(px,i)=>{const h=hsh(i*23+9);if(h<0.5)hexTower(x,px,ROADT-12,40+h*60,i);else if(h<0.75){ell(x,'#a7b4c0',px+20,ROADT-60,16,4);disc(x,'#5fcf8a',px+16,ROADT-66,6);disc(x,'#7fdfa0',px+24,ROADT-64,4);R(x,'rgba(90,220,255,0.6)',px+4,ROADT-57,32,0.8);}});});
 layerTiles(g,'tmZg',1,d,ROADT-34,H-ROADT+34,(x,dd)=>eraGround(x,dd,{seed:13,band:'#e4f2f6',road:['#c4d8e2','#d2e4ec','#bcd0da'],mark:'hex',line:'rgba(60,190,230,0.8)',speck:['#a8c0cc','#e8f8ff'],bottom:'#dceef4',
  deco:(x,px,h)=>{if(h<0.2)crystal(x,px,ROADT-1,8+h*20,'rgba(120,210,240,0.7)');else if(h<0.3){disc(x,'#5fcf8a',px,ROADT-8,5);R(x,'#c4d8e2',px-1,ROADT-4,2,4);}}}));}
function nanoLogic(t){if(TM.dynCD>0)TM.dynCD--;else if(P.dist>0.25*TM_PXK&&P.dist<ERA_PX-900&&TM.ents.filter(e=>e.k==='swarm').length<2){TM.ents.push({k:'swarm',x:P.dist+W+80,y:LANE[(Math.random()*3)|0],ty:LANE[(Math.random()*3)|0],t:0,cd:0});TM.dynCD=rnd(200,360)|0;}
 for(const e of TM.ents){if(e.k!=='swarm')continue;e.t++;e.x+=0.5;if(e.t%110===0)e.ty=LANE[(Math.random()*3)|0];e.y=lerp(e.y,e.ty,0.025);if(e.cd>0)e.cd--;
  if(Math.abs(e.y-P.y)<11&&e.x+20>P.dist&&e.x-20<P.dist+112&&e.cd<=0){e.cd=140;G.shake=Math.max(G.shake,6);vib(60);tone(300,0.3,'sawtooth',0.04,0,-150);
   if(TM.fuel>0){TM.fuel--;flash('A nanorobot-felhő elnyelt egy nanomagot ('+TM.fuel+'/'+TM_NEED+')! Kerüld ki őket!','#ff8a5a',260);}else flash('Nanorobot-felhő! Kerüld ki (sávváltás)!','#ff8a5a',200);}}
 TM.ents=TM.ents.filter(e=>e.k!=='swarm'||e.x>P.dist-240);}
function drawSwarm(g,e,sx,t){g.fillStyle='rgba(60,70,90,0.85)';for(let k=0;k<30;k++){const a=k*2.4+t*0.05*(k%2?1:-1),r=6+hsh(k*7)*16;g.fillRect(sx+Math.cos(a)*r,e.y-18+Math.sin(a*1.3)*r*0.6,1.6,1.6);}
 g.fillStyle='rgba(90,220,255,0.9)';for(let k=0;k<8;k++){const a=k*0.8-t*0.07,r=5+hsh(k)*12;g.fillRect(sx+Math.cos(a)*r,e.y-18+Math.sin(a)*r*0.6,1.4,1.4);}}

/* ---------------- időkapu az idősík végén ---------------- */
function portalBack(g,t){const px=TM.portX-P.dist+PX;if(px<-120||px>W+120)return;g.fillStyle=rg(g,px+8,ROADT+10,4,70,[[0,'rgba(220,250,255,0.9)'],[0.5,'rgba(120,200,255,0.45)'],[1,'rgba(120,200,255,0)']]);g.fillRect(px-62,ROADT-60,140,140);
 const r=tmReady();holo(g,px-34,ROADT-110,r?'IDŐKAPU: '+TM_TGT[nextOf(TM.era)]:'IDŐKAPU: 2026',r?'#7cff9c':'#c9a2ff');}
function portalFront(g,t){const px=TM.portX-P.dist+PX;if(px<-120||px>W+120)return;g.save();g.translate(px+8,ROADT+4);g.rotate(0.22);g.strokeStyle='rgba(200,170,255,0.9)';g.lineWidth=4;g.beginPath();g.ellipse(0,0,16,74,0,0,TAU);g.stroke();
 g.strokeStyle='rgba(255,255,255,0.8)';g.lineWidth=1.2;g.beginPath();g.ellipse(0,0,16,74,0,t*0.1,t*0.1+2);g.stroke();g.restore();}

/* ---------------- időüzemanyag ---------------- */
const ITEM_GL={stone:'rgba(255,170,60,0.55)',west:'rgba(255,220,80,0.6)',ww2:'rgba(200,220,140,0.4)',s70:'rgba(180,255,160,0.5)',s90:'rgba(255,230,120,0.5)',future:'rgba(120,235,255,0.6)',nano:'rgba(120,255,230,0.65)'};
function itemDraw(g,x,y,t,v){if(v==='past'){amber(g,x,y,t);return;}const b=Math.sin(t*0.1+x)*1.2,cx=x+6,cy=y-8+b;glow(g,cx,cy,13,ITEM_GL[v]||'rgba(255,255,255,0.5)');ell(g,'rgba(0,0,0,0.2)',cx,y,6,1.4);
 if(v==='stone'){poly(g,'#3c3c46',[[cx-5,cy+4],[cx-2,cy-6],[cx+5,cy-3],[cx+4,cy+5]]);poly(g,'#6a6a78',[[cx-2,cy-5],[cx+4,cy-2],[cx,cy]]);disc(g,'#ffcf40',cx+5,cy-5,1+Math.abs(Math.sin(t*0.3)));}
 else if(v==='west'){disc(g,'#b8821a',cx-2,cy+1,3.8);disc(g,'#e8b830',cx+2,cy-1,3.4);disc(g,'#ffe890',cx+1,cy-2.4,1.3);if((t>>4)&1)disc(g,'#ffffff',cx-3,cy-1,0.8);}
 else if(v==='ww2'){frr(g,'#56602e',cx-5,cy-6,10,12,1.5);frr(g,'#3e4620',cx-2,cy-8.4,5,2.4,1);line(g,'#7a844e',cx-4,cy-4,cx+4,cy+4,0.9);line(g,'#7a844e',cx+4,cy-4,cx-4,cy+4,0.9);}
 else if(v==='s70'){frr(g,'#f4f0c8',cx-7,cy-4,14,8,1);g.strokeStyle='#3a8a4a';g.lineWidth=0.8;rrect(g,cx-6,cy-3,12,6,1);g.stroke();R(g,'#3a8a4a',cx-4,cy-1.2,5,0.8);R(g,'#3a8a4a',cx-4,cy+1,8,0.8);disc(g,'#d83a2a',cx+4,cy-1,1.2);}
 else if(v==='s90'){disc(g,'#22252b',cx,cy,5.6);disc(g,'#6a707a',cx,cy,4.2);for(let k=0;k<5;k++){const a=k*TAU/5+t*0.05;disc(g,'#22252b',cx+Math.cos(a)*2.6,cy+Math.sin(a)*2.6,1);}disc(g,'#c9d1db',cx,cy,0.9);R(g,'#3a3a3a',cx+4,cy+3,6,1.4);}
 else if(v==='future'){frr(g,'#2a3a5a',cx-4,cy-7,8,13,2);const f=0.5+0.5*Math.sin(t*0.12);frr(g,'#7fe8ff',cx-3,cy+5-10*f,6,10*f,1);R(g,'#c9d1db',cx-1.5,cy-8.6,3,1.6);}
 else{g.fillStyle='#5ae0d0';g.beginPath();for(let k=0;k<6;k++){const a=k*Math.PI/3+t*0.03;g.lineTo(cx+Math.cos(a)*5.4,cy+Math.sin(a)*5.4);}g.closePath();g.fill();disc(g,'#e8fffb',cx,cy,2);}}

const ERA_BG={stone:stoneBG,west:westBG,ww2:ww2BG,s70:s70BG,s90:s90BG,nano:nanoBG};
const ERA_SETUP={stone:stoneSetup,ww2:ww2Setup,s90:s90Setup};
const ERA_LOGIC={past:tmPastLogic,future:tmFutLogic,stone:stoneLogic,west:westLogic,ww2:ww2Logic,s70:s70Logic,s90:s90Logic,nano:nanoLogic};
const ERA_ENT={herd:drawHerd,tablet:drawTablet,weed:drawWeed,beam:drawBeam,oldcar:drawOldCar,stunt:drawStunt,swarm:drawSwarm};
