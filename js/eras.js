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
function mammoth(g,x,b,ph,s){g.save();g.translate(x,b);g.scale(s,s);const c='#6b4a2e',d='#4a3220',l='#8a6440';
 const lgm=(lx,o,col)=>{const sw=Math.sin(ph+o)*3;g.fillStyle=col;g.beginPath();g.moveTo(lx-4.6,-20);g.lineTo(lx+4.6,-20);g.lineTo(lx+4+sw,-1.6);g.quadraticCurveTo(lx+sw,0,lx-4+sw,-1.6);g.closePath();g.fill();
  g.strokeStyle=shade(col,0.75);g.lineWidth=0.8;g.beginPath();for(let k=0;k<4;k++){g.moveTo(lx-4+k*2.6+sw*0.6,-7);g.lineTo(lx-4.4+k*2.6+sw,-1);}g.stroke();R(g,'#d8ccb0',lx-3.4+sw,-1.4,6.8,1.2);};
 ell(g,'rgba(0,0,0,0.22)',0,1,32,3);lgm(-14,0,d);lgm(12,Math.PI,d);
 /* farok */line(g,d,-27,-30,-31,-20+Math.sin(ph)*1.4,1.6);
 /* szőrös test: a háta a fej felé emelkedik */
 g.fillStyle=lg(g,0,-52,0,-12,[[0,l],[0.5,c],[1,d]]);g.beginPath();g.moveTo(-28,-24);g.quadraticCurveTo(-30,-40,-14,-42);g.quadraticCurveTo(4,-46,14,-52);g.quadraticCurveTo(26,-56,31,-46);g.quadraticCurveTo(34,-38,30,-30);g.lineTo(26,-16);g.quadraticCurveTo(0,-11,-24,-15);g.quadraticCurveTo(-29,-17,-28,-24);g.fill();
 g.strokeStyle=d;g.lineWidth=0.9;g.beginPath();for(let k=0;k<12;k++){const xx=-24+k*4.4,yy=-16+Math.abs(k-6)*0.3;g.moveTo(xx,yy-6);g.quadraticCurveTo(xx-1,yy-1,xx-0.4,yy+2.6);}g.stroke();
 g.strokeStyle='rgba(255,230,190,0.18)';g.beginPath();for(let k=0;k<8;k++){g.moveTo(-18+k*5,-40+k*-1.2);g.lineTo(-20+k*5,-34+k*-1.2);}g.stroke();
 ell(g,shade(c,0.85),20,-38,4,6);/* fül */
 /* ormány és agyar */
 g.strokeStyle=c;g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(31,-38);g.quadraticCurveTo(38,-22,33,-8+Math.sin(ph)*1.5);g.quadraticCurveTo(32,-5,35,-5);g.stroke();
 g.strokeStyle=d;g.lineWidth=0.6;g.beginPath();for(let k=0;k<5;k++){g.moveTo(32+k*0.6,-30+k*4.4);g.lineTo(36+k*0.2,-31+k*4.4);}g.stroke();
 g.strokeStyle='#f3ecd8';g.lineWidth=2.6;g.beginPath();g.moveTo(29,-31);g.quadraticCurveTo(44,-26,44,-38);g.quadraticCurveTo(43,-44,38,-44);g.stroke();g.strokeStyle='rgba(180,160,120,0.6)';g.lineWidth=0.7;g.beginPath();g.moveTo(30,-30);g.quadraticCurveTo(43,-25,43.6,-37);g.stroke();
 disc(g,'#1a1a1a',27,-44,1.1);disc(g,'rgba(255,255,255,0.6)',27.3,-44.3,0.35);
 lgm(-9,Math.PI,c);lgm(16,0,c);g.restore();}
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
function stoneSetup(){const x=0.5*ERA_PX;TM.herd={k:'herd',x:x,y:ROADT-30,st:0,t:0,dur:480};TM.ents.push(TM.herd);TM.ents.push({k:'tablet',x:x-900,y:ROADT-3});TM.ents=TM.ents.filter(e=>e.k!=='item'||Math.abs(e.x-x)>300);}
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
function ww2Setup(){for(const km of [1.0,1.9,2.8])TM.ents.push({k:'beam',x0:km*TM_PXK,x:km*TM_PXK,y:ROADT+2,ph:km*3,cd:0});}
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
function drawOldCar(g,e,sx,t){const c=e.col,d=shade(c,0.72),l=shade(c,1.15);g.save();g.translate(sx,e.y);ell(g,'rgba(0,0,0,0.28)',48,0,50,3);
 /* doboz karosszéria: alsó rész, háztető, krómlécek */
 g.fillStyle=lg(g,0,-26,0,-9,[[0,l],[0.5,c],[1,d]]);g.beginPath();g.moveTo(1,-12);g.lineTo(1,-20);g.quadraticCurveTo(1,-24,5,-24.4);g.lineTo(26,-25);g.lineTo(32,-38);g.lineTo(66,-38.4);g.lineTo(75,-25);g.lineTo(92,-24.4);g.quadraticCurveTo(96,-24,96,-20);g.lineTo(96,-12);g.closePath();g.fill();
 poly(g,'#1e2a34',[[28.4,-26],[33.6,-36.6],[47.6,-36.6],[47.6,-26]]);poly(g,'#1e2a34',[[50.4,-26],[50.4,-36.6],[64.6,-36.6],[71.6,-26]]);
 g.fillStyle='rgba(170,210,230,0.55)';g.beginPath();g.moveTo(30,-26.6);g.lineTo(34.6,-36);g.lineTo(40,-36);g.lineTo(34,-26.6);g.closePath();g.fill();g.beginPath();g.moveTo(53,-26.6);g.lineTo(57,-36);g.lineTo(61,-36);g.lineTo(57,-26.6);g.closePath();g.fill();
 R(g,'#e8ecef',2,-23,93,0.8);R(g,shade(c,0.6),49,-26,1.4,14);R(g,shade(c,0.6),25,-24,0.8,12);R(g,shade(c,0.6),73,-24,0.8,12);frr(g,'#d8dde2',40,-21,5,1.2,0.6);frr(g,'#d8dde2',64,-21,5,1.2,0.6);
 /* kerékjárati ívek */for(const wx of [21,76]){g.fillStyle='#14181c';g.beginPath();g.arc(wx,-9,10,Math.PI,TAU);g.fill();}
 frr(g,'#cfd5da',-1,-13.4,12,3.4,1.4);frr(g,'#cfd5da',86,-13.4,12,3.4,1.4);R(g,'#20262c',1,-15,95,1);
 frr(g,'#2a2f34',90,-22,6,5,1);disc(g,'#fff3c4',94.4,-19.4,2.4);disc(g,'#ffffff',94.8,-19.8,0.9);frr(g,'#ffaa22',91,-15.8,3,1.6,0.6);frr(g,'#c62a35',0.4,-22,3,5,0.8);frr(g,'#ffaa22',0.4,-16.6,3,1.6,0.6);
 R(g,'rgba(255,255,255,0.3)',6,-23.8,84,0.6);
 twheel(g,21,-7.5,7.5,e.ang);twheel(g,76,-7.5,7.5,e.ang);g.restore();}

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
function s90Setup(){const x0=2.2*TM_PXK;TM.stunt={k:'stunt',x0:x0,x1:x0+0.15*TM_PXK,y:ROADT+1,mn:999,mx:0,done:false,res:0};TM.ents.push(TM.stunt);TM.ents=TM.ents.filter(e=>e.k!=='item'||e.x<x0-300||e.x>x0+0.15*TM_PXK+200);}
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
const ERA_LOGIC={past:tmPastLogic,future:t=>{tmFutLogic(t);meteorLogic(t);},stone:t=>{stoneLogic(t);chaseLogic(t,'tiger');},west:t=>{westLogic(t);chaseLogic(t,'bandit');},ww2:ww2Logic,s70:s70Logic,s90:s90Logic,nano:nanoLogic};
const ERA_ENT={herd:drawHerd,tablet:drawTablet,weed:drawWeed,beam:drawBeam,oldcar:drawOldCar,stunt:drawStunt,swarm:drawSwarm};

/* =========================================================
   TALÁLKOZÁSOK (v2.46): idősíkonként 2 kapcsolat (megállva a felső sávban: BESZÉLGETÉS gomb / Enter),
   járókelők és állatok a járdán, korabeli járművek a sávokban
   ========================================================= */
/* -- emberalak: o = {skin,hair,hs(rövid/hosszú/afro/konty/szakáll/kopasz),shirt,pants,hat,dress,acc,robot,holo,s} -- */
function npcFig(g,x,gy,o,t,mode){const s=o.s||1;g.save();g.translate(x,gy);g.scale(s,s);if(o.holo)g.globalAlpha=0.55+0.2*Math.sin(t*0.2);
 const ph=mode==='walk'?Math.sin(t*0.18+(o.ph||0)):mode==='dance'?Math.sin(t*0.3+(o.ph||0)):0,wv=mode==='wave'?Math.sin(t*0.22):0,bob=mode==='dance'?-Math.abs(Math.sin(t*0.3))*1.5:mode==='walk'?-Math.abs(ph)*0.5:0;
 ell(g,'rgba(0,0,0,0.22)',0.5,0,8,1.7);g.translate(0,bob);
 const sk=o.skin||'#e8b890',skd=shade(sk,0.8),lc=o.pants||'#3a4a6a',bc=o.shirt||'#4a7ad8',slv=o.robot?'#9aa6b4':o.sleeve||bc,sh=o.shoe||'#2a1c12',hc=o.hair||'#3a2a1a',rob=!!o.robot;
 /* láb: csípő -> térd -> boka, a hátsó sötétebb; a térd hajlik lépéskor */
 const leg=(a,col,w,bare)=>{const kx=a*2.4+(a<0?-a*0.8:0),fx=a*4.2,ky=-10.5+Math.abs(a)*0.4;line(g,col,a*0.3,-20,kx,ky,w);line(g,col,kx,ky,fx,-1.4,w*0.86);
  if(!bare){g.fillStyle=rob?'#5a6470':sh;g.beginPath();g.moveTo(fx-1.6,-2.4);g.lineTo(fx+1.2,-2.4);g.quadraticCurveTo(fx+3.8,-1.6,fx+3.6,0);g.lineTo(fx-1.8,0);g.closePath();g.fill();}};
 const dress=o.dress&&!o.legs;
 if(rob){leg(-ph,'#6e7a88',3.6);}else if(dress)leg(-ph*0.6,skd,2,false);else leg(-ph,shade(lc,0.78),3.4);
 /* hátsó kar */
 const arm=(sw,col,front)=>{const ex=front?1.6-sw*2.2:-1.6+sw*2.2,hx=front?2.2-sw*3.6:-2.2+sw*3.6;line(g,col,front?1.4:-1.4,-31.5,ex,-25,2.5);line(g,col,ex,-25,hx,-19,2.2);disc(g,rob?'#8a96a4':front?sk:skd,hx,-18.6,1.25);return [hx,-18.6];};
 arm(ph,shade(slv,0.75),false);
 if(rob)leg(ph,'#8a96a4',3.6);else if(dress)leg(ph*0.6,sk,2,false);else leg(ph,lc,3.4);
 /* törzs */
 if(rob){g.fillStyle=lg(g,-6,0,6,0,[[0,'#9aa6b4'],[0.45,'#dfe6ee'],[1,'#8a96a4']]);g.beginPath();g.moveTo(-5.6,-34);g.lineTo(5.6,-34);g.lineTo(4.4,-19);g.lineTo(-4.4,-19);g.closePath();g.fill();
  frr(g,'#2a3a4a',-3.2,-30,6.4,5,1.2);R(g,'#5ae0ff',-2.4,-28.4,4.8*(0.5+0.5*Math.abs(Math.sin(t*0.08))),1.2);disc(g,'#ff4a6a',2.4,-22,0.8);R(g,'rgba(0,0,0,0.25)',-4.4,-20.5,8.8,1.4);}
 else{g.fillStyle=lg(g,-6,0,6,0,[[0,shade(bc,0.8)],[0.45,bc],[1,shade(bc,1.1)]]);g.beginPath();
  if(dress){g.moveTo(-4.4,-34);g.lineTo(4.4,-34);g.quadraticCurveTo(4.6,-26,3.6,-24);g.lineTo(7.6,-9);g.quadraticCurveTo(0,-7.4,-7.6,-9);g.lineTo(-3.6,-24);g.quadraticCurveTo(-4.6,-26,-4.4,-34);}
  else{g.moveTo(-4.8,-34);g.quadraticCurveTo(0,-35.4,4.8,-34);g.lineTo(4.2,-24);g.lineTo(4.6,-19.4);g.lineTo(-4.6,-19.4);g.lineTo(-4.2,-24);g.closePath();}
  g.closePath();g.fill();
  if(dress){g.strokeStyle='rgba(0,0,0,0.16)';g.lineWidth=0.6;g.beginPath();g.moveTo(-1,-23);g.lineTo(-3,-9);g.moveTo(1.6,-23);g.lineTo(3.4,-9);g.stroke();R(g,shade(bc,0.7),-3.8,-24.6,7.6,1.2);}
  else{if(o.belt)R(g,o.belt,-4.6,-21.4,9.2,1.6);else R(g,'rgba(0,0,0,0.18)',-4.6,-21,9.2,1);line(g,'rgba(0,0,0,0.15)',0.6,-32,0.6,-21.6,0.5);}
  if(o.coat){g.fillStyle=lg(g,-6,0,6,0,[[0,shade(o.coat,0.78)],[0.5,o.coat],[1,shade(o.coat,1.08)]]);g.beginPath();g.moveTo(-5.4,-34.4);g.lineTo(-0.6,-34.4);g.lineTo(-0.2,-14);g.lineTo(-5.8,-14);g.closePath();g.fill();
   g.beginPath();g.moveTo(1.6,-34.4);g.lineTo(5.4,-34.4);g.lineTo(5.8,-14);g.lineTo(2.2,-14);g.closePath();g.fill();poly(g,shade(o.coat,0.7),[[-0.6,-34],[-2.4,-30],[-0.4,-27]]);poly(g,shade(o.coat,0.7),[[1.6,-34],[3.4,-30],[1.4,-27]]);}
  poly(g,sk,[[-1.4,-34.4],[1.6,-34.4],[0.2,-31.6]]);/* nyak, gallér */}
 if(o.acc==='badge')poly(g,'#ffd84a',[[2.6,-30],[3.3,-28.5],[4.9,-28.4],[3.7,-27.3],[4.1,-25.8],[2.6,-26.7],[1.1,-25.8],[1.5,-27.3],[0.3,-28.4],[1.9,-28.5]]);
 if(o.acc==='scarf'){frr(g,'#a03a3a',-4,-35,8,2.6,1.3);line(g,'#a03a3a',-2,-33,-3,-27,1.8);}
 /* elülső kar (integet vagy tárgyat tart) */
 let ax,ay;if(wv){line(g,slv,1.4,-31.5,5.4,-34,2.5);ax=6.6+wv*1.4;ay=-41;line(g,slv,5.4,-34,ax,ay,2.2);disc(g,rob?'#8a96a4':sk,ax,ay-0.6,1.35);}else{[ax,ay]=arm(-ph,slv,true);}
 if(o.acc==='wrench'){line(g,'#9aa3ad',ax,ay,ax+5,ay-4,1.4);disc(g,'#9aa3ad',ax+5.4,ay-4.4,1.4);}
 if(o.acc==='mega'){poly(g,'#e8e8e8',[[ax,ay-1],[ax+7,ay-4],[ax+7,ay+3]]);R(g,'#c0303a',ax+6,ay-4,1.2,7);}
 if(o.acc==='suitcase'){frr(g,'#7a4a2a',ax-3.6,ay+0.6,8,6,1);R(g,'#4a2a14',ax-3.6,ay+2.8,8,0.8);line(g,'#3a2414',ax-1,ay+0.6,ax+1.6,ay+0.6,0.8);}
 if(o.acc==='torch'){line(g,'#6b4a2b',ax,ay+1,ax+1,ay-8,1.4);poly(g,'#ff9a2a',[[ax-1.5,ay-8],[ax+1,ay-14+Math.sin(t*0.5)],[ax+3.5,ay-8]]);poly(g,'#ffe27a',[[ax-0.4,ay-8],[ax+1,ay-11.6+Math.sin(t*0.5)],[ax+2.4,ay-8]]);glow(g,ax+1,ay-10,7,'rgba(255,170,60,0.5)');}
 if(o.acc==='pen')line(g,'#1a1a1a',ax,ay,ax+3,ay-5,1);
 /* fej */
 if(rob){R(g,'#6e7a88',-1,-37,2,3);g.fillStyle=lg(g,-5,0,5,0,[[0,'#aab4c0'],[0.5,'#e4eaf0'],[1,'#98a4b2']]);rrect(g,-4.8,-46,9.6,9.4,2.6);g.fill();frr(g,'#16222e',-3.6,-43.6,7.6,4,1.6);
  R(g,'#5ae0ff',-2.8,-42.2,6*(0.6+0.4*Math.sin(t*0.1)),1.2);line(g,'#8a96a4',0,-46,0,-49.6,0.8);disc(g,'#ff4a6a',0,-50,1);disc(g,'#7a8694',-4.8,-41.4,1.2);}
 else{R(g,skd,-1.2,-37.4,2.4,3.4);
  if(o.hs==='long'){g.fillStyle=shade(hc,0.85);g.beginPath();g.moveTo(-4.8,-41);g.quadraticCurveTo(-6.4,-33,-4.6,-30);g.lineTo(2.6,-30.6);g.lineTo(2,-40);g.closePath();g.fill();}
  if(o.hs==='afro')disc(g,hc,-0.4,-42.4,6.4);
  g.fillStyle=sk;g.beginPath();g.ellipse(0.4,-40.4,4.1,4.9,0,0,TAU);g.fill();
  g.fillStyle=skd;g.beginPath();g.ellipse(0.6,-37.4,3.4,1.8,0,0,Math.PI);g.fill();/* áll árnyék */
  poly(g,sk,[[4.2,-41],[5.6,-38.8],[4.2,-38.2]]);/* orr */ell(g,skd,-2.6,-40.2,1,1.5);/* fül */
  if(o.beard){g.fillStyle=o.beard;g.beginPath();g.moveTo(-3.4,-40);g.quadraticCurveTo(-3.6,-34.6,0.6,-34.2);g.quadraticCurveTo(4.4,-34.6,4.6,-37.8);g.lineTo(3.4,-38.6);g.quadraticCurveTo(1,-37,-1.6,-39.4);g.closePath();g.fill();}
  const hs=o.hs||'short';g.fillStyle=hc;
  if(hs==='short'||hs==='long'||hs==='bun'){g.beginPath();g.moveTo(-3.8,-38.6);g.quadraticCurveTo(-5.2,-45.6,0.6,-45.8);g.quadraticCurveTo(4.8,-45.6,4.6,-41.8);g.quadraticCurveTo(2,-43.4,-1.4,-42.2);g.quadraticCurveTo(-2.2,-40,-3.8,-38.6);g.fill();
   R(g,'rgba(255,255,255,0.14)',-1.8,-45.2,3.6,0.8);if(hs==='bun')disc(g,hc,-2.6,-46,2.4);}
  else if(hs==='afro'){disc(g,hc,1,-44.4,3.6);}
  else if(hs==='bald'){g.beginPath();g.ellipse(-2.6,-41.6,1.6,1.4,0,0,TAU);g.fill();}
  /* szem, szemöldök, száj */
  ell(g,'#f4f0ea',1.4,-41,0.55,0.4);ell(g,'#f4f0ea',3.5,-41,0.5,0.4);disc(g,'#2a1a10',1.6,-41,0.3);disc(g,'#2a1a10',3.6,-41,0.28);
  line(g,shade(hc,0.8),0.3,-42.4,2,-42.6,0.5);line(g,shade(hc,0.8),2.8,-42.6,4.3,-42.4,0.5);
  if(!o.beard)line(g,'#a0503e',1.8,-37.8,3.4,-37.9,0.55);disc(g,'rgba(230,110,110,0.22)',3,-39.2,1);
  if(o.glasses){g.strokeStyle='#111';g.lineWidth=0.5;g.beginPath();g.arc(1.3,-41,1.3,0,TAU);g.moveTo(4.8,-41);g.arc(3.6,-41,1.2,0,TAU);g.moveTo(-2,-41.2);g.lineTo(0,-41.2);g.stroke();}}
 const h=o.hat,hcol=o.hatc;
 if(h==='cowboy'){const c=hcol||'#8a5a2a';ell(g,shade(c,0.8),0.4,-44.6,8.4,1.6);g.fillStyle=c;g.beginPath();g.moveTo(-3.6,-44.8);g.quadraticCurveTo(-4,-50,-1.4,-50);g.lineTo(0.6,-49);g.lineTo(2.6,-50);g.quadraticCurveTo(5,-50,4.6,-44.8);g.closePath();g.fill();R(g,shade(c,0.6),-3.7,-46.4,8.4,1.1);}
 else if(h==='beret'){ell(g,hcol||'#2a2a2a',0.4,-45.4,5.6,2.2);disc(g,hcol||'#2a2a2a',0.4,-47.4,0.7);}
 else if(h==='cap'){const c=hcol||'#2a4a8a';g.fillStyle=c;g.beginPath();g.arc(0.4,-43.4,4.6,Math.PI,TAU);g.fill();g.beginPath();g.moveTo(3,-43.6);g.lineTo(8.4,-43);g.lineTo(4.6,-42.2);g.closePath();g.fill();R(g,shade(c,1.3),-1,-47.4,2,0.8);}
 else if(h==='scarf'){const c=hcol||'#8a3a5a';g.fillStyle=c;g.beginPath();g.moveTo(-4.4,-36.6);g.quadraticCurveTo(-6,-47,0.6,-46.8);g.quadraticCurveTo(5.4,-46.6,4.8,-41.6);g.lineTo(3.4,-42.6);g.quadraticCurveTo(1,-44.6,-2,-41.6);g.quadraticCurveTo(-2.4,-38,-1.6,-36);g.closePath();g.fill();poly(g,shade(c,0.75),[[-1.6,-36.4],[-4.6,-33],[-2.6,-32.6]]);}
 else if(h==='fur')ell(g,hcol||'#7a5a3a',0.4,-44.6,5.2,3);
 else if(h==='chef'){frr(g,'#ffffff',-3.6,-55,8,10,3.4);R(g,'#eef2f6',-4.2,-46.4,9.4,2.2);}
 else if(h==='helmet'){g.fillStyle='#ffd84a';g.beginPath();g.arc(0.4,-42.4,5.2,Math.PI,TAU);g.fill();R(g,'#e0b830',-5,-42.6,11,1.2);}
 g.restore();}
/* -- állatok a járdán -- */
function horse(g,x,gy,t,ph,c){c=c||'#8a5a32';const d=shade(c,0.72),l=shade(c,1.18),sw=Math.sin(ph),mn='#2e1d10';g.save();g.translate(x,gy);
 ell(g,'rgba(0,0,0,0.2)',0,0,18,2.2);
 const lg4=(hx,hy,a,col,fr)=>{const kx=hx+(fr?a*2.4:-1.4+a*2),ky=-9,fx=hx+a*3.6+(fr?0.6:-0.4);line(g,col,hx,hy,kx,ky,fr?2.6:3.2);line(g,col,kx,ky,fx,-1.6,1.9);R(g,'#1e140c',fx-1.4,-1.8,3,1.8);};
 lg4(-9,-17,Math.sin(ph+Math.PI),d,false);lg4(11,-17,Math.sin(ph),d,true);
 /* farok */g.strokeStyle=mn;g.lineCap='round';g.lineWidth=2.6;g.beginPath();g.moveTo(-16,-23);g.quadraticCurveTo(-22,-18+sw,-20+sw*1.5,-7);g.stroke();g.lineWidth=1.2;g.beginPath();g.moveTo(-17,-22);g.quadraticCurveTo(-24,-15,-23+sw,-8);g.stroke();
 /* törzs: far, hordó, szügy */
 g.fillStyle=lg(g,0,-28,0,-12,[[0,l],[0.5,c],[1,d]]);g.beginPath();g.moveTo(-17,-20);g.quadraticCurveTo(-17,-28,-9,-27);g.quadraticCurveTo(2,-24.6,9,-26);g.quadraticCurveTo(15,-26,16,-19);g.quadraticCurveTo(15,-13,10,-13);g.quadraticCurveTo(0,-11,-10,-13);g.quadraticCurveTo(-17,-14,-17,-20);g.fill();
 /* nyak és fej */
 g.beginPath();g.moveTo(9,-25.6);g.quadraticCurveTo(14,-33,18,-37);g.lineTo(20.4,-38.4);g.quadraticCurveTo(23,-36.4,27.4,-30.4);g.quadraticCurveTo(28.4,-28,26.4,-27.4);g.quadraticCurveTo(23,-28,20.6,-30);g.quadraticCurveTo(19,-24,15.4,-17.6);g.closePath();g.fill();
 poly(g,c,[[18.6,-37.6],[19.2,-41.4],[20.6,-38.4]]);ell(g,d,26.4,-28.8,1.8,1.4);disc(g,'#140c06',22.2,-34.4,0.8);disc(g,'#1a0f08',26.8,-29.6,0.45);
 /* sörény */g.fillStyle=mn;g.beginPath();g.moveTo(18.4,-38.6);g.quadraticCurveTo(13,-34,8.6,-26);g.lineTo(11,-25.4);g.quadraticCurveTo(14.6,-31,19.4,-35.6);g.closePath();g.fill();
 R(g,'rgba(255,255,255,0.14)',-8,-25.6,14,1);
 lg4(-12,-16,Math.sin(ph),c,false);lg4(8,-16,Math.sin(ph+Math.PI),c,true);g.restore();}
function dog(g,x,gy,t,ph,c,robo){c=c||'#b07a4a';const d=shade(c,0.72),sw=Math.sin(ph);g.save();g.translate(x,gy);ell(g,'rgba(0,0,0,0.2)',0,0,9,1.5);
 if(robo){for(const [lx,o] of [[-4.6,0],[4.4,Math.PI]]){line(g,'#7a8694',lx,-6,lx+Math.sin(ph+o)*2,-1,1.6);R(g,'#5a6470',lx-1+Math.sin(ph+o)*2,-1.4,2.4,1.4);}
  g.fillStyle=lg(g,0,-12,0,-5,[[0,'#e6ecf2'],[1,'#98a4b2']]);rrect(g,-7,-11.4,13,6,2.4);g.fill();frr(g,'#d4dbe4',4.6,-15.4,6.6,5.4,1.8);R(g,'#16222e',7,-14,3.6,1.8);R(g,'#5ae0ff',7.4,-13.6,2.6*(0.6+0.4*Math.sin(t*0.2)),0.8);
  poly(g,'#98a4b2',[[5.4,-15.2],[6.2,-18],[7.2,-15.2]]);line(g,'#98a4b2',-7,-9.6,-10.4,-13.4+Math.sin(t*0.4)*1.4,1.1);disc(g,'#5ae0ff',-10.6,-13.8+Math.sin(t*0.4)*1.4,0.8);
  for(const [lx,o] of [[-4,Math.PI],[3.6,0]]){line(g,'#98a4b2',lx,-6,lx+Math.sin(ph+o)*2,-1,1.8);R(g,'#6e7a88',lx-1.1+Math.sin(ph+o)*2,-1.4,2.6,1.4);}g.restore();return;}
 const lg2=(hx,a,col)=>{line(g,col,hx,-6.4,hx+a*1.6,-3.4,1.8);line(g,col,hx+a*1.6,-3.4,hx+a*2.4,-0.8,1.4);ell(g,col,hx+a*2.4+0.6,-0.7,1.2,0.7);};
 lg2(-5,Math.sin(ph+Math.PI),d);lg2(4.4,Math.sin(ph),d);
 line(g,c,-7,-8.6,-10.4,-12.6+Math.sin(t*0.45)*1.8,1.5);
 g.fillStyle=lg(g,0,-12,0,-5,[[0,shade(c,1.15)],[1,d]]);g.beginPath();g.moveTo(-7.6,-8);g.quadraticCurveTo(-7.4,-11.4,-3,-11);g.lineTo(3.6,-11.2);g.quadraticCurveTo(7,-11.6,7,-8);g.quadraticCurveTo(6,-5.4,3,-5.6);g.lineTo(-4,-5.4);g.quadraticCurveTo(-7.6,-5.4,-7.6,-8);g.fill();
 g.fillStyle=c;g.beginPath();g.moveTo(4.2,-10.4);g.quadraticCurveTo(5,-15.4,8.4,-15);g.quadraticCurveTo(10.6,-14.4,11.6,-12.6);g.lineTo(11.4,-11.4);g.lineTo(8.4,-11.2);g.quadraticCurveTo(7,-8.6,4.6,-8.4);g.closePath();g.fill();
 g.fillStyle=d;g.beginPath();g.moveTo(6.6,-15);g.quadraticCurveTo(5,-15,5.2,-11.6);g.quadraticCurveTo(6.4,-12.6,7.6,-14.4);g.closePath();g.fill();
 disc(g,'#1a1a1a',11.6,-12.4,0.7);disc(g,'#1a1a1a',8.8,-13.6,0.5);disc(g,'rgba(255,255,255,0.7)',9,-13.8,0.18);line(g,'#e86a7a',10.6,-11.2,10.8,-10.2,0.6);
 lg2(-3.6,Math.sin(ph),c);lg2(5.6,Math.sin(ph+Math.PI),c);g.restore();}
function compy(g,x,gy,t,ph){const c='#5f7f44',d='#43603a',sw=Math.sin(ph);g.save();g.translate(x,gy);ell(g,'rgba(0,0,0,0.18)',0,0,7,1.2);
 const lg2=(a,col)=>{line(g,col,-0.6,-7.4,0.6+a*1.4,-4,1.6);line(g,col,0.6+a*1.4,-4,-0.4+a*2.8,-0.6,1);line(g,col,-0.4+a*2.8,-0.6,1.4+a*2.8,-0.3,0.7);};
 lg2(-sw,d);
 g.fillStyle=lg(g,0,-12,0,-5,[[0,shade(c,1.15)],[1,d]]);g.beginPath();g.moveTo(-13,-9.4+sw*0.4);g.quadraticCurveTo(-6,-11.6,-1,-10.6);g.quadraticCurveTo(3,-10.6,4.6,-13);g.quadraticCurveTo(5.6,-15.6,7.4,-15.6);g.quadraticCurveTo(10.4,-15.4,10.8,-14);
 g.lineTo(7.6,-13.2);g.quadraticCurveTo(6,-12,4.6,-9.2);g.quadraticCurveTo(2,-6.4,-2,-6.8);g.quadraticCurveTo(-6,-7.4,-13,-9.4+sw*0.4);g.fill();
 for(let k=0;k<4;k++)R(g,'rgba(40,60,30,0.45)',-6+k*2.4,-10.6,1,1.8);line(g,d,3.6,-9.4,5.6,-7.6,0.7);disc(g,'#1a1a1a',8,-14.8,0.45);disc(g,'#ffd84a',8.1,-14.9,0.2);
 lg2(sw,c);g.restore();}
function deer(g,x,gy,t,ph){const c='#9a6a3a',d=shade(c,0.72);g.save();g.translate(x,gy);ell(g,'rgba(0,0,0,0.18)',0,0,11,1.6);
 const lg2=(hx,a,col)=>{line(g,col,hx,-12,hx+a*1.8,-6,1.7);line(g,col,hx+a*1.8,-6,hx+a*3,-1,1.1);R(g,'#2a1a10',hx+a*3-0.8,-1.2,1.8,1.2);};
 lg2(-6,Math.sin(ph+Math.PI),d);lg2(6,Math.sin(ph),d);
 g.fillStyle=lg(g,0,-19,0,-10,[[0,shade(c,1.12)],[1,d]]);g.beginPath();g.moveTo(-9.6,-14);g.quadraticCurveTo(-9.4,-18.6,-4,-18);g.quadraticCurveTo(3,-17.4,7.6,-18.4);g.quadraticCurveTo(10.4,-17,9.4,-13);g.quadraticCurveTo(6,-10.4,0,-11);g.quadraticCurveTo(-8,-10.6,-9.6,-14);g.fill();
 ell(g,'#f2e8d4',-9.2,-15,1.8,2.4);line(g,'#f2e8d4',-9.4,-17.4,-10.8,-18.8,1.2);
 g.fillStyle=c;g.beginPath();g.moveTo(6.4,-17.6);g.quadraticCurveTo(8.4,-23,10.4,-26);g.lineTo(13.4,-26.4);g.quadraticCurveTo(15.6,-24.6,16.4,-23.2);g.lineTo(15.6,-22.2);g.lineTo(12.4,-23);g.quadraticCurveTo(10.6,-19.6,9.4,-14.4);g.closePath();g.fill();
 poly(g,d,[[11,-26],[9.4,-29],[12.4,-26.8]]);disc(g,'#1a1a1a',13.4,-24.8,0.6);disc(g,'#1a1a1a',16.2,-23,0.5);
 g.strokeStyle='#d8c8a8';g.lineWidth=0.9;g.beginPath();g.moveTo(12,-26.6);g.quadraticCurveTo(10,-31,11.4,-34);g.moveTo(11,-29.6);g.lineTo(8.4,-31.4);g.moveTo(11.2,-32);g.lineTo(13.4,-33.6);g.moveTo(12.8,-26.6);g.quadraticCurveTo(15,-30,14.4,-33);g.moveTo(14.6,-29.6);g.lineTo(16.8,-30.6);g.stroke();
 for(let k=0;k<4;k++)disc(g,'rgba(255,250,235,0.55)',-4+k*3,-16.6+(k%2)*1.2,0.5);
 lg2(-4.4,Math.sin(ph),c);lg2(7.6,Math.sin(ph+Math.PI),c);g.restore();}
function cat(g,x,gy,t){const c='#4a4a52',d='#34343a',ph=t*0.12,sw=Math.sin(ph);g.save();g.translate(x,gy);ell(g,'rgba(0,0,0,0.2)',0,0,6,1.1);
 for(const [lx,a,col] of [[-3,-sw,d],[3,sw,d]])line(g,col,lx,-4,lx+a*1.2,-0.4,1.1);
 g.strokeStyle=c;g.lineWidth=1.2;g.lineCap='round';g.beginPath();g.moveTo(-4.6,-5);g.quadraticCurveTo(-8.4,-6,-8,-10+Math.sin(t*0.08));g.quadraticCurveTo(-7.6,-12,-6.4,-11.6);g.stroke();
 g.fillStyle=lg(g,0,-8,0,-3,[[0,'#5a5a62'],[1,d]]);g.beginPath();g.ellipse(-0.4,-5,5,2.4,-0.05,0,TAU);g.fill();
 disc(g,c,4.6,-7.4,2.5);poly(g,c,[[3,-9],[3.4,-11.6],[4.8,-9.6]]);poly(g,c,[[5,-9.6],[6.6,-11.4],[6.8,-8.8]]);poly(g,'#c87a8a',[[3.5,-9.4],[3.7,-10.8],[4.4,-9.7]]);
 ell(g,'#c8d46a',5.2,-7.8,0.7,0.6);disc(g,'#111',5.4,-7.8,0.25);disc(g,'#e8a0a8',6.9,-7,0.35);line(g,'rgba(240,240,240,0.7)',6.8,-6.8,9,-7.2,0.3);line(g,'rgba(240,240,240,0.7)',6.8,-6.6,9,-6,0.3);
 for(const [lx,a] of [[-2.2,sw],[3.6,-sw]])line(g,c,lx,-4,lx+a*1.2,-0.4,1.2);g.restore();}
function pigeon(g,x,gy,t){const pk=((t+x*7|0)%80)<12,hy=pk?-2.4:-5.2,hx=pk?4:3.2;g.save();g.translate(x,gy);ell(g,'rgba(0,0,0,0.15)',0,0,4,0.8);
 line(g,'#c86a5a',-0.6,-2,-0.8,0,0.5);line(g,'#c86a5a',0.8,-2,1,0,0.5);
 g.fillStyle='#8f96a0';g.beginPath();g.moveTo(-5,-3.4);g.quadraticCurveTo(-3,-5.4,1,-5);g.quadraticCurveTo(3.2,-4.6,3.4,-2.8);g.quadraticCurveTo(1.6,-1.4,-1.6,-1.8);g.closePath();g.fill();
 g.fillStyle='#6e7580';g.beginPath();g.moveTo(-3.6,-4);g.quadraticCurveTo(-0.6,-5,1.6,-3.6);g.lineTo(-2.6,-2.6);g.closePath();g.fill();R(g,'#3a3f48',-2.4,-3.8,0.6,1);R(g,'#3a3f48',-1,-3.8,0.6,1);
 g.fillStyle='rgba(110,190,150,0.8)';g.beginPath();g.moveTo(1.6,-4.6);g.quadraticCurveTo(hx-0.6,hy+0.6,hx,hy+1.6);g.lineTo(2.8,-2.8);g.closePath();g.fill();
 disc(g,'#7a828c',hx,hy,1.5);disc(g,'#e8a040',hx+0.5,hy-0.3,0.35);poly(g,'#3a3a3a',[[hx+1.2,hy-0.3],[hx+2.6,hy+0.2],[hx+1.2,hy+0.6]]);g.restore();}
/* -- állat és ember a járdán, idősíkonként -- */
const WALK={past:[{an:'compy'},{an:'compy'}],
 stone:[{fig:{skin:'#d8a070',hair:'#3a2210',hs:'long',shirt:'#8a5a2e',pants:'#6a4422',hat:'none'}},{fig:{skin:'#d8a070',hair:'#5a3a1a',hs:'short',beard:'#5a3a1a',shirt:'#7a5030',pants:'#5a3a1e',acc:'torch'}},{an:'deer'}],
 west:[{fig:{skin:'#e8b890',hair:'#3a2a1a',shirt:'#a04030',pants:'#3a4a6a',hat:'cowboy',belt:'#3a2414'}},{fig:{skin:'#e8c0a0',hair:'#6a3a1a',hs:'bun',shirt:'#5a7aa8',dress:1}},{an:'horse'},{an:'dog'}],
 ww2:[{fig:{skin:'#e8c0a0',hair:'#3a2a1a',shirt:'#5a5a50',coat:'#4a4a42',pants:'#2a2a2a',hat:'cap',hatc:'#3a3a3a'}},{fig:{skin:'#e8c0a0',hair:'#6a4a2a',shirt:'#6a3a3a',dress:1,hat:'scarf',hatc:'#5a4a6a',acc:'suitcase'}},{an:'cat'},{an:'pigeon'}],
 s70:[{fig:{skin:'#e8b890',hair:'#5a3a1a',hs:'afro',shirt:'#e88a2a',pants:'#3a5aa8'}},{fig:{skin:'#f0c8a0',hair:'#c8902a',hs:'long',shirt:'#d04a8a',dress:1,glasses:1}},{an:'dog'}],
 s90:[{fig:{skin:'#e8b890',hair:'#2a1a0a',shirt:'#ffffff',pants:'#2a4a8a',glasses:1,hat:'cap',hatc:'#c02a2a'}},{fig:{skin:'#c8906a',hair:'#1a1a1a',hs:'long',shirt:'#4ac0a0',pants:'#2a2a3a'}},{an:'dog'}],
 future:[{fig:{skin:'#e8c0a0',hair:'#c0d8ff',hs:'short',shirt:'#e8eef8',pants:'#8a9ab8',glasses:1},hov:1},{fig:{robot:1}},{an:'robodog'}],
 nano:[{fig:{holo:1,skin:'#9ff0ff',hair:'#5ae0ff',shirt:'#7fe8ff',pants:'#5ab8d0'}},{fig:{skin:'#e8c8b0',hair:'#ffffff',hs:'bun',shirt:'#f4fbff',dress:1}},{an:'robodog'}]};
function walkerLogic(t){const L=WALK[TM.view];if(!L)return;if(TM.wkCD>0)TM.wkCD--;else if(TM.ents.filter(e=>e.k==='walker').length<5&&P.dist<ERA_PX-600){const d=pick(L),near=Math.random()<0.35;
  TM.ents.push({k:'walker',d:d,x:P.dist+W+rnd(20,160),y:near?ROADB+7+rnd(0,4):ROADT-1-rnd(0,3),vx:pick([-1,1])*rnd(0.2,0.55)*(d.an==='horse'||d.an==='deer'?1.6:1),ph:rnd(0,6),scare:0});TM.wkCD=rnd(110,260)|0;}
 for(const e of TM.ents){if(e.k!=='walker')continue;if(K.honkP&&Math.abs(e.x-P.dist-56)<260&&e.d.an){e.vx=(e.x>P.dist+56?1:-1)*2.2;e.scare=60;}if(e.scare>0)e.scare--;e.x+=e.vx;e.ph+=Math.abs(e.vx)*0.28;}
 TM.ents=TM.ents.filter(e=>e.k!=='walker'||(e.x>P.dist-200&&e.x<P.dist+W+400));}
function drawWalker(g,e,sx,t){const d=e.d,dir=e.say?(e.x>P.dist+56?-1:1):e.vx<0?-1:1;g.save();g.translate(sx,e.y);g.scale(dir,1);
 if(d.fig){if(d.hov){ell(g,'rgba(120,235,255,0.5)',0,-2,8,1.6);frr(g,'#3a4a6a',-7,-4,14,2,1);g.translate(0,-4);}npcFig(g,0,0,d.fig,t+e.ph*20,e.say?((t>>5)%3?'stand':'wave'):'walk');}
 else if(d.an==='compy')compy(g,0,0,t,e.ph);else if(d.an==='deer')deer(g,0,0,t,e.ph);else if(d.an==='horse')horse(g,0,0,t,e.ph,'#7a4a2a');else if(d.an==='dog')dog(g,0,0,t,e.ph);
 else if(d.an==='robodog')dog(g,0,0,t,e.ph,'#c4ccd6',true);else if(d.an==='cat')cat(g,0,0,t);else if(d.an==='pigeon')pigeon(g,0,0,t);g.restore();}

/* -- korabeli járművek a sávokban (lassabbak: előzni kell) -- */
const VEH={west:{kind:'coach',v:[34,44],w:112},ww2:{kind:'truck',v:[38,48],w:104},s90:{kind:'tram',v:[24,30],w:138},future:{kind:'hcar',v:[55,70],w:92}};
function vehLogic(t){const V=VEH[TM.view];if(!V)return;if(TM.vhCD>0)TM.vhCD--;else if(P.dist<ERA_PX-900&&TM.ents.filter(e=>e.k==='veh').length<2){const ln=(Math.random()*3)|0;
  TM.ents.push({k:'veh',kind:V.kind,x:P.dist+W+80,lane:ln,y:LANE[ln]+0.04,kmh:rnd(V.v[0],V.v[1]),w:V.w,ang:0,col:pick(['#e9eef5','#ff5a8a','#5af0ff','#ffd84a'])});TM.vhCD=rnd(420,700)|0;}
 for(const e of TM.ents){if(e.k!=='veh')continue;const px=e.kmh*KPX;e.x+=px;e.ang+=px/8;
  if(Math.abs(e.y-P.y)<8&&P.dist+112>e.x&&P.dist<e.x+e.w){if(P.kmh>e.kmh+3){tmBump(4,TM.flags.vh?'Koccanás!':'Nekimentél egy lassú járműnek! Előzd meg sávváltással!','f');TM.flags.vh=1;}P.kmh=Math.min(P.kmh,e.kmh-2);P.dist=e.x-113;}}
 TM.ents=TM.ents.filter(e=>e.k!=='veh'||e.x>P.dist-300);}
function spokeWheel(g,cx,cy,r,a){g.strokeStyle='#3a2414';g.lineWidth=1.6;g.beginPath();g.arc(cx,cy,r,0,TAU);g.stroke();g.lineWidth=0.8;g.beginPath();for(let k=0;k<6;k++){const b=a+k*Math.PI/3;g.moveTo(cx,cy);g.lineTo(cx+Math.cos(b)*r,cy+Math.sin(b)*r);}g.stroke();disc(g,'#3a2414',cx,cy,1.6);}
function drawVeh(g,e,sx,t){g.save();g.translate(sx,e.y);const k=e.kind;
 if(k==='coach'){/* postakocsi: két ló, bakon a kocsis, tetőn csomagok, szíjakon lengő kocsiszekrény */
  ell(g,'rgba(0,0,0,0.22)',62,0,64,3);const sway=Math.sin(t*0.12+e.x)*0.6;
  line(g,'#3a2414',60,-17,78,-19,1.4);line(g,'#3a2414',58,-21,98,-28,0.6);line(g,'#3a2414',58,-22,110,-30,0.6);
  horse(g,92,0,t,e.ang*1.4,'#6a3a1e');horse(g,108,-1,t,e.ang*1.4+1,'#8a5a32');
  frr(g,'#3a2414',4,-17,58,2.4,1);/* alváz */
  g.save();g.translate(0,sway);
  g.fillStyle=lg(g,0,-50,0,-18,[[0,'#9a2a24'],[1,'#5a1410']]);g.beginPath();g.moveTo(8,-22);g.quadraticCurveTo(4,-34,8,-46);g.lineTo(52,-46);g.quadraticCurveTo(58,-34,52,-22);g.quadraticCurveTo(30,-17,8,-22);g.fill();
  R(g,'#d0a840',8,-46,44,1.4);R(g,'#d0a840',7,-33,47,1);frr(g,'#5a1410',4,-50,52,4,1.6);
  frr(g,'#2a1810',22,-42,16,18,1.4);frr(g,'#e8d8a8',24,-40,12,8,1);frr(g,'#e8d8a8',10,-40,9,8,1);frr(g,'#e8d8a8',41,-40,9,8,1);R(g,'#d0a840',36,-31,1.4,2);
  /* csomagok a tetőn */frr(g,'#7a5a2a',8,-58,14,8,1);frr(g,'#3a5a7a',23,-56,11,6,1);frr(g,'#6a3a2a',35,-59,13,9,1);R(g,'#2a1a0e',8,-55,40,0.8);
  /* kocsisbak */frr(g,'#3a2414',52,-34,14,3,1);line(g,'#3a2414',64,-31,60,-22,1.4);
  npcFig(g,60,-33,{skin:'#e8b890',shirt:'#3a3a3a',coat:'#4a3a2a',pants:'#2a2a2a',hat:'cowboy',hatc:'#2a2a2a',beard:'#5a3a1a',s:0.62},t,'stand');
  g.restore();
  spokeWheel(g,14,-11,11,e.ang);spokeWheel(g,50,-8.5,8.5,e.ang*1.3);}
 else if(k==='truck'){/* katonai teherautó ponyvával */
  ell(g,'rgba(0,0,0,0.25)',52,0,54,3);const o='#55603a',od=shade(o,0.72),ol=shade(o,1.15);
  frr(g,'#2a2e22',2,-14,100,3,1);
  g.fillStyle=lg(g,0,-52,0,-18,[[0,'#7a7a5a'],[1,'#5a5a40']]);g.beginPath();g.moveTo(2,-18);g.lineTo(2,-42);g.quadraticCurveTo(4,-50,14,-50);g.lineTo(58,-50);g.quadraticCurveTo(66,-50,68,-42);g.lineTo(68,-18);g.closePath();g.fill();
  for(let k2=0;k2<5;k2++)line(g,'rgba(40,40,26,0.5)',10+k2*13,-49,9+k2*13,-19,0.8);R(g,'rgba(255,255,240,0.12)',4,-47,62,1.4);line(g,'#3a3a26',2,-30,68,-30,0.5);
  frr(g,od,1,-22,68,8,1);R(g,ol,1,-22,68,1);
  /* fülke és motorháztető */
  g.fillStyle=lg(g,0,-40,0,-14,[[0,ol],[1,od]]);g.beginPath();g.moveTo(70,-14);g.lineTo(70,-38);g.quadraticCurveTo(70,-40,72,-40);g.lineTo(84,-40);g.lineTo(87,-26);g.lineTo(100,-25);g.quadraticCurveTo(104,-24,104,-20);g.lineTo(104,-14);g.closePath();g.fill();
  poly(g,'#1e2a30',[[73,-38],[83,-38],[85.4,-28],[73,-28]]);g.fillStyle='rgba(160,200,220,0.4)';g.beginPath();g.moveTo(75,-28.6);g.lineTo(78,-37.4);g.lineTo(80,-37.4);g.lineTo(77,-28.6);g.closePath();g.fill();
  R(g,od,71,-26,1,12);for(let k2=0;k2<4;k2++)R(g,od,90+k2*3,-23,1.4,7);frr(g,'#2a2e22',100,-24,5,8,1);disc(g,'#ffe8a0',101.6,-20,1.6);
  /* sárvédők */for(const wx of [18,58,88]){g.fillStyle=od;g.beginPath();g.arc(wx,-8,9.4,Math.PI,TAU);g.fill();}
  for(const wx of [18,58,88])twheel(g,wx,-7,7.5,e.ang);R(g,'#2a2e22',52,-4,10,2);}
 else if(k==='tram'){/* stúdiótúra-kisvonat: vontató + két nyitott kocsi tetővel és utasokkal */
  ell(g,'rgba(0,0,0,0.22)',68,0,72,3);
  for(let c2=0;c2<2;c2++){const ox=c2*62;
   frr(g,'#2a2a30',ox+2,-11,54,3,1);g.fillStyle=lg(g,0,-24,0,-11,[[0,'#f4efe2'],[1,'#c8c0aa']]);rrect(g,ox,-24,56,13,2.4);g.fill();R(g,'#c0303a',ox,-19,56,2.4);
   for(let s2=0;s2<8;s2++)R(g,s2%2?'#c0303a':'#ffffff',ox+s2*7,-44,7,4);g.fillStyle='rgba(0,0,0,0.25)';g.beginPath();g.moveTo(ox,-40);for(let s2=0;s2<=8;s2++)g.quadraticCurveTo(ox+s2*7-3.5,-37.6,ox+s2*7,-40);g.lineTo(ox+56,-40);g.closePath();g.fill();
   R(g,'#8a8a8a',ox+1,-40,1.4,16);R(g,'#8a8a8a',ox+54,-40,1.4,16);
   for(let s2=0;s2<4;s2++){const f={skin:['#e8b890','#c8906a','#f0c8a0','#8a5a3a'][(s2+c2)%4],hair:['#3a2a1a','#c8902a','#1a1a1a','#8a4a2a'][(s2+c2)%4],hs:s2%2?'long':'short',shirt:['#ff5a8a','#5aa0ff','#ffd84a','#5ad08a'][(s2+c2*2)%4],s:0.56,hat:s2===2?'cap':null,hatc:'#c0303a'};
    g.save();g.beginPath();g.rect(ox,-60,56,40);g.clip();npcFig(g,ox+8+s2*13,-11,f,t+s2*13,(t+s2*40)%200<40?'wave':'stand');g.restore();}
   frr(g,'#c8c0aa',ox,-24,56,4,1.6);twheel(g,ox+12,-6,5.5,e.ang);twheel(g,ox+44,-6,5.5,e.ang);}
  g.fillStyle=lg(g,0,-36,0,-10,[[0,'#ffe070'],[1,'#d8a820']]);g.beginPath();g.moveTo(124,-10);g.lineTo(124,-30);g.quadraticCurveTo(124,-36,130,-36);g.lineTo(138,-36);g.quadraticCurveTo(142,-30,142,-22);g.lineTo(142,-10);g.closePath();g.fill();
  R(g,'#1e2a34',127,-33,10,8);disc(g,'#fff3c4',141,-17,1.6);g.save();g.beginPath();g.rect(127,-33,10,8);g.clip();npcFig(g,131,-12,{skin:'#e8b890',hair:'#2a1a0a',shirt:'#c0303a',hat:'cap',hatc:'#1a1a1a',s:0.5},t,'stand');g.restore();R(g,'rgba(170,210,230,0.35)',127,-33,10,8);
  twheel(g,130,-6,6,e.ang);text(g,'STÚDIÓTÚRA',60,-50,'#c0303a',0.6,'center',null);}
 else if(k==='hcar'){const fy=-8+Math.sin(t*0.08+e.x)*1.4,col=e.col;ell(g,'rgba(120,235,255,0.35)',46,0,42,2.6);g.translate(0,fy);
  g.fillStyle=lg(g,0,-34,0,-8,[[0,shade(col,1.2)],[0.55,col],[1,shade(col,0.62)]]);g.beginPath();g.moveTo(4,-10);g.quadraticCurveTo(0,-20,12,-22);g.lineTo(34,-24);g.quadraticCurveTo(48,-37,66,-33);g.quadraticCurveTo(84,-27,91,-17);g.quadraticCurveTo(91,-10,84,-8);g.lineTo(8,-8);g.closePath();g.fill();
  ell(g,'#e8eef8',60,-24,5,2.4);disc(g,'#e8c0a0',61,-28,2.6);disc(g,'#c0d8ff',60.4,-29.4,2.4);g.fillStyle='rgba(40,90,130,0.72)';g.beginPath();g.moveTo(38,-24);g.quadraticCurveTo(50,-34,64,-31);g.quadraticCurveTo(74,-27,79,-22.4);g.closePath();g.fill();
  g.fillStyle='rgba(220,250,255,0.35)';g.beginPath();g.moveTo(44,-25.6);g.quadraticCurveTo(52,-32,58,-31.4);g.lineTo(54,-25.4);g.closePath();g.fill();
  R(g,'#5af0ff',6,-14.6,80,0.9);R(g,'rgba(255,255,255,0.4)',14,-20.6,22,0.6);frr(g,'#ffffff',85,-16.4,5,1.8,0.8);frr(g,'#ff4a6a',2,-16,4,1.6,0.6);
  for(const px of [20,70]){ell(g,'#1a2030',px,-7.4,10,2.6);ell(g,'rgba(140,240,255,0.85)',px,-5.4,8,1.3);ell(g,'rgba(140,240,255,0.25)',px,-3,10,1.4);}}
 g.restore();}

/* -- kapcsolatok: megállva mellettük a felső sávban -- */
const NPCS={
 past:[{at:0.16,kind:'babytrike',nm:'KIS TRICERATOPSZ',btn:'SIMOGATÁS',lines:[['anna','Nézd, egy dínóbébi!'],['npc','BRÚÚ?'],['petra','Megsimogathatom?'],['npc','BRÚÚ! BRÚÚ!']],rew:{fuel:1,mood:1},msg:'A kis triceratopsz boldogan kikapart egy borostyánt a földből! (+1 kedv)'},
  {at:0.3,kind:'scientist',nm:'IDŐKUTATÓ',btn:'BESZÉLGETÉS',lines:[['npc','Maguk is időutazók? Micsoda véletlen!'],['apa','A családi nyaralásunk kicsit elkanyarodott...'],['npc','Fogják ezt a borostyánt. És vigyázzanak a T-rexre!']],rew:{fuel:1,money:5000},msg:'Az időkutató adott egy borostyánt és egy régi érmét (+5 000 Ft).'}],
 stone:[{at:0.18,kind:'cavefam',nm:'ŐSEMBER CSALÁD',btn:'CSERE',lines:[['npc','UGA! TŰZ? ENNI?'],['anya','Adunk szendvicset, ha kaphatunk tűzkövet.'],['npc','UGA UGA! JÓ!']],rew:{fuel:1,mood:1},cost:{food:10},msg:'Csere: egy szendvicsért tűzkövet kaptatok! (-10 kaja, +1 kedv)'},
  {at:0.75,kind:'babymammoth',nm:'MAMUTBORJÚ',btn:'SIMOGATÁS',lines:[['petra','Egy kis mamut! Olyan szőrös!'],['npc','TRÖÖÖ!'],['anna','Megpuszilt az ormányával!']],rew:{mood:2},msg:'A mamutborjú megpuszilta a gyerekeket! (+2 kedv)'}],
 west:[{at:0.2,kind:'sheriff',nm:'SERIFF',btn:'BESZÉLGETÉS',lines:[['npc','Üdv, idegenek! Furcsa egy szekér ez.'],['apa','Csak átutazóban vagyunk, seriff.'],['npc','Ezt az aranyrögöt a folyóban találtam. Vigyék!']],rew:{fuel:1},msg:'A seriff egy aranyrögöt adott ajándékba!'},
  {at:0.72,kind:'cowboy',nm:'COWBOY ÉS LOVA',btn:'LOVAGLÁS',lines:[['anna','Felülhetek a lóra?'],['npc','Persze, kisasszony! Csak óvatosan!'],['anna','Juhééé! Lovagolok!']],rew:{mood:2},msg:'Anna körbelovagolt a ranchon! (+2 kedv)'}],
 ww2:[{at:0.15,kind:'oldlady',nm:'NÉNI BŐRÖNDDEL',btn:'SEGÍTÉS',lines:[['npc','Fiam, nincs egy falatjuk? Napok óta úton vagyok.'],['anya','Tessék, vegye el ezt a csomagot.'],['npc','Isten áldja! Ezt a benzinkannát a fiamtól kaptam, vigyék.']],rew:{fuel:1,mood:1},cost:{food:15},msg:'Segítettetek a néninek, ő egy benzinkannát adott. (-15 kaja, +1 kedv)'},
  {at:0.62,kind:'mechanic',nm:'SZERELŐ',btn:'JAVÍTÁS',lines:[['npc','Ez a kocsi furcsán néz ki... de megjavítom.'],['apa','Köszönjük, mester!'],['npc','Kész is. Jó utat, és lámpát le!']],rew:{hp:30},msg:'A szerelő megjavította az autót (+30% állapot).'}],
 s70:[{at:0.2,kind:'attendant',nm:'BENZINKUTAS',btn:'VÁSÁRLÁS',lines:[['npc','Benzin nincs, de benzinjegy van. 2000 forint.'],['apa','Megvesszük!'],['npc','Tessék. Szép napot, kedves család!']],rew:{fuel:1},cost:{money:2000},msg:'Vettetek egy benzinjegyet (-2 000 Ft).'},
  {at:0.68,kind:'disco',nm:'DISZKÓ',btn:'TÁNC',lines:[['npc','Gyertek táncolni!'],['petra','Táncolunk, táncolunk!'],['anya','Ez az én időm zenéje!']],rew:{mood:2},msg:'Az egész család táncolt a diszkóban! (+2 kedv)'}],
 s90:[{at:0.18,kind:'director',nm:'RENDEZŐ',btn:'BESZÉLGETÉS',lines:[['npc','Maguk az új statiszták? Remek arcok!'],['anya','Mi csak erre jártunk...'],['npc','Vigyenek egy filmtekercset emlékbe!']],rew:{fuel:1},msg:'A rendező egy filmtekercset adott!'},
  {at:0.8,kind:'star',nm:'FILMSZTÁR',btn:'AUTOGRAM',lines:[['anna','Kaphatok egy autogramot?'],['npc','Neked, kicsim, bármit!'],['petra','Nekem is! Nekem is!']],rew:{mood:2,money:3000},msg:'Autogram és közös fotó a sztárral! (+2 kedv, a fotót eladtátok: +3 000 Ft)'}],
 future:[{at:0.32,kind:'robot',nm:'SEGÍTŐ ROBOT',btn:'BESZÉLGETÉS',lines:[['npc','ÜDVÖZLÖM. ÉRZÉKELEK EGY ŐSI AUTÓT.'],['petra','A robot beszél!'],['npc','AJÁNDÉK: ENERGIACELLA. KELLEMES IDŐUTAZÁST.']],rew:{fuel:1},msg:'A robot egy energiacellát adott!'},
  {at:0.7,kind:'hoverkid',nm:'LEBEGŐDESZKÁS',btn:'BESZÉLGETÉS',lines:[['npc','Hűha, nektek kerekes autótok van?!'],['anna','És neked repülő deszkád!'],['npc','Kipróbálhatjátok!']],rew:{mood:2},msg:'A gyerekek kipróbálták a lebegődeszkát! (+2 kedv)'}],
 nano:[{at:0.2,kind:'hologuide',nm:'HOLOGRAM IDEGENVEZETŐ',btn:'BESZÉLGETÉS',lines:[['npc','Üdvözlöm 2500-ban! Itt mindent nanorobotok építenek.'],['anya','És mit esznek az emberek?'],['npc','Bármit! Itt egy nanomag ajándékba.']],rew:{fuel:1},msg:'A hologram egy nanomagot adott!'},
  {at:0.7,kind:'chefbot',nm:'SZAKÁCSROBOT',btn:'EBÉD',lines:[['npc','EBÉD KÉSZ. NANO-PALACSINTA.'],['petra','Hmm, ez finom!'],['anna','Kérek még!']],rew:{food:100,mood:1},msg:'A szakácsrobot megebédeltetett mindenkit! (kaja 100%, +1 kedv)'}]};
const NPCF={scientist:{skin:'#f0c8a0',hair:'#d8d8d8',hs:'short',shirt:'#f4f4f4',coat:'#f4f4f4',pants:'#4a4a5a',glasses:1},sheriff:{skin:'#e8b890',hair:'#3a2a1a',shirt:'#b07a3a',pants:'#3a4a6a',hat:'cowboy',hatc:'#3a2414',acc:'badge',beard:'#3a2a1a'},
 cowboy:{skin:'#d8a070',hair:'#5a3a1a',shirt:'#3a7a5a',pants:'#3a4a6a',hat:'cowboy',hatc:'#c8a060'},oldlady:{skin:'#f0d0b0',hair:'#c8c8c8',shirt:'#5a4a6a',dress:1,hat:'scarf',hatc:'#6a4a3a',acc:'suitcase'},
 mechanic:{skin:'#e8b890',hair:'#2a1a0a',shirt:'#3a5a8a',pants:'#3a5a8a',hat:'cap',hatc:'#2a3a5a',acc:'wrench'},attendant:{skin:'#e8b890',hair:'#5a3a1a',hs:'short',shirt:'#e8e0c0',pants:'#3a5a3a',hat:'cap',hatc:'#c0303a',belt:'#2a2a2a'},
 director:{skin:'#e8b890',hair:'#2a2a2a',beard:'#2a2a2a',shirt:'#2a2a3a',pants:'#5a4a3a',hat:'beret',acc:'mega',glasses:1},star:{skin:'#f0c8a0',hair:'#f0d070',hs:'long',shirt:'#c0203a',dress:1,glasses:1,acc:'pen'},
 robot:{robot:1},hoverkid:{skin:'#c8906a',hair:'#2a1a0a',hs:'short',shirt:'#5af0ff',pants:'#3a3a6a',s:0.8},hologuide:{holo:1,skin:'#9ff0ff',hair:'#5ae0ff',hs:'bun',shirt:'#7fe8ff',dress:1},chefbot:{robot:1,hat:'chef'}};
function npcSetup(to){const L=NPCS[to];if(!L)return;for(const c of L)TM.ents.push({k:'npc',c:c,x:c.at*ERA_PX,y:ROADT+1,st:0,t:0});}
function drawNpc(g,e,sx,t){const c=e.c,k=c.kind,gy=e.y,md=e.st===1?'wave':(t+e.x|0)%240<60?'wave':'stand';
 if(k==='babytrike'){g.save();g.translate(sx,gy);g.scale(0.6,0.6);trike(g,0,0,'#9a8a5a');g.restore();}
 else if(k==='babymammoth'){mammoth(g,sx,gy,t*0.04,0.42);}
 else if(k==='cavefam'){campfire(g,sx-16,gy);npcFig(g,sx-30,gy,{skin:'#d8a070',hair:'#3a2210',hs:'long',shirt:'#8a5a2e',pants:'#6a4422'},t,md);npcFig(g,sx,gy,{skin:'#d8a070',hair:'#5a3a1a',beard:'#5a3a1a',shirt:'#7a5030',pants:'#5a3a1e',acc:'torch'},t,'stand');npcFig(g,sx+14,gy,{skin:'#d8a070',hair:'#3a2210',shirt:'#8a5a2e',pants:'#6a4422',s:0.6},t,md);}
 else if(k==='cowboy'){horse(g,sx+24,gy,t,0,'#c8a070');npcFig(g,sx,gy,NPCF.cowboy,t,md);}
 else if(k==='disco'){frr(g,'#2a1a3a',sx-30,gy-46,60,8,2);text(g,'DISZKÓ',sx,gy-44,'#ff8ad8',0.6,'center',null);disc(g,'#d8dde4',sx,gy-52,4);if((t>>3)&1)for(let i=0;i<5;i++)R(g,pick(['#ff5a8a','#5af0ff','#ffd84a']),sx-24+i*12,gy-36+hsh(i+t)*6,1.6,1.6);
  npcFig(g,sx-14,gy,{skin:'#e8b890',hair:'#5a3a1a',hs:'afro',shirt:'#e88a2a',pants:'#3a5aa8',ph:0},t,'dance');npcFig(g,sx+10,gy,{skin:'#f0c8a0',hair:'#c8902a',hs:'long',shirt:'#d04a8a',dress:1,ph:2},t,'dance');}
 else if(k==='star'){R(g,'#c0203a',sx-24,gy-2,48,3);for(const lx of [-22,22]){line(g,'#d8c060',sx+lx,gy,sx+lx,gy-14,1.2);disc(g,'#d8c060',sx+lx,gy-14,1.4);}npcFig(g,sx,gy,NPCF.star,t,md);}
 else if(k==='hoverkid'){ell(g,'rgba(120,235,255,0.5)',sx,gy-3,9,1.6);frr(g,'#3a4a6a',sx-8,gy-6+Math.sin(t*0.1),16,2,1);npcFig(g,sx,gy-6+Math.sin(t*0.1),NPCF.hoverkid,t,md);}
 else if(k==='robot'||k==='chefbot'){if(k==='chefbot'){frr(g,'#c4ccd6',sx+10,gy-16,20,16,2);frr(g,'#ffcf40',sx+13,gy-20,14,4,1);}npcFig(g,sx,gy,NPCF[k],t,md);}
 else npcFig(g,sx,gy,NPCF[k]||{},t,md);
 if(e.st===1)person(g,sx-22,gy+3,'apa',t,'wave');
 if(e.st===2){disc(g,'#3fae5a',sx,gy-58,4);line(g,'#ffffff',sx-2,gy-58,sx-0.4,gy-56.4,1);line(g,'#ffffff',sx-0.4,gy-56.4,sx+2.4,gy-60,1);}
 else if(e.st===0&&(t>>4)&1){frr(g,'#ffd84a',sx-4,gy-62,8,8,2);text(g,'!',sx,gy-61,'#3a2a00',1,'center',null);}}
function npcNear(e){const d=e.x-(P.dist+112);return P.lane===0&&Math.abs(P.y-LANE[0])<4&&d>-10&&d<120&&P.kmh<1.5;}/* az autó előtt álljon, hogy látszódjon */
function npcLogic(t){walkerLogic(t);vehLogic(t);factLogic(t);const T=G.trip;TM.cbtn=null;let near=null;
 for(const e of TM.ents){if(e.k!=='npc')continue;const d=e.x-(P.dist+112);
  if(e.st===0&&!e.hint&&d<1100&&d>200){e.hint=1;flash(e.c.nm.charAt(0)+e.c.nm.slice(1).toLowerCase()+' az út szélén: állj meg előtte a felső sávban!','#ffd84a',260);tone(880,0.08,'sine',0.05);}
  if(e.st===0&&npcNear(e))near=e;
  if(e.st===1){e.t++;P.kmh=0;P.cruise=0;const L=e.c.lines,i=Math.floor(e.t/110);e.say=null;
   if(i<L.length){const [w,txt]=L[i];if(w==='npc')e.say=txt;else if(e.t%110===1)say(txt,w);if(e.t%110===1&&w==='npc')tone(w==='npc'?520:660,0.06,'triangle',0.04);}
   else{e.st=2;const r=e.c.rew||{},c=e.c.cost||{};if(c.food)T.food=Math.max(0,T.food-c.food);if(c.money)book(-c.money,'other','Időutazás: '+e.c.nm.toLowerCase());
    if(r.fuel)TM.fuel=(TM.fuel|0)+r.fuel;if(r.mood)T.mood=Math.min(5,T.mood+r.mood);if(r.money)book(r.money,'income','Időutazás: '+e.c.nm.toLowerCase());if(r.food)T.food=Math.max(T.food,r.food);if(r.hp){T.hp=Math.min(100,hpOf(T)+r.hp);P.sparkle=90;}
    stat('npcs');SFX.cash();vib(30);flash(e.c.msg+(r.fuel?' Időüzemanyag: '+TM.fuel+'/'+TM_NEED:''),'#7cff9c',340);if(r.mood)cheerUp(T.mood);P.hide.apa=0;
    if(r.fuel&&TM.fuel===TM_NEED){tone(660,0.12,'sine',0.06);tone(990,0.18,'sine',0.06,0.13);}}}}
 if(near){const tap=TAPD&&TM.cbtnR&&inRect(TAPD,TM.cbtnR);TM.cbtn=near;if(tap)TAPD=null;if(K.enterKey||K.helpTap||tap){K.enterKey=false;K.helpTap=false;near.st=1;near.t=0;P.cruise=0;P.hide.apa=1;SFX.click();vib(15);}}}
function npcUI(g,t){TM.cbtnR=null;for(const e of TM.ents){if((e.k!=='npc'&&e.k!=='walker')||!e.say)continue;const sx=e.x-P.dist+PX,txt=e.say.toUpperCase(),w=Math.min(W-20,textW(txt)+10),bx=clamp(sx-w/2,6,W-6-w),by=e.y-98;
  frr(g,'#ffffff',bx,by,w,14,5);poly(g,'#ffffff',[[clamp(sx-4,bx+4,bx+w-12),by+13],[clamp(sx+4,bx+12,bx+w-4),by+13],[clamp(sx,bx+8,bx+w-8),by+19]]);g.strokeStyle='#1a1a1a';g.lineWidth=0.6;rrect(g,bx,by,w,14,5);g.stroke();text(g,txt,bx+w/2,by+4,'#1a1a1a',1,'center',null);}
 const e=TM.cbtn;if(!e)return;const sx=e.x-P.dist+PX,lbl=e.c.btn+' (ENTER)',w=textW(lbl)+26,bx=clamp(sx-w/2,6,W-6-w),by=e.y-80,p=0.5+0.5*Math.sin(t*0.15);
 frr(g,'rgba(8,11,18,0.85)',bx,by,w,17,7);g.strokeStyle='rgba(124,255,156,'+(0.5+p*0.5)+')';g.lineWidth=1;rrect(g,bx,by,w,17,7);g.stroke();hsIcon(g,bx+10,by+8.5,0.55);text(g,lbl,bx+18,by+5,'#bff5cf',1,'left',null);TM.cbtnR=[bx-4,by-4,w+8,25];}
ERA_ENT.npc=drawNpc;ERA_ENT.walker=drawWalker;ERA_ENT.veh=drawVeh;ERA_ENT.chaser=drawChaser;ERA_ENT.meteor=drawMeteor;

/* =========================================================
   v2.52: több izgalom (kardfogú tigris, lovas banditák, meteorzápor) és érdekességek a járókelőktől
   ========================================================= */
const CHASE={tiger:{at:0.42,v:74,msg:'Kardfogú tigris üldöz! Gyorsíts, és dudálj rá!',who:['Apa, egy tigris!!!','petra'],hit:'A tigris beleharapott a lökhárítóba!',gone:'Leráztuk a kardfogú tigrist!'},
 bandit:{at:0.5,v:70,msg:'Lovas banditák! Gyorsíts, különben kirabolnak!',who:['Banditák! Taposs bele!','anya'],hit:'A banditák elvittek 3 000 Ft-ot!',gone:'Leráztuk a banditákat!'}};
function chaseLogic(t,kind){const C=CHASE[kind],T=G.trip;if(!C)return;
 if(!TM.flags.ch&&P.dist>C.at*ERA_PX&&P.dist<ERA_PX-1400){TM.flags.ch=1;TM.chase={k:'chaser',kind:kind,x:P.dist-320,lane:P.lane,y:LANE[P.lane],kmh:38,stun:0,ph:0,hit:0};TM.ents.push(TM.chase);
  G.shake=5;if(kind==='tiger')tone(180,0.5,'sawtooth',0.08,0,-80);else{tone(900,0.08,'square',0.05);tone(700,0.1,'square',0.05,0.1);}flash(C.msg,'#ff8a5a',340);say(C.who[0],C.who[1]);P.scare=1;}
 const r=TM.chase;if(!r)return;if(r.stun>0){r.stun--;r.kmh=lerp(r.kmh,22,0.06);}else r.kmh=lerp(r.kmh,C.v,0.02);r.x+=r.kmh*KPX;r.ph+=r.kmh*0.009;if(r.hit>0)r.hit--;
 if(r.lane!==P.lane&&t%50===0)r.lane=P.lane;r.y=lerp(r.y,LANE[r.lane]+0.03,0.06);const gap=P.dist-r.x-(kind==='bandit'?28:30);
 if(K.honkP&&gap<300&&!(r.stun>0)){r.stun=90;flash(kind==='tiger'?'A duda megijesztette a tigrist!':'A duda megriasztotta a lovakat!','#9fe8ff',150);}
 if(gap<2&&Math.abs(r.y-P.y)<9&&!(r.stun>0)){r.stun=130;r.hit=30;r.x-=40;
  if(kind==='bandit'){if(!PROF.easy)book(-3000,'other','Időutazás: banditák');T.mood=Math.max(0,T.mood-1);SFX.hit();G.shake=8;vib([80,40,80]);flash(C.hit,'#ff6b6b',240);say('A pénztárcám!','apa');}
  else tmBump(5,C.hit,'r');}
 if(gap>850){TM.ents=TM.ents.filter(e=>e!==r);TM.chase=null;flash(C.gone,'#7cff7c',200);say('Ez izgalmas volt!','anna');}}
function sabreCat(g,x,gy,ph,hit){const c='#c8903a',d='#9a6a28',sw=Math.sin(ph);g.save();g.translate(x,gy);ell(g,'rgba(0,0,0,0.22)',0,0,20,2.2);
 const lgc=(hx,a,col,fr)=>{line(g,col,hx,-13,hx+a*3+(fr?1:-1),-6,3.4);line(g,col,hx+a*3+(fr?1:-1),-6,hx+a*5,-1.2,2.4);ell(g,col,hx+a*5+1,-1,2.2,1.1);};
 lgc(-10,Math.sin(ph+Math.PI),d,false);lgc(10,Math.sin(ph),d,true);
 g.strokeStyle=c;g.lineWidth=2.4;g.lineCap='round';g.beginPath();g.moveTo(-15,-16);g.quadraticCurveTo(-21,-14+sw*2,-22,-8);g.stroke();
 g.fillStyle=lg(g,0,-22,0,-8,[[0,'#dcaa54'],[0.6,c],[1,'#e8d0a0']]);g.beginPath();g.moveTo(-16,-14);g.quadraticCurveTo(-16,-21,-8,-20);g.quadraticCurveTo(2,-18.6,10,-21);g.quadraticCurveTo(17,-21,17,-14);g.quadraticCurveTo(14,-9,8,-9.6);g.quadraticCurveTo(-4,-8.4,-12,-9.6);g.quadraticCurveTo(-16,-10,-16,-14);g.fill();
 for(let k=0;k<5;k++)line(g,'rgba(110,70,20,0.45)',-10+k*5,-19.4,-11+k*5,-15,1);
 g.fillStyle=c;g.beginPath();g.ellipse(18,-19,6,5,0,0,TAU);g.fill();poly(g,c,[[14,-22.6],[15,-26],[17.4,-23.4]]);ell(g,'#e8d0a0',22,-16.6,3.4,2.4);
 const jo=hit>0?0.45:0.1;g.save();g.translate(20,-16);g.rotate(jo);ell(g,'#e8d0a0',1.4,1.6,3,1.4);g.restore();
 poly(g,'#fffbe8',[[20.4,-15.6],[21.4,-8.6],[22.4,-15.4]]);poly(g,'#fffbe8',[[22.6,-15.4],[23.2,-10.4],[24,-15.2]]);
 disc(g,'#ffd84a',19.4,-20.6,1);disc(g,'#1a1a1a',19.8,-20.6,0.45);disc(g,'#3a2010',24.6,-17.4,0.7);
 lgc(-13,Math.sin(ph),c,false);lgc(7,Math.sin(ph+Math.PI),c,true);g.restore();}
function drawChaser(g,e,sx,t){if(e.kind==='tiger'){sabreCat(g,sx,e.y,e.ph,e.hit);return;}
 for(const [ox,oy,c,sh] of [[-34,-3,'#4a2a14','#6a3a3a'],[0,0,'#7a4a24','#3a3a5a']]){const ph=e.ph+ox*0.1;horse(g,sx+ox,e.y+oy,t,ph,c);
  npcFig(g,sx+ox-2,e.y+oy-16+Math.abs(Math.sin(ph))*-1.2,{skin:'#d8a070',hair:'#2a1a0a',shirt:sh,pants:'#3a2a1a',hat:'cowboy',hatc:'#2a1a10',acc:'scarf',s:0.72,legs:1},t,'stand');
  poly(g,'#7a2a2a',[[sx+ox-0.2,e.y+oy-44.6],[sx+ox+3.6,e.y+oy-44.4],[sx+ox+3.4,e.y+oy-42],[sx+ox+1,e.y+oy-41.4]]);}}
/* meteorzápor 2126-ban: a sávban felvillanó jel mutatja, hová csapódik */
function meteorLogic(t){const fr=P.dist+112;if(TM.mtCD>0)TM.mtCD--;else if(P.dist>0.3*ERA_PX&&P.dist<ERA_PX-1200){const ln=(Math.random()*3)|0,lead=Math.max(60,P.kmh*KPX*100);
  TM.ents.push({k:'meteor',x:P.dist+56+lead+rnd(-40,60),lane:ln,y:LANE[ln]+0.05,t:100,boom:0});TM.mtCD=rnd(150,260)|0;if(!TM.flags.mt){TM.flags.mt=1;flash('Meteorzápor! A piros jel mutatja, hová csapódik: válts sávot!','#ff8a5a',320);say('Hullócsillagok? Nem, ezek felénk jönnek!','anna');}}
 for(const e of TM.ents){if(e.k!=='meteor')continue;if(e.t>0){e.t--;if(e.t===0){e.boom=40;G.shake=Math.max(G.shake,5);noise(0.4,0.3,0,900);
    if(Math.abs(P.y-e.y)<10&&e.x>P.dist-6&&e.x<fr+6)tmBump(6,TM.flags.mh?'Meteortalálat!':'Eltalált egy kis meteor! Figyeld a piros jelet, és válts sávot!','f'),TM.flags.mh=1;}}else if(e.boom>0)e.boom--;}
 TM.ents=TM.ents.filter(e=>e.k!=='meteor'||e.t>0||e.boom>0);}
function drawMeteor(g,e,sx,t){const y=e.y;if(e.t>0){const u=1-e.t/100,p=0.5+0.5*Math.sin(t*0.5);g.strokeStyle='rgba(255,60,80,'+(0.4+0.5*p)+')';g.lineWidth=1.2;g.beginPath();g.ellipse(sx,y,8+u*4,2.4+u,0,0,TAU);g.stroke();
  line(g,'rgba(255,60,80,0.7)',sx-5,y,sx+5,y,0.8);const my=y-220*(1-u),mx=sx+120*(1-u);
  g.fillStyle='rgba(255,170,80,0.35)';g.beginPath();g.moveTo(mx,my-3);g.lineTo(mx+40,my-40);g.lineTo(mx+46,my-34);g.lineTo(mx+3,my+3);g.closePath();g.fill();disc(g,'#ffcf70',mx,my,3.6);disc(g,'#6a4a3a',mx,my,2.4);glow(g,mx,my,10,'rgba(255,160,60,0.6)');}
 else{const b=e.boom/40;glow(g,sx,y-4,26*(1-b)+8,'rgba(255,180,80,'+(0.8*b).toFixed(2)+')');for(let k=0;k<8;k++){const a=k*0.8,r=(1-b)*22;disc(g,'rgba(120,100,90,'+(0.7*b).toFixed(2)+')',sx+Math.cos(a)*r,y-4+Math.sin(a)*r*0.4-(1-b)*8,2+(1-b)*3);}ell(g,'rgba(40,30,30,0.5)',sx,y,9,2);}}
/* érkezéskori érdekességek: ha az autó áll a felső sávban egy járókelő mellett, megáll és mesél */
const ERA_FACTS={
 past:['A T-rex harapása erősebb volt bármelyik ma élő állaténál.','A krétakor végén egy óriási meteor csapódott a Földbe.','A triceratopsz három szarvval védekezett a ragadozók ellen.','Az első virágos növények a krétakorban nyíltak.','A borostyán megkövesedett fagyanta, néha rovar van benne.','A pteroszauruszok nem dínók voltak, hanem repülő hüllők.'],
 stone:['A mamutokat vastag szőr védte a jégkorszak hidegében.','Az ősemberek kovakőből pattintottak szerszámot.','A tűz melegített, megvédett, és megsütötte az ételt.','A barlangrajzokat földfestékkel és szénnel festették.','A kutya volt az első háziállat, már a kőkorban velünk élt.','A kardfogú tigris agyara 20 centi hosszú is lehetett.'],
 west:['A postakocsi naponta kb. 100 km-t tett meg, lovat váltva.','A gőzmozdony kazánját szénnel fűtötték.','Az ördögszekér kiszáradt növény, amit a szél görget.','A cowboyok hónapokig terelték a marhacsordákat.','Az aranyláz idején a folyók homokjából mosták az aranyat.','A seriff vigyázott a város rendjére.'],
 ww2:['Elsötétítéskor minden lámpát lekapcsoltak éjjel.','A fényszórókra réses takarót tettek, hogy alig világítson.','Sok autó fagázzal ment, mert alig volt benzin.','A híreket a rádióból hallották az emberek.','Légiriadókor az óvóhelyre mentek az emberek.','Az élelmet és a benzint jegyre adták.'],
 s70:['1973-ban kitört az olajválság, megdrágult a benzin.','Ekkor volt divat a diszkózene és a trapéznadrág.','Az új autóra akár évekig is várni kellett.','Telefonálni gyakran telefonfülkéből lehetett.','A kazettás magnó ekkor terjedt el.','Kevés autóban volt öv a hátsó ülésen.'],
 s90:['Az első mobiltelefonok akkorák voltak, mint egy tégla.','A filmeket még filmszalagra forgatták.','A veszélyes jeleneteket kaszkadőrök csinálják.','Ekkor kerültek mozikba az első számítógépes trükkök.','Otthon videókazettáról néztük a filmeket.','Az internet ekkor kezdett elterjedni.'],
 future:['2126-ban az autók mágneses párnán lebegnek.','A városban a napfény adja az áramot.','A robotkutyát sosem kell sétáltatni, de szeret játszani.','Itt a forgalmat a város számítógépe irányítja.','Az energiacella egy hétig hajtja a lebegőautót.','A jövőben a házak tetején kertek vannak.'],
 nano:['A nanorobotok kisebbek egy porszemnél.','Itt a házak maguktól nőnek, mint a kristályok.','A lebegő szigeteket mágneses mező tartja.','A nanomagból bármi felépülhet, amit megtervezel.','A hologram idegenvezető hatvan nyelven beszél.','A nanofelhő a levegőt is tisztítja.']};
function factLogic(t){const F=ERA_FACTS[TM.view];if(!F)return;if(TM.fcCD>0)TM.fcCD--;
 const still=P.kmh<1.5&&P.lane===0&&Math.abs(P.y-LANE[0])<5;
 for(const e of TM.ents){if(e.k==='walker'&&e.say&&--e.sayT<=0){e.say=null;e.vx=e.vx0||e.vx;}}
 if(!still||TM.fcCD>0||TM.cbtn)return;
 let best=null,bd=1e9;for(const e of TM.ents){if(e.k!=='walker'||!e.d.fig||e.y>ROADT+4||e.say)continue;const d=Math.abs(e.x-(P.dist+150));if(d<150&&d<bd){bd=d;best=e;}}
 if(!best)return;TM.fi=((TM.fi|0)+1)%F.length;const f=F[(TM.fi+((TM.fs|0)))%F.length];best.vx0=best.vx;best.vx=(best.vx>0?1:-1)*0.0001;best.say=f;best.sayT=330;TM.fcCD=420;
 tone(640,0.06,'triangle',0.04);if(!TM.flags.fact){TM.flags.fact=1;flash('Érdekesség: ha megállsz egy járókelő mellett, mesél a koráról.','#9fe8ff',260);}stat&&stat('facts');}
