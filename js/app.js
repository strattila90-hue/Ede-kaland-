'use strict';
/* =========================================================
   APP – natív menük, haptika, kezelőszervek, telepítés, megosztás,
   frissítés százalékkal, offline működés
   ========================================================= */
/* ha egy elem hiányzik (pl. régi oldal + új szkript keveredése frissítéskor), ne álljon le az egész menü */
const NOEL=document.createElement('div');const $=id=>document.getElementById(id)||NOEL;
const haptic=(ms)=>{try{if(navigator.vibrate)navigator.vibrate(ms||12);}catch(e){}};
holdBtn('bGas','gas');holdBtn('bBr','brake');
tapBtn('bUp',()=>K.upP=true);tapBtn('bDn',()=>K.dnP=true);holdBtn('bHonk','horn');tapBtn('bHaz',()=>K.hazP=true);tapBtn('bPause',()=>K.pauseP=true);
tapBtn('bRadio',()=>K.radioP=true);tapBtn('bFog',()=>K.fogP=true);holdBtn('bFlash','flash');tapBtn('bSos',()=>K.sosP=true);tapBtn('bHb',()=>K.hbP=true);
/* egyetlen világításgomb: rövid érintés = következő fokozat, nyomva tartva = fénykürt */
{const el=$('bLight');let tm=0,held=false,down=false;const on=e=>{e.preventDefault();e.stopPropagation();initAudio();if(down)return;down=true;held=false;el.classList.add('on');haptic(10);clearTimeout(tm);tm=setTimeout(()=>{if(down){held=true;K.flash=true;haptic(25);}},380);};
 const off=e=>{e.preventDefault();if(!down)return;down=false;clearTimeout(tm);el.classList.remove('on');if(held)K.flash=false;else K.lightP=true;held=false;};
 el.addEventListener('touchstart',on,{passive:false});el.addEventListener('touchend',off,{passive:false});el.addEventListener('touchcancel',off,{passive:false});el.addEventListener('mousedown',on);el.addEventListener('mouseup',off);el.addEventListener('mouseleave',e=>{if(down)off(e);});}
function goHome(){if(G.state!=='play')return;elog('info','Főmenü gomb (mentés)');if(MG)endMini();if(P)save(P.dist);G.paused=false;closeLedger&&G.ledger&&closeLedger();G.state='title';G.st=0;G.menu=0;engine(0,0);MENU_SIG='?';
 toast('Játékállás elmentve: '+fmt(G.trip.km,1)+' km, '+fmt(G.trip.money)+' Ft. A Folytatás gombbal innen indulsz tovább.',3600);}
function autoSave(){try{if(G.state==='play'&&P)save(P.dist);}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)autoSave();});window.addEventListener('pagehide',autoSave);
tapBtn('bHome',goHome);tapBtn('bGps',()=>{if(typeof openGPS==='function')openGPS();});tapBtn('bGpsBig',()=>{if(typeof openGPS==='function')openGPS();});if(isTouch)document.body.classList.add('touchui');
{const el=$('bCruise');let tm=null,long=false;const down=e=>{e.preventDefault();e.stopPropagation();initAudio();long=false;el.classList.add('on');tm=setTimeout(()=>{long=true;haptic(25);const b=$('cruiseBar');b.style.display=b.style.display==='flex'?'none':'flex';},450);};
 const up=e=>{e.preventDefault();clearTimeout(tm);el.classList.remove('on');if(!long){haptic(12);K.cruiseTap=true;$('cruiseBar').style.display='none';}};
 el.addEventListener('touchstart',down,{passive:false});el.addEventListener('touchend',up,{passive:false});el.addEventListener('mousedown',down);el.addEventListener('mouseup',up);}
document.querySelectorAll('#cruiseBar button').forEach(b=>{const go=e=>{e.preventDefault();haptic(12);K.cruiseSet=+b.dataset.v;$('cruiseBar').style.display='none';};b.addEventListener('touchstart',go,{passive:false});b.addEventListener('mousedown',go);});
document.querySelectorAll('#touch .ctl').forEach(el=>{el.addEventListener('touchstart',()=>haptic(10),{passive:true});});
function toast(msg,ms){const t=$('toast');t.textContent=msg;t.style.opacity=1;clearTimeout(toast.h);toast.h=setTimeout(()=>t.style.opacity=0,ms||2600);}
const SITE='https://strattila90-hue.github.io/Ede-kaland-/',APK_URL='https://github.com/strattila90-hue/Ede-kaland-/releases/download/apk/csaladi-vakacio.apk';
const isStandalone=()=>!!NTV||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true;
/* teljes képernyő és fekvő tájolás (ahol a rendszer engedi) */
let fsTried=false;
function goFullscreen(){if(fsTried||!isTouch)return;fsTried=true;const el=document.documentElement;
 try{const p=el.requestFullscreen?el.requestFullscreen({navigationUI:'hide'}):el.webkitRequestFullscreen?el.webkitRequestFullscreen():null;
  if(p&&p.then)p.then(()=>{if(screen.orientation&&screen.orientation.lock)screen.orientation.lock('landscape').catch(()=>{});}).catch(()=>{});}catch(e){}}
window.addEventListener('pointerdown',()=>{if(!isStandalone())goFullscreen();},{once:false,passive:true});
document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('dblclick',e=>e.preventDefault());
/* telepítés */
let deferredPrompt=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;MENU_SIG='?';});
window.addEventListener('appinstalled',()=>{deferredPrompt=null;toast('Telepítve! Megtalálod a kezdőképernyőn.');});
async function doInstall(){if(isStandalone()){toast('A játék már telepítve van.');return;}if(location.protocol.startsWith('http')){openInstall();return;}
 if(deferredPrompt){deferredPrompt.prompt();try{const r=await deferredPrompt.userChoice;if(r.outcome==='accepted')toast('Telepítés folyamatban...');}catch(e){}deferredPrompt=null;return;}
 const ios=/iphone|ipad|ipod|macintosh/i.test(navigator.userAgent)&&'ontouchend' in document;
 toast(ios?'iPhone / iPad: Safari Megosztás gomb, majd „Főképernyőhöz adás”':'Böngésző menü (⋮), majd „Alkalmazás telepítése”',6000);}

/* ---- telepítési ablak: megosztott linkről azonnal, böngészőből minden indításkor felajánlja ---- */
const UA=navigator.userAgent,IOS=/iphone|ipad|ipod/i.test(UA)||(/macintosh/i.test(UA)&&'ontouchend' in document),IPAD=/ipad/i.test(UA)||(/macintosh/i.test(UA)&&'ontouchend' in document),
 MIB=/MiuiBrowser|XiaoMi\/|HeyTapBrowser|OppoBrowser|VivoBrowser|UCBrowser/i.test(UA),INAPP=MIB||/FBAN|FBAV|FB_IAB|Instagram|Messenger|Line\/|TikTok|Snapchat|MicroMessenger|; wv\)/i.test(UA),ANDROID=/android/i.test(UA);
/* Xiaomi (MIUI / HyperOS): a Chrome-ból telepített ikon csak akkor indul, ha a Chrome-nak megvan két extra engedélye */
const XIAOMI_TIP="Ha az ikonra koppintva semmi nem történik: 1) A legbiztosabb út minden telefonon: töröld az ikont, nyisd meg a linket a Chrome-ban, ⋮ menü → „Hozzáadás a kezdőképernyőhöz” → válaszd a „Parancsikon létrehozása” lehetőséget (nem a „Telepítés”-t). Ez az ikon a Chrome-ban nyitja meg a játékot, és így is offline működik. 2) Ha a telefon beállításaiban a Chrome-nál találsz „Parancsikonok a kezdőképernyőn” vagy „Felugró ablakok háttérben” engedélyt (Xiaomi, Redmi, POCO: Alkalmazások → Chrome → Engedélyek / Egyéb engedélyek), kapcsold be, és telepítsd újra.";
const SHARE_SVG='<svg viewBox="0 0 24 24"><path d="M12 3v12M7 8l5-5 5 5" fill="none" stroke="#7fb2ff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><rect x="5" y="10" width="14" height="11" rx="2.5" fill="none" stroke="#7fb2ff" stroke-width="2"/></svg>';
const ADD_SVG='<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4" fill="none" stroke="#7fb2ff" stroke-width="2"/><path d="M12 8v8M8 12h8" stroke="#7fb2ff" stroke-width="2.2" stroke-linecap="round"/></svg>';
function instSteps(list){const el=$('instSteps');el.innerHTML=list.map((s,i)=>'<div class="st"><b>'+(i+1)+'</b>'+(s[1]||'')+'<span>'+s[0]+'</span></div>').join('');el.classList.add('on');}
function openInstall(){if(isStandalone()||location.protocol==='file:')return;const go=$('instGo'),arrow=$('instArrow');arrow.classList.remove('on');$('instSteps').classList.remove('on');go.style.display='';
 if(INAPP){$('instSub').textContent=MIB?'Ebből a böngészőből (pl. Xiaomi Mi Böngésző) telepítve az ikon gyakran nem indul el. Nyisd meg a Chrome-ban, és ott telepítsd!':'Ez egy alkalmazáson belüli böngésző (pl. Messenger, Facebook), itt nem lehet telepíteni. Nyisd meg a linket a rendes böngészőben!';
  go.textContent=ANDROID?'Megnyitás Chrome-ban':'Link másolása';instSteps(IOS?[['Koppints a jobb felső ⋯ menüre'],['Válaszd: „Megnyitás Safariban” / „Megnyitás böngészőben”'],['Ott koppints a telepítésre']]:[['Koppints a „Megnyitás Chrome-ban” gombra'],['A Chrome-ban jóváhagyod a telepítést']]);}
 else if(IOS){$('instSub').textContent='iPhone-on és iPaden az Apple nem engedi az automatikus telepítést, de három koppintás az egész:';go.style.display='none';
  instSteps([['Koppints a <b style="display:inline;background:none;width:auto">Megosztás</b> gombra'+(IPAD?' (fent)':' (lent középen; ha nem látod, előbb a ⋯ gombra)'),SHARE_SVG],['Görgess le: „Főképernyőhöz adás”',ADD_SVG],['Jobb fent: „Hozzáadás”. Kész, az ikon a kezdőképernyőn van!']]);
  arrow.innerHTML=ico('download');arrow.style.transform=IPAD?'rotate(180deg)':'';arrow.style.cssText=IPAD?'top:6px;right:120px':'bottom:6px;left:calc(50% - 12px)';arrow.classList.add('on');}
 else{$('instSub').textContent='Egy érintés, és úgy fut, mint egy igazi alkalmazás.';go.innerHTML=ico('download')+' Telepítés most';
  if(!deferredPrompt&&!('install' in navigator))instSteps([['Ha nem jön fel az ablak: böngésző menü (⋮ vagy ⋯)'],['„Alkalmazás telepítése” vagy „Hozzáadás a kezdőképernyőhöz”']]);}
 $('instHelp').style.display=ANDROID&&!IOS?'':'none';$('instTip').classList.remove('on');
 $('inst').classList.add('open');}
function closeInstall(later){$('inst').classList.remove('open');if(later){try{sessionStorage.setItem('cv-inst-later','1');}catch(e){}}}
$('instLater').addEventListener('click',e=>{e.stopPropagation();haptic(10);closeInstall(true);});
$('instGo').addEventListener('click',async e=>{e.stopPropagation();haptic(15);
 if(INAPP){const url=location.href.split('#')[0];if(ANDROID){location.href='intent://'+url.replace(/^https?:\/\//,'')+'#Intent;scheme=https;package=com.android.chrome;end';}else{try{await navigator.clipboard.writeText(url);toast('Link másolva! Illeszd be a Safariba.');}catch(_){window.prompt('Másold ki a linket:',url);}}return;}
 try{if('install' in navigator&&typeof navigator.install==='function'){await navigator.install();closeInstall(false);return;}}catch(err){if(err&&err.name==='AbortError'){closeInstall(true);return;}}
 if(deferredPrompt){deferredPrompt.prompt();try{const r=await deferredPrompt.userChoice;closeInstall(r.outcome!=='accepted');if(r.outcome==='accepted')toast('Telepítés folyamatban...');}catch(_){}deferredPrompt=null;return;}
 instSteps([['Böngésző menü (⋮ vagy ⋯) jobb fent'],['„Alkalmazás telepítése” vagy „Hozzáadás a kezdőképernyőhöz”']]);toast('A böngésző menüjéből telepítheted.',3500);});
$('inst').addEventListener('pointerdown',e=>e.stopPropagation());
window.addEventListener('appinstalled',()=>{closeInstall(false);toast('Telepítve! Az ikon a kezdőképernyőn van.',4000);});
$('instHelp').addEventListener('click',e=>{e.stopPropagation();haptic(10);$('instTip').classList.toggle('on');});
/* magától csak egyszer jön fel: ha megosztott linkről nyílik meg a játék először ezen a készüléken. Utána a főmenü mindig szabad, telepíteni a Telepítés gombbal lehet. */
{const viaLink=/[?&]install=1/.test(location.search);let shown=false;try{shown=localStorage.getItem('cv-inst-auto')==='1';}catch(e){}
 if(!isStandalone()&&location.protocol.startsWith('http')&&viaLink&&!shown)window.addEventListener('load',()=>setTimeout(()=>{if(!isStandalone()){openInstall();try{localStorage.setItem('cv-inst-auto','1');}catch(e){}}},900));
 if(viaLink)try{history.replaceState(null,'',location.pathname);}catch(e){}}
async function doShare(){const url=NTV?SITE+'?install=1':location.href.split('#')[0].split('?')[0]+'?install=1';
 if(NTV){try{NTV.share('Gyere velünk Európa körútra! Családi autós kalandjáték.\nBöngészőben: '+url+'\nAndroid-alkalmazás: '+APK_URL);}catch(e){}return;}const data={title:'Családi Vakáció',text:'Gyere velünk Európa körútra! Családi autós kalandjáték.',url:url};
 try{if(navigator.share){await navigator.share(data);return;}await navigator.clipboard.writeText(url);toast('A link a vágólapra másolva!');}
 catch(e){if(e&&e.name==='AbortError')return;try{window.prompt('Másold ki a linket:',url);}catch(_){}}}
/* frissítés százalékkal */
let updating=false,updPct=0,updLabel='Frissítés',newVer=null;
function verCmp(a,b){const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<3;i++){const d=(x[i]||0)-(y[i]||0);if(d)return d;}return 0;}
function setUpd(p,l){updPct=p;if(l)updLabel=l;const b=document.querySelector('[data-a="update"]');if(b){b.querySelector('.fill').style.width=p+'%';b.querySelector('.lbl').textContent=updLabel;}}
/* APK megosztása: az alkalmazásban magát a telepített APK-fájlt küldi el (internet nélkül is, pl. Quick Share), máshol a letöltési linket */
async function shareApk(){elog('info','APK megosztása');
 if(NTV&&typeof NTV.shareApk==='function'){try{NTV.shareApk();return;}catch(e){}}
 const t='Családi Vakáció Android-alkalmazás. Letöltés után koppints a fájlra a telepítéshez: '+APK_URL;
 if(NTV){try{NTV.share(t);}catch(e){}return;}
 try{if(navigator.share){await navigator.share({title:'Családi Vakáció APK',text:'Családi Vakáció Android-alkalmazás. Letöltés után koppints a fájlra a telepítéshez.',url:APK_URL});return;}}catch(e){if(e&&e.name==='AbortError')return;}
 try{await navigator.clipboard.writeText(APK_URL);toast('Az APK letöltési linkje a vágólapra másolva!');}catch(e){toast(APK_URL,6000);}}
/* APK háttérfrissítés (új alkalmazás-kerettől): a telefon magától letölti az új játékfájlokat, és csak szól, ha kész.
   'content' = új játékfájlok letöltve (újraindításkor életbe lépnek), 'apk' = új alkalmazás-keret letöltve (egy koppintás: telepítés) */
let UPD='',UPDV='',UPD_MAN=false;
const NUPD=()=>!!(NTV&&typeof NTV.checkUpdate==='function');
function nativeUpd(manual){UPD_MAN=!!manual;if(!navigator.onLine){if(manual)toast('Nincs internet. A játék offline is működik.');return;}if(manual)toast('Frissítés keresése…');try{NTV.checkUpdate();}catch(e){}}
window.cvUpdate=(k,v,m)=>{const man=UPD_MAN;UPD_MAN=false;
 if(k==='NONE'){if(man)toast('Ez a legújabb verzió (v'+APP_VERSION+').');return;}
 if(k==='READY'){UPD='content';UPDV=v;newVer=v;updLabel='Kész: v'+v+' – újraindítás';MENU_SIG='?';elog('info','Háttérfrissítés letöltve: v'+v);
  toast('Frissítés kész (v'+v+')! A következő indításkor már az új verzió fut, vagy koppints a Frissítés gombra.',6000);return;}
 if(k==='NEED_APK'){elog('info','Új alkalmazás-keret kell: v'+v+', letöltés a háttérben');if(man)toast('Új alkalmazás-verzió, letöltés a háttérben…');try{NTV.downloadApk(v);}catch(e){}return;}
 if(k==='APK_READY'){UPD='apk';UPDV=v;newVer=v;updLabel='Kész: v'+v+' – telepítés';MENU_SIG='?';elog('info','Új APK letöltve: v'+v);
  toast('Frissítés letöltve (v'+v+')! Koppints a Frissítés gombra a főmenüben, és telepítsd.',6000);return;}
 elog('info','Háttérfrissítés most nem sikerült ('+k+'): '+(m||''));if(man)toast('Most nem sikerült frissíteni, később magától újra próbálom.');};
async function checkUpdate(){if(NUPD()){if(!UPD)nativeUpd(false);return;}if((location.protocol==='file:'&&!NTV)||!navigator.onLine)return;try{const r=await fetch((NTV?SITE:'')+'version.json?t='+Date.now(),{cache:'no-store'});const v=await r.json();
 if(verCmp(v.version,APP_VERSION)>0&&newVer!==v.version){newVer=v.version;updLabel='Új verzió: v'+v.version;MENU_SIG='?';toast(NTV?'Új verzió érhető el: v'+v.version+'. Koppints a Frissítés gombra a főmenüben!':'Új verzió érhető el: v'+v.version,NTV?5000:undefined);}}catch(e){}}
/* ---- biztos frissítés ----
   1) az új service worker telepítése (ő a hálózatról tölti le a friss fájlokat a tárolóba),
   2) a tároló ellenőrzése a version.json méretei alapján,
   3) ha valami mégsem stimmel: tiszta újratelepítés (régi tároló és service worker törlése, újratöltés). */
async function swInstallNew(){if(!('serviceWorker' in navigator))return false;const reg=await navigator.serviceWorker.getRegistration();if(!reg)return false;
 try{await reg.update();}catch(e){return false;}const w=reg.installing||reg.waiting;if(!w)return true;
 await new Promise(res=>{const done=()=>{if(w.state==='activated'||w.state==='redundant')res();};w.addEventListener('statechange',done);done();setTimeout(res,20000);});return true;}
async function cacheMatches(v){try{const c=await caches.open('csaladi-vakacio');for(const n of Object.keys(v.files||{})){const r=await c.match(n,{ignoreSearch:true});if(!r)return false;const b=await r.blob();if(v.files[n]&&b.size!==v.files[n])return false;}return true;}catch(e){return false;}}
async function cleanReinstall(why){elog('info','Tiszta újratelepítés: '+why,true);if(G.state==='play'&&P)try{save(P.dist);}catch(e){}
 try{const r=await navigator.serviceWorker.getRegistration();if(r)await r.unregister();}catch(e){}
 try{const ks=await caches.keys();await Promise.all(ks.filter(k=>k.startsWith('csaladi-vakacio')).map(k=>caches.delete(k)));}catch(e){}
 location.reload();}
/* APK: a játékfájlok az alkalmazásban vannak; frissítéskor az új APK-t töltjük le (ugyanazzal az aláírással, a mentés megmarad) */
async function apkUpdate(){if(NUPD()){if(UPD==='content'){try{if(G.state==='play'&&P)save(P.dist);}catch(e){}elog('info','Váltás az új verzióra: v'+UPDV,true);NTV.reloadGame();return;}
  if(UPD==='apk'){NTV.installApk();return;}nativeUpd(true);return;}
 if(!navigator.onLine){toast('Nincs internet. A játék offline is működik.');return;}
 try{const r=await fetch(SITE+'version.json?t='+Date.now(),{cache:'no-store'});const v=await r.json();
  if(verCmp(v.version,APP_VERSION)>0){toast('Új verzió: v'+v.version+'. Letöltés indul, utána koppints a letöltött fájlra a telepítéshez.',5000);elog('info','APK frissítés: v'+v.version);NTV.openUrl(APK_URL);}
  else toast('Ez a legújabb verzió (v'+APP_VERSION+').');}catch(e){toast('Most nem sikerült ellenőrizni. Próbáld újra később.');}}
async function doUpdate(){if(NTV){apkUpdate();return;}if(updating)return;updating=true;
 try{if(location.protocol==='file:'||!('caches' in window)){setUpd(100,'Újratöltés... 100%');setTimeout(()=>location.reload(),400);return;}
  if(!navigator.onLine){updating=false;toast('Nincs internet. A játék offline is működik.');return;}
  setUpd(1,'Ellenőrzés... 1%');const r=await fetch('version.json?t='+Date.now(),{cache:'no-store'});const v=await r.json();
  const files=v.files||{},names=Object.keys(files),total=names.reduce((s,n)=>s+(files[n]||0),0)||1;let done=0;const cache=await caches.open('csaladi-vakacio'),got=[];/* előbb minden fájl letöltődik és méret szerint ellenőrződik, csak utána cserél: nem keveredhet régi és új */
  for(const n of names){const res=await fetch(n+'?v='+v.version+'&t='+Date.now(),{cache:'no-store'});if(!res.ok)throw new Error(n);const type=res.headers.get('content-type')||'';let blob;
   if(res.body&&res.body.getReader){const rd=res.body.getReader(),ch=[];let got=0;for(;;){const c=await rd.read();if(c.done)break;ch.push(c.value);got+=c.value.length;const p=Math.min(99,Math.floor((done+Math.min(got,files[n]))/total*100));setUpd(p,'Letöltés: '+p+'%');}blob=new Blob(ch,{type:type});}
   else blob=await res.blob();done+=files[n];if(files[n]&&blob.size!==files[n])throw new Error('stale');got.push([n,blob,type]);}
  for(const [n,blob,type] of got){await cache.put(new Request(n),new Response(blob,{headers:{'content-type':type}}));if(n==='index.html')await cache.put(new Request('./'),new Response(blob,{headers:{'content-type':type}}));}
  if('serviceWorker' in navigator){const reg=await navigator.serviceWorker.getRegistration();if(reg){try{await reg.update();}catch(e){}}}
  setUpd(100,'Kész: v'+v.version+' (100%)');haptic([20,40,20]);elog('info','Frissítés v'+v.version+'-ra, újraindul',true);toast('Frissítve: v'+v.version+'. Újraindul...');if(P&&G.state==='play')save(P.dist);setTimeout(()=>location.reload(),900);}
 catch(e){if(e&&e.message==='stale'&&navigator.onLine){setUpd(60,'Frissítés másik úton...');
   try{const v=await (await fetch('version.json?t='+Date.now(),{cache:'no-store'})).json();await swInstallNew();
    if(await cacheMatches(v)){setUpd(100,'Kész: v'+v.version);elog('info','Frissítés v'+v.version+'-ra (service workeren át), újraindul',true);if(P&&G.state==='play')save(P.dist);setTimeout(()=>location.reload(),600);return;}
    setUpd(80,'Tiszta újratelepítés...');await cleanReinstall('a tárolt fájlok nem az új verzióéi');return;}catch(_){}}
  updating=false;setUpd(0,'Frissítés');toast('Nem sikerült frissíteni. Van internetkapcsolat?');}}
/* offline működés automatikusan */
if(!NTV&&'serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
/* automatikus offline: minden fájl letöltése a háttérben, új verzió csendes letöltése */
let AO_SW=0;
async function autoOffline(){if(NTV||!('caches' in window)||!location.protocol.startsWith('http')||!navigator.onLine)return;
 try{const r=await fetch('version.json?t='+Date.now(),{cache:'no-store'});const v=await r.json();const names=Object.keys(v.files||{});const cache=await caches.open('csaladi-vakacio');
  const newer=verCmp(v.version,APP_VERSION)>0;let got=0;
  const dl=[];for(const n of names){const have=await cache.match(n,{ignoreSearch:true});if(have&&!newer)continue;const res=await fetch(n+'?v='+v.version+'&t='+Date.now(),{cache:'no-store'});if(!res.ok)throw new Error('net');
   const b=await res.blob();if(v.files[n]&&b.size!==v.files[n]){/* régi tárolt példány vagy a szerver még frissül: az új service worker tölti le */if(newer&&!AO_SW){AO_SW=1;await swInstallNew();if(await cacheMatches(v)){newVer=v.version;updLabel='Újraindítás: v'+v.version;MENU_SIG='?';toast('Új verzió letöltve (v'+v.version+'). Koppints a frissítésre, vagy indítsd újra.',4200);return;}}setTimeout(autoOffline,90000);return;}dl.push([n,b,res.headers.get('content-type')||'']);}
  for(const [n,b,ct] of dl){const h={headers:{'content-type':ct}};await cache.put(new Request(n),new Response(b,h));if(n==='index.html')await cache.put(new Request('./'),new Response(b,h));got++;}
  let first=false;try{first=!localStorage.getItem('cv-offline');localStorage.setItem('cv-offline',v.version);}catch(e){}MENU_SIG='?';
  if(newer){newVer=v.version;updLabel='Újraindítás: v'+v.version;MENU_SIG='?';toast('Új verzió letöltve (v'+v.version+'). A következő indításkor érvényes, vagy koppints a frissítésre.',4200);}
  else if(first)toast('Offline mód kész: a játék internet nélkül is fut.',3200);}catch(e){}}
window.addEventListener('load',()=>setTimeout(autoOffline,1200));
/* APK: indításkor és óránként megnézi, van-e újabb verzió (a Frissítés gomb ilyenkor kiemelve jelenik meg) */
if(NTV){setInterval(checkUpdate,3600000);window.addEventListener('online',()=>setTimeout(checkUpdate,1500));}
window.addEventListener('offline',()=>toast('Offline mód: a játék internet nélkül is fut.'));window.addEventListener('online',()=>{toast('Újra van internet.');autoOffline();});
setTimeout(checkUpdate,1500);
/* menük */
function titleAct(a){const opts=titleOpts();const i=opts.findIndex(o=>o.a===a);if(i>=0){G.menu=i;K.enterP=true;}}
function menuDef(){const s=G.state;if(G.ledger||G.gps||G.elogOpen||G.keysOpen||G.savesOpen||G.albumOpen||G.setOpen||G.crewOpen)return null;
 if(s==='crash')return typeof ctMenu==='function'?ctMenu():null;
 if(G.confirm==='new')return {cls:'center',title:'Teljesen új játék?',items:[{a:'newyes',l:'Igen, mindent elölről (a mentett út törlődik)',ic:'restart',c:'danger'},{a:'cancel',l:'Mégse',ic:'close'}]};
 if(G.confirm==='exit')return {cls:'center',title:'Kilépsz a játékból?',items:[{a:'exityes',l:'Igen, mentés és kilépés',ic:'power',c:'danger'},{a:'cancel',l:'Mégse, játszom tovább',ic:'play',c:'primary'}]};
 if(G.paused&&s==='play')return {cls:'center',title:'Szünet',items:[{a:'resume',l:'Folytatás',ic:'play',c:'primary'},{a:'gps',l:'GPS térkép',ic:'gps'},{a:'log',l:'Költségnapló: '+fmt(G.trip.money)+' Ft',ic:'log'},{a:'radio',l:'Rádió: '+(radio.on?STATIONS[radio.idx].name:'ki'),ic:'radio'},...(typeof curDsg==='function'?[{a:'design',l:'Autó dizájn: '+curDsg().nm,ic:'car'}].concat(TM.era!=='now'||curDsg().tm?[{a:'krono',l:'Időgép: '+(TM.era!=='now'?'úton ('+TM_NAME[TM.era]+')':TM.armed?'élesítve (88 km/h, 5 mp)':'kikapcsolva'),ic:'hourglass'}]:[]):[]),{a:'perf',l:'Teljesítménymérő: '+(PERF.on?'be':'ki'),ic:'chart'},{a:'settings',l:'Beállítások (könnyű mód, hangerő, akku)',ic:'gear'},{a:'album',l:'Album és rekordok',ic:'image'},{a:'elog',l:'Hibanapló',ic:'pulse'},...(typeof FINE!=='undefined'&&FINE?[{a:'keys',l:'Billentyűzet és kiosztás',ic:'keyboard'}]:[]),{a:'quit',l:'Mentés és vissza a főmenübe',ic:'home'},{a:'exit',l:'Kilépés a játékból',ic:'power',c:'danger'},{a:'update',l:updLabel,ic:'restart',fill:1}]};
 if(s==='title'){if(introT()<150)return null;
  if(G.apaOpen){const cn=crewCount();return {cls:'cine apa',title:'',head:'Apa garázsa',items:[
   {a:'crash',l:'Törésteszt',sub:'Ütközés falnak, bábukkal, csillagos értékelés',ic:'crash',c:'hero apa'},
   {a:'wreck',l:'Roncsoló műhely',sub:'Kalapács, golyó, lézer, prés, robbantás',ic:'hammer',tile:1},
   {a:'specs',l:'Az autó adatai',sub:CAR.hp+' LE, '+CAR.seats+' ülés',ic:'info',tile:1},{a:'color',l:'Autó színe',sub:carColor,ic:'palette',tile:1},{a:'design',l:'Autó dizájn',sub:typeof curDsg==='function'?curDsg().nm:'Családi egyterű',ic:'car',tile:1},
   {a:'ts',l:'Utazás',sub:(TS_OPTS.find(q=>q[0]===G.ts)||TS_OPTS[0])[1],ic:'timer',tile:1},{a:'crew',l:'Ki utazik?',sub:cn+' ember (új játéknál)',ic:'people',tile:1},
   {a:'apaback',l:'Vissza a főmenübe',ic:'back',c:'back'}],ver:false};}
  const it=[],has=!!(G.save&&(G.save.leg>0||G.save.dist>0));
  if(has){const m=titleOpts().find(o=>o.a==='cont').l.match(/^(.*?) \((.*)\)$/);it.push({a:'cont',l:m?m[1]:'Folytatás',sub:m?m[2]:'',ic:'play',c:'hero',grp:'hrow'});}
  it.push({a:'new',l:has?'Új játék':'Új utazás',sub:has?'mindent elölről':homeLabel(PROF.home||'Komárom'),ic:'van',c:has?'hero2':'hero',grp:'hrow'});
  it.push({a:'apa',l:'Apa garázsa',sub:'Törésteszt, autó, utasok',ic:'wrench',c:'apa'});
  it.push({a:'album',l:'Album',sub:Object.keys(PROF.album||{}).length+'/'+LEGS.length+' rekord',ic:'image',tile:1},{a:'saves',l:'Mentések',sub:typeof PROF!=='undefined'?PROF.name:'',ic:'save',tile:1},{a:'settings',l:'Beállítások',sub:PROF.easy?'könnyű mód':'hang, akku',ic:'gear',tile:1});
  it.push({a:'music',l:'Zene',sub:musicOn?'be':'ki',ic:'music',tile:1},{a:'share',l:'Megosztás',ic:'share',tile:1},{a:'shareapk',l:'APK küldése',sub:'telepítőfájl',ic:'apk',tile:1},{a:'update',l:'Frissítés',sub:updLabel.replace(/^Frissítés:? ?/,''),ic:'restart',fill:1,tile:1,c:newVer?'new':''});
  if(!isStandalone())it.push({a:'install',l:'Telepítés',ic:'download',tile:1,c:deferredPrompt?'new':''});
  if(typeof FINE!=='undefined'&&FINE)it.push({a:'keys',l:'Billentyűzet',sub:KEYMAP==='b'?'Autós':'Klasszikus',ic:'keyboard',tile:1});
  it.push({a:'elog',l:'Hibanapló',sub:String(ELOG.list.filter(e=>e.k!=='info').length||'nincs hiba'),ic:'pulse',tile:1});
  it.push({a:'star',l:'Csillag',sub:'GitHubon, ha tetszik',ic:'star',tile:1});
  it.push({a:'exit',l:'Kilépés',sub:'mentés és bezárás',ic:'power',c:'danger',tile:1});
  return {cls:'cine',title:'',items:it,ver:true};}
 if(s==='map')return {cls:'bottom',items:[{a:'go',l:'Indulás',ic:'play',c:'primary'},{a:'gps',l:'GPS',ic:'gps'},{a:'log',l:'Napló',ic:'log'},{a:'home',l:'Főmenü',ic:'home'}]};
 if(s==='specs')return {cls:'bottom',items:[{a:'go',l:'Vissza',ic:'back'}]};
 if(s==='postcard')return {cls:'bottom',items:[{a:'go',l:'Tovább',ic:'play',c:'primary'}]};
 if(s==='over')return {cls:'bottom',items:[{a:'go',l:'Újrakezdés',ic:'restart',c:'primary'},{a:'log',l:'Napló',ic:'log'}]};
 if(s==='win')return {cls:'bottom',items:[{a:'go',l:'Főmenü',ic:'home',c:'primary'},{a:'log',l:'Napló',ic:'log'}]};
 return null;}

/* ---- ki utazik? (utasválasztó az első / új játék előtt) ---- */
const CREW_INFO=[['apa','Apa','sofőr, mindig jön'],['anya','Anya','navigátor'],['anna','Anna','5 éves'],['petra','Petra','3 éves'],['atti','kis Atti','10 hónapos']];
const crewDef=()=>Object.assign({anya:1,anna:1,petra:1,atti:1},PROF.crew||{});
function crewCount(c){c=c||crewDef();return 1+['anya','anna','petra','atti'].filter(w=>c[w]).length;}
let CREW_NEW=false,CREW_SEL=null;
function crewPortrait(cv0,who){const d=Math.min(3,window.devicePixelRatio||1),px=Math.round(64*d);if(cv0.width!==px){cv0.width=px;cv0.height=px;}const g=cv0.getContext('2d');g.setTransform(px/24,0,0,px/24,0,0);g.clearRect(0,0,24,24);
 const f=FAM[who];g.fillStyle=rg(g,12,10,1,13,[[0,shade(f.shirt,1.5)],[1,shade(f.shirt,0.7)]]);g.beginPath();g.arc(12,12,12,0,TAU);g.fill();
 const kid=who!=='apa'&&who!=='anya',s=who==='atti'?3.3:kid?2.9:2.5,r=(who==='anna'?2.7:who==='petra'?2.4:who==='atti'?2.1:3.2)*s;
 g.save();g.beginPath();g.arc(12,12,12,0,TAU);g.clip();frr(g,f.shirt,12-r*1.15,12+r*0.75,r*2.3,r*1.6,r*0.6);frr(g,'rgba(0,0,0,0.15)',12-r*1.15,12+r*0.75,r*2.3,r*0.3,r*0.15);headSide(g,11.5,11.2,who,100,s);g.restore();}
function crewRender(){const el=document.getElementById('crew');if(!el)return;const c=CREW_SEL;
 el.querySelectorAll('.cc').forEach(b=>{const w=b.dataset.w,on=w==='apa'||!!c[w];b.classList.toggle('on',on);});
 const n=crewCount(c);el.querySelector('.cnt').textContent=n+' ember utazik'+(n===1?' (Apa egyedül)':n===5?' (az egész család)':'');}
function openCrew(isNew){CREW_NEW=!!isNew;CREW_SEL=crewDef();G.crewOpen=true;MENU_SIG='?';let el=document.getElementById('crew');
 if(!el){el=document.createElement('div');el.id='crew';el.innerHTML='<div class="box"><div class="hd"><h3>Ki utazik?</h3><p>Válaszd ki, hányan induljatok neki a nagy útnak. Koppints a családtagokra! Apa vezet, ő mindig jön.</p></div><div class="cards">'+
  CREW_INFO.map(([w,n,s])=>'<button class="cc" data-w="'+w+'"><canvas></canvas><b>'+n+'</b><small>'+s+'</small><i class="chk">'+(w==='apa'?'<svg viewBox="0 0 12 12" width="11" height="11"><rect x="2" y="5.5" width="8" height="5.5" rx="1.2" fill="currentColor"/><path d="M3.8 5.5V4a2.2 2.2 0 0 1 4.4 0v1.5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>':'<svg viewBox="0 0 12 12" width="11" height="11"><path d="M2.5 6.3l2.4 2.4 4.6-5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>')+'</i></button>').join('')+
  '</div><label class="home"><span>Honnan indultok?</span><select id="homeSel">'+HOME_LIST.map(n=>'<option value="'+n+'">'+n+'</option>').join('')+'</select></label>'+
  '<div class="cnt"></div><div class="act"><button class="cbk">Mégse</button><button class="cgo">Indulás</button></div></div>';document.body.appendChild(el);
  ['pointerdown','touchstart'].forEach(ev=>el.addEventListener(ev,e=>e.stopPropagation(),{passive:true}));
  el.addEventListener('click',e=>{e.stopPropagation();if(e.target===el){closeCrew();SFX.click();}});
  el.querySelectorAll('.cc').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();initAudio();const w=b.dataset.w;
   if(w==='apa'){haptic(30);SFX.alarm();b.classList.remove('nope');void b.offsetWidth;b.classList.add('nope');toast('Apa vezet, nélküle nem megy az autó!');return;}
   CREW_SEL[w]=CREW_SEL[w]?0:1;haptic(10);SFX.click();b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');crewRender();}));
  el.querySelector('.cbk').addEventListener('click',e=>{e.stopPropagation();SFX.click();closeCrew();});
  el.querySelector('.cgo').addEventListener('click',e=>{e.stopPropagation();haptic(15);initAudio();SFX.pick();PROF.crew=Object.assign({},CREW_SEL);PROF.home=el.querySelector('#homeSel').value;G.homePick=PROF.home;saveProf();G.crewPick=Object.assign({},CREW_SEL);const nw=CREW_NEW;closeCrew();
   if(nw){G.crewOk=true;menuAction('new');G.crewOk=false;}else toast('Elmentve: '+crewCount(CREW_SEL)+' ember, indulás: '+PROF.home+'.');});}
 el.querySelector('.cgo').textContent=CREW_NEW?'Indulás':'Kész';el.querySelector('#homeSel').value=PROF.home in HOMES?PROF.home:'Komárom';
 el.querySelectorAll('.cc').forEach(b=>crewPortrait(b.querySelector('canvas'),b.dataset.w));crewRender();el.classList.add('open');}
function closeCrew(){G.crewOpen=false;const el=document.getElementById('crew');if(el)el.classList.remove('open');MENU_SIG='?';}
/* ---- költségnapló ---- */
let LEDGER_F='all';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function openLedger(from){if(!G.trip)return;G.ledger=from||'menu';if(from==='play')G.paused=true;haptic(12);renderLedger();$('ledger').classList.add('open');MENU_SIG='?';}
function closeLedger(){if(!G.ledger)return;const f=G.ledger;G.ledger=null;$('ledger').classList.remove('open');if(f==='play'&&G.state==='play')G.paused=false;MENU_SIG='?';}
function renderLedger(){const T=G.trip,log=T.log||[],tot=ledgerTotals(T);let out=0,inc=0,nOut=0;for(const e of log){if(e.c==='start')continue;if(e.a<0){out-=e.a;nOut++;}else inc+=e.a;}
 const start=log.length&&log[0].c==='start'?log[0].a:500000,ok=start-out+inc===T.money&&tot.sum===T.money;
 let h='<div><div class="card"><div class="row"><span>Egyenleg</span></div><div class="bal '+(T.money<0?'neg':'')+'">'+fmt(T.money)+' Ft</div>'+
  '<div class="row"><span>Kezdő keret</span><b>'+fmt(start)+' Ft</b></div><div class="row"><span>Kiadások ('+nOut+' tétel)</span><b class="neg">−'+fmt(out)+' Ft</b></div>'+
  '<div class="row"><span>Bevételek, nyeremények</span><b class="pos">+'+fmt(inc)+' Ft</b></div><div class="row tot"><span>Egyenleg</span><b>'+fmt(start-out+inc)+' Ft</b></div>'+
  '<span class="ok '+(ok?'':'bad')+'">'+(ok?'Forintra pontosan egyezik':'Eltérés: '+fmt(T.money-(start-out+inc))+' Ft')+'</span></div>';
 const cats=Object.entries(tot.cats).filter(([c,v])=>v<0).sort((a,b)=>a[1]-b[1]);
 h+='<div class="card" style="margin-top:12px"><div class="row"><span>Mire ment el a pénz?</span></div>';
 if(!cats.length)h+='<div class="empty">Még nem költöttünk semmit.</div>';
 for(const [c,v] of cats){const cd=CATS[c]||CATS.other,pc=out?-v/out*100:0;h+='<div class="cat"><div class="t"><span><i class="dot" style="background:'+cd[1]+'"></i>'+esc(cd[0])+'</span><span>'+fmt(-v)+' Ft <span style="color:#8a96a6">('+fmt(pc,0)+'%)</span></span></div><div class="barw"><i style="width:'+pc.toFixed(1)+'%;background:'+cd[1]+'"></i></div></div>';}
 const incs=Object.entries(tot.cats).filter(([c,v])=>v>0);for(const [c,v] of incs){const cd=CATS[c]||CATS.income;h+='<div class="cat"><div class="t"><span><i class="dot" style="background:'+cd[1]+'"></i>'+esc(cd[0])+'</span><span class="pos">+'+fmt(v)+' Ft</span></div></div>';}
 h+='<div class="row" style="margin-top:10px"><span>Tankolt benzin</span><b>'+fmt(T.fuelUsed,1)+' l elfogyott</b></div></div></div>';
 h+='<div><div class="tabs">'+[['all','Mind'],['out','Kiadások'],['in','Bevételek']].map(([k,l])=>'<button data-f="'+k+'" class="'+(LEDGER_F===k?'on':'')+'">'+l+'</button>').join('')+'</div>';
 const list=log.filter(e=>e.c!=='start'&&(LEDGER_F==='all'||(LEDGER_F==='out'?e.a<0:e.a>0)));
 if(!list.length)h+='<div class="empty">Nincs ilyen tétel.</div>';
 let leg=-1;for(let i=list.length-1;i>=0;i--){const e=list[i];if(e.leg!==leg){leg=e.leg;const L=LEGS[leg];h+='<h4>'+(leg+1)+'. szakasz: '+esc(L?L.from.split(',')[0]+' → '+L.to:'')+'</h4>';}
  const cd=CATS[e.c]||CATS.other;h+='<div class="e"><i class="dot" style="background:'+cd[1]+'"></i><div class="m"><div class="l">'+esc(e.l)+'</div><div class="s">'+esc(cd[0])+' · '+fmt(e.km,1)+' km'+(e.d?' · '+esc(e.d):'')+'</div></div>'+
  '<div class="a '+(e.a<0?'neg':'pos')+'">'+(e.a<0?'−':'+')+fmt(Math.abs(e.a))+' Ft<small>marad: '+fmt(e.b)+' Ft</small></div></div>';}
 h+='</div>';const b=document.querySelector('#ledger .body');const sc=b.scrollTop;b.innerHTML=h;b.scrollTop=sc;
 b.querySelectorAll('.tabs button').forEach(x=>x.addEventListener('click',ev=>{ev.stopPropagation();LEDGER_F=x.dataset.f;haptic(8);SFX.click();renderLedger();}));}
$('ledger').addEventListener('click',e=>{if(e.target.id==='ledger'){closeLedger();SFX.click();}});
document.querySelector('#ledger .x').addEventListener('click',e=>{e.stopPropagation();haptic(10);SFX.click();closeLedger();});
['pointerdown','touchstart'].forEach(ev=>$('ledger').addEventListener(ev,e=>e.stopPropagation(),{passive:true}));
window.addEventListener('keydown',e=>{if(G.ledger&&(e.key==='Escape'||e.key==='n'||e.key==='N')){e.stopImmediatePropagation();closeLedger();}},true);
let MENU_SIG='?',MENU_KIND='';
function renderMenu(){const d=menuDef(),m=$('menu');const sig=d?JSON.stringify(d):'none';if(sig===MENU_SIG)return;MENU_SIG=sig;
 if(!d){m.style.display='none';MENU_KIND='';return;}const kind=G.state+'|'+(d.cls||'')+'|'+(d.title||'');m.className=(d.cls||'')+(kind!==MENU_KIND?' anim':'');MENU_KIND=kind;m.innerHTML='';m.style.display='flex';let grid=null,grp=null,idx=0;if(d.head){const h=document.createElement('div');h.className='mhead';h.textContent=d.head;m.appendChild(h);}if(d.title){const h=document.createElement('h2');h.textContent=d.title;m.appendChild(h);}
 for(const it of d.items){const b=document.createElement('button');b.className='mb '+(it.c||'');b.dataset.a=it.a;b.innerHTML=(it.fill?'<span class="fill" style="width:'+updPct+'%"></span>':'')+'<span class="ic"></span><span class="lbl"></span>';
  b.querySelector('.ic').innerHTML=ICO[it.ic]?ico(it.ic):esc(it.ic||'');b.querySelector('.lbl').textContent=it.l;if(it.sub){const sb=document.createElement('span');sb.className='sub';sb.textContent=it.sub;b.querySelector('.lbl').appendChild(sb);}b.style.setProperty('--i',idx++);if(it.tile)b.classList.add('tile');if(it.grp){if(!grp||grp.className!==it.grp){grp=document.createElement('div');grp.className=it.grp;m.appendChild(grp);}grp.appendChild(b);b.addEventListener('click',e=>{e.stopPropagation();haptic(12);initAudio();SFX.click();menuAction(it.a);});continue;}
  b.addEventListener('click',e=>{e.stopPropagation();haptic(12);initAudio();SFX.click();menuAction(it.a);});if(it.tile){if(!grid){grid=document.createElement('div');grid.className='grid';m.appendChild(grid);}grid.appendChild(b);}else m.appendChild(b);}
 if(d.ver){const v=document.createElement('div');v.className='ver';let ready=false;try{ready=localStorage.getItem('cv-offline')===APP_VERSION;}catch(e){}v.textContent='Verzió: v'+APP_VERSION+(ready?'  ·  teljes játék letöltve, offline is megy':(navigator.onLine?'  •  letöltés a háttérben…':'  •  offline'));m.appendChild(v);}}
function menuAction(a){
 if(a==='apa'){G.apaOpen=true;MENU_SIG='?';return;}
 if(a==='apaback'){G.apaOpen=false;MENU_SIG='?';return;}
 if(a==='crew'){openCrew(false);return;}
 if(a==='design'){if(typeof tmNextDesign==='function')tmNextDesign();else toast('Az időgép még töltődik, próbáld újra egy pillanat múlva.');MENU_SIG='?';return;}
 if(a==='krono'){if(typeof tmToggle==='function'&&TM.era==='now')tmToggle();MENU_SIG='?';return;}
 if(a==='wreck'){if(typeof startWreck==='function'){startCrash();startWreck(true);}else toast('A műhely még töltődik, próbáld újra egy pillanat múlva.');MENU_SIG='?';return;}
 if(a==='crash'){if(typeof startCrash==='function')startCrash();else toast('A törésteszt még töltődik, próbáld újra egy pillanat múlva.');MENU_SIG='?';return;}
 if(a&&(a.slice(0,2)==='ct'||a.slice(0,2)==='wk')&&typeof ctAction==='function'){ctAction(a);MENU_SIG='?';return;}
 if(a==='new'&&G.state==='title'&&!(G.save&&(G.save.leg>0||G.save.dist>0))&&!G.crewOk){openCrew(true);return;}
 if(a==='new'&&G.state==='title'&&G.save&&(G.save.leg>0||G.save.dist>0)&&!G.confirm){G.confirm='new';MENU_SIG='?';return;}
 if(a==='newyes'){G.confirm=null;try{localStorage.removeItem(saveKey());}catch(e){}G.save=null;G.menu=0;MENU_SIG='?';openCrew(true);return;}
 if(a==='cancel'){G.confirm=null;MENU_SIG='?';return;}
 if(a==='exit'){G.confirm='exit';if(G.state==='play')G.paused=true;MENU_SIG='?';return;}
 if(a==='exityes'){G.confirm=null;exitGame();return;}
 if(a==='star'){const u='https://github.com/strattila90-hue/Ede-kaland-';try{if(NTV&&typeof NTV.openUrl==='function')NTV.openUrl(u);else window.open(u,'_blank','noopener');}catch(e){try{window.open(u,'_blank');}catch(e2){}}return;}
 if(a==='elog'){openElog();return;}
 if(a==='keys'){openKeys();return;}
 if(a==='album'){openAlbum();return;}
 if(a==='settings'){openSettings();return;}
 if(a==='saves'){openSaves();return;}
 if(a==='resume'){G.paused=false;}else if(a==='quit'){goHome();}
 else if(a==='perf'){PERF.on=!PERF.on;try{localStorage.setItem('cv-perf',PERF.on?'1':'0');}catch(e){}MENU_SIG='?';}else if(a==='gps'){if(typeof openGPS==='function')openGPS();}else if(a==='log'){openLedger(G.state==='play'?'pause':'menu');}else if(a==='radio'){radioNext();}else if(a==='install')doInstall();else if(a==='share')doShare();else if(a==='shareapk')shareApk();else if(a==='update')doUpdate();
 else if(a==='music'){toggleMusic();}else if(a==='home'){G.state='title';G.st=0;}
 else if(a==='go'){K.enterP=true;G.st=Math.max(G.st,99);}
 else titleAct(a);
 MENU_SIG='?';}
const setT=(id,v)=>{const el=$(id);if(el&&el.textContent!==v)el.textContent=v;};
const setC=(id,cls,on)=>{const el=$(id);if(el&&el.classList.contains(cls)!==!!on)el.classList.toggle(cls,!!on);};
let touchShown=null;
function appTick(){{const bl=G.state==='play'&&P&&!G.paused?Math.round(((G.drowsy||0)*0.6+(G.eyelid||0)*0.4)*4)/4:0,v=bl>0.05?'blur('+bl.toFixed(2)+'px)':'';if(appTick.f!==v){appTick.f=v;document.getElementById('c').style.filter=v;}}
appTick.n=(appTick.n||0)+1;if(G.state==='title'&&(appTick.n%20===0||!G.menuR)){const m=$('menu');if(m.style.display!=='none'&&m.offsetWidth){const r=m.getBoundingClientRect(),c=document.getElementById('c').getBoundingClientRect();if(c.width)G.menuR=clamp((r.right-c.left)/c.width*W,0,W*0.6);}}
{const tb=G.state==='play'&&!G.paused&&!MG&&!G.ledger&&!G.gps&&!G.elogOpen&&!G.keysOpen&&!G.albumOpen&&!G.setOpen&&!(P&&(P.sub==='pump'||P.sub==='shop'||P.sub==='wash'));const el=$('topbar');if(el.dataset.v!==String(tb)){el.dataset.v=tb;el.style.display=tb?'flex':'none';}}
 if(P&&G.state==='play'){const st=clamp((LANE[P.lane]-P.y)*2.2,-40,40);const v=st.toFixed(0)+'deg';if(appTick.st!==v){appTick.st=v;$('bHonk').style.setProperty('--steer',v);}}
if(G.ledger&&G.ledger==='play'&&!G.paused)closeLedger();if(G.ledger&&G.state==='title')closeLedger();if(G.t%4===0||MENU_SIG==='?')renderMenu();
 const ctd=isTouch&&typeof ctDriving==='function'&&ctDriving()&&CT.own,base=G.state==='play'&&!G.paused&&!MG&&!(P&&(P.sub==='pump'||P.sub==='shop'||P.sub==='wash'||(P.sub==='sos'&&P.sos&&P.sos.step==='menu'))),
  dsk=!isTouch&&base&&!(typeof ctDriving==='function'&&ctDriving()),tch=ctd||isTouch&&base||dsk;/* számítógépen csak a kapcsolósor (világítás, köd, vészvillogó, rádió) látszik, egérrel kattintható */
 if(tch!==touchShown||ctd!==appTick.ctd){touchShown=tch;appTick.ctd=ctd;$('touch').style.display=tch?'block':'none';$('touch').classList.toggle('crashui',ctd);$('touch').classList.toggle('deskui',!isTouch);if(!tch){$('cruiseBar').style.display='none';K.gas=K.brake=false;}}
 if(tch&&P){const ls=lightStage(P);setC('bLight','act',P.lightMode>=1);setT('lLight',['KI','HELYZ','TOMP','REFL','KÖD'][ls]);setC('bLight','blue',P.lightMode===3||P.flashOn);setC('bLight','fog',ls===4);setC('bFog','act',!!P.fogF);setC('bFog','warn',!!P.fogR);setT('lFog',P.fogR?'KÖD+H':P.fogF?'KÖD':'KÖD KI');setC('bFlash','blue',!!P.flashOn);
  setC('bHaz','warn',P.haz);setC('bRev','act',P.rev);setC('bRadio','act',radio.on);setC('bCruise','blue',!!P.cruise);setT('lCruise',P.cruise?String(P.cruise):'TEMPO');if(appTick.cr!==P.cruise){appTick.cr=P.cruise;document.querySelectorAll('#cruiseBar button').forEach(b=>b.classList.toggle('on',+b.dataset.v===(P.cruise||0)));}setC('bHb','warn',P.hb);}
 if(P&&G.state==='play'){const T=G.trip;setC('bSos','need',!!(T&&(T.lostW||hpOf(T)<30||P.engineOff||(P.flat&&!T.spare))));setC('bSos','act',P.sub==='sos'||P.sub==='total');}}
/* ---- kilépés csak a piros Kilépés gombbal: a vissza gomb / oldalra húzás nem zárja be a játékot ---- */
let EXITING=false;
function armBack(){if(EXITING||location.protocol==='file:')return;try{if(!(history.state&&history.state.cv))history.pushState({cv:1},'');}catch(e){}}
window.addEventListener('pointerdown',armBack,{passive:true});window.addEventListener('keydown',armBack);
window.addEventListener('popstate',()=>{if(EXITING)return;armBack();elog('info','Vissza gesztus / gomb (elkapva)');
 if(G.gps&&typeof closeGPS==='function')closeGPS();else if(G.crewOpen)closeCrew();else if(G.ledger)closeLedger();else if(G.confirm){G.confirm=null;}
 else if(G.state==='play'&&!G.paused){G.paused=true;}
 else if(G.state==='crash'){G.state='title';G.st=0;}
 MENU_SIG='?';toast('Kilépni a piros Kilépés gombbal lehet.',2200);});
function exitGame(){elog('info','Kilépés gomb',true);try{if(G.state==='play'&&P)save(P.dist);}catch(e){}if(NTV){try{NTV.exit();return;}catch(e){}}EXITING=true;G.paused=true;try{if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen();}catch(e){}
 try{window.close();}catch(e){}
 setTimeout(()=>{if(document.hidden)return;$('bye').classList.add('on');},350);}
$('byeBack').addEventListener('click',e=>{e.stopPropagation();EXITING=false;$('bye').classList.remove('on');armBack();if(G.state==='play')G.paused=true;MENU_SIG='?';});
['pointerdown','touchstart'].forEach(ev=>$('bye').addEventListener(ev,e=>e.stopPropagation(),{passive:true}));
/* ---- hibanapló ablak ---- */
function elogText(){const pad=n=>String(n).padStart(2,'0');return 'Családi Vakáció hibanapló (v'+APP_VERSION+')\n'+ELOG.list.slice().reverse().map(e=>{const d=new Date(e.t);return pad(d.getMonth()+1)+'.'+pad(d.getDate())+' '+pad(d.getHours())+':'+pad(d.getMinutes())+':'+pad(d.getSeconds())+' ['+e.k+(e.n>1?' x'+e.n:'')+'] '+e.m+' {'+e.c+(e.v&&e.v!==APP_VERSION?' v'+e.v:'')+'}';}).join('\n');}
function openElog(){const el=$('elog');G.elogOpen=true;if(G.state==='play')G.paused=true;const pad=n=>String(n).padStart(2,'0'),esc=t=>String(t).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]);
 const errs=ELOG.list.filter(e=>e.k==='hiba').length,stops=ELOG.list.filter(e=>e.k==='leállás').length;
 el.querySelector('.sum').textContent=(errs||stops)?('Hibák: '+errs+'  •  Váratlan leállások: '+stops):'Nincs rögzített hiba. Ha kilép a játék, a következő indításkor ide kerül, mikor és milyen állapotban történt.';
 el.querySelector('.list').innerHTML=ELOG.list.slice().reverse().map(e=>{const d=new Date(e.t);return '<div class="e '+(e.k==='hiba'?'err':e.k==='leállás'?'stop':'')+'"><b>'+pad(d.getMonth()+1)+'.'+pad(d.getDate())+' '+pad(d.getHours())+':'+pad(d.getMinutes())+':'+pad(d.getSeconds())+'</b> '+esc(e.m)+(e.n>1?' <i>×'+e.n+'</i>':'')+'<small>'+esc(e.c)+(e.v&&e.v!==APP_VERSION?' • v'+esc(e.v):'')+'</small></div>';}).join('')||'<div class="e">Üres.</div>';
 el.classList.add('open');MENU_SIG='?';}
function closeElog(){$('elog').classList.remove('open');G.elogOpen=false;MENU_SIG='?';}
$('elogClose').addEventListener('click',e=>{e.stopPropagation();closeElog();});
$('elogCopy').addEventListener('click',async e=>{e.stopPropagation();const t=elogText();try{await navigator.clipboard.writeText(t);toast('Hibanapló kimásolva. Illeszd be az üzenetbe!');}catch(_){window.prompt('Másold ki:',t.slice(0,4000));}});
$('elogShare').addEventListener('click',async e=>{e.stopPropagation();const t=elogText();if(NTV){try{NTV.share(t);}catch(_){}return;}try{if(navigator.share){await navigator.share({title:'Családi Vakáció hibanapló',text:t});return;}}catch(_){return;}try{await navigator.clipboard.writeText(t);toast('Hibanapló kimásolva.');}catch(_){}});
$('elogClear').addEventListener('click',e=>{e.stopPropagation();ELOG.list=[];elog('info','Napló törölve',true);openElog();});
['pointerdown','touchstart'].forEach(ev=>$('elog').addEventListener(ev,e=>e.stopPropagation(),{passive:true}));
/* ---- billentyűzet súgó és kiosztásválasztó (laptop / számítógép) ---- */
const KEYROWS=()=>{const b=KEYMAP==='b';return [
 ['Gáz',b?'↑  W  Num8':'→  D  Num6'],['Fék (tartva hátramenet álló helyzetből)',b?'↓  S  Num2':'←  A  Num4'],
 ['Sávváltás fel (bal sáv felé)',b?'←  A  Num4':'↑  W  Num8'],['Sávváltás le (jobb sáv felé)',b?'→  D  Num6':'↓  S  Num2'],
 ['Satufék / pumpálás a kútnál','Szóköz  Num0'],['Kézifék','B  X  Num5'],['Duda','H  Shift  Num+'],
 ['Világítás fokozatai','L'],['Fénykürt (tartva)','K'],['Ködlámpa','F'],['Vészvillogó','V'],
 ['Tempomat be / ki','T'],['Tempomat sebesség','1=50  2=70  3=90  4=110  5=130  0=ki'],['Megállás a következő helynél','E'],['Időgép élesítése (Kronosz / Lebegő dizájn)','J'],['Hátramenet kapcsoló (álló helyzetben)','R'],
 ['SOS: autómentő (tréler, kerék, benzin, gyorsjavítás)','Z  Y'],['GPS térkép','G'],['Költségnapló','N  Tab'],['Rádió: következő adó','Q  C'],['Zene a főmenüben','M'],
 ['Szünet / vissza','P  Esc'],['Teljesítménymérő','F3'],['Ez a súgó','I  F1'],['Menük, boltok','↑ ↓ + Enter, vagy 1–9'],['Megállás egy boltnál, kútnál, mosónál','Kattints rá (vagy az ikonjára fent)']];};
function renderKeys(){const el=$('keys');el.querySelector('.rows').innerHTML=KEYROWS().map(r=>'<div class="r"><span>'+r[0]+'</span><b>'+r[1].split('  ').map(k=>'<kbd>'+k+'</kbd>').join('')+'</b></div>').join('');
 el.querySelectorAll('.lay button').forEach(b=>b.classList.toggle('on',b.dataset.m===KEYMAP));}
function openKeys(){G.keysOpen=true;G.keysWasPaused=!!G.paused;if(G.state==='play')G.paused=true;renderKeys();$('keys').classList.add('open');MENU_SIG='?';}
function closeKeys(){if(!G.keysOpen)return;G.keysOpen=false;$('keys').classList.remove('open');if(G.state==='play'&&!G.keysWasPaused)G.paused=false;MENU_SIG='?';}
function toggleKeys(){if(G.keysOpen)closeKeys();else openKeys();}
$('keysClose').addEventListener('click',e=>{e.stopPropagation();closeKeys();});
document.querySelectorAll('#keys .lay button').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();setKeymap(b.dataset.m);kPedals();renderKeys();MENU_SIG='?';}));
['pointerdown','touchstart'].forEach(ev=>$('keys').addEventListener(ev,e=>e.stopPropagation(),{passive:true}));
const FINE=!isTouch||matchMedia('(any-pointer: fine)').matches;
/* ---- mentések: 3 hely, fájlba mentés, küldés, betöltés fájlból ---- */
function exportData(n){return {app:'csaladi-vakacio',ver:APP_VERSION,at:Date.now(),slot:n,save:readSave(n),prof:loadProf(n)};}
function saveFileName(n){const pr=loadProf(n),d=new Date(),pad=x=>String(x).padStart(2,'0');return 'csaladi-vakacio-'+(pr.name||'mentes').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'-'+d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+'.json';}
function saveBlob(n){return new Blob([JSON.stringify(exportData(n))],{type:'application/json'});}
function downloadSave(n){if(n===SLOT&&G.state==='play'&&P)save(P.dist);
 if(NTV){saveBlob(n).text().then(t=>{let w='';try{w=NTV.saveFile(saveFileName(n),t);}catch(e){}toast(w?'Mentés elmentve: '+w:'Nem sikerült menteni.',4000);elog('info','Mentés fájlba ('+n+'. hely, APK)');});return;}const a=document.createElement('a');a.href=URL.createObjectURL(saveBlob(n));a.download=saveFileName(n);document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},2000);toast('Mentés letöltve: '+saveFileName(n),3500);elog('info','Mentés fájlba ('+n+'. hely)');}
async function shareSave(n){if(NTV){downloadSave(n);return;}if(n===SLOT&&G.state==='play'&&P)save(P.dist);const f=new File([saveBlob(n)],saveFileName(n),{type:'application/json'});
 try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Családi Vakáció mentés',text:'Családi Vakáció mentés: '+loadProf(n).name});return;}}catch(e){if(e&&e.name==='AbortError')return;}
 downloadSave(n);}
let IMPORT_SLOT=1;
function importSave(n){IMPORT_SLOT=n;const inp=$('saveFile');inp.value='';inp.click();}
$('saveFile').addEventListener('change',async()=>{const f=$('saveFile').files[0];if(!f)return;const n=IMPORT_SLOT;
 try{const d=JSON.parse(await f.text());if(!d||d.app!=='csaladi-vakacio'||!('save' in d))throw new Error('nem Családi Vakáció mentés');
  if(d.save&&(typeof d.save.leg!=='number'||!d.save.trip))throw new Error('hibás mentés');
  if(readSave(n)&&!confirm('A(z) '+n+'. helyen lévő utazás felülíródik. Folytatod?'))return;
  if(d.save)localStorage.setItem(saveKey(n),JSON.stringify(d.save));else localStorage.removeItem(saveKey(n));
  if(d.prof)localStorage.setItem(profKey(n),JSON.stringify(d.prof));
  if(n===SLOT){PROF=loadProf();G.save=loadSave();}elog('info','Mentés betöltve fájlból ('+n+'. hely, v'+(d.ver||'?')+')');toast('Betöltve: '+loadProf(n).name,3000);renderSaves();MENU_SIG='?';}
 catch(e){toast('Ez a fájl nem tölthető be ('+(e&&e.message||'hiba')+').',4000);}});
function slotInfo(n){const sv=readSave(n);if(!sv)return 'Üres hely: új utazás';const L=LEGS[Math.min(sv.leg,LEGS.length-1)],t=sv.trip||{},d=sv.trip&&sv.trip.savedAt?new Date(sv.trip.savedAt):null,pad=x=>String(x).padStart(2,'0');
 return (sv.leg+1)+'/'+LEGS.length+'. szakasz: '+L.from.split(',')[0]+' > '+L.to.split(' (')[0]+' · '+fmt(Math.round(t.km||0))+' km · '+fmt(Math.round(t.money||0))+' Ft'+(d?' · '+pad(d.getMonth()+1)+'.'+pad(d.getDate())+'. '+pad(d.getHours())+':'+pad(d.getMinutes()):'');}
function renderSaves(){const el=$('saves'),esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
 el.querySelector('.list').innerHTML=[1,2,3].map(n=>{const pr=loadProf(n),on=n===SLOT,alb=Object.keys(pr.album||{}).length;
  return '<div class="slot'+(on?' on':'')+'"><div class="top"><input data-n="'+n+'" class="nm" maxlength="24" value="'+esc(pr.name)+'" aria-label="Név">'+(on?'<span class="badge">ezt játsszátok</span>':'<button data-a="use" data-n="'+n+'" class="use">Ezt játsszuk</button>')+'</div>'
  +'<div class="inf">'+esc(slotInfo(n))+(alb?' · '+alb+' képeslap':'')+(pr.easy?' · könnyű mód':'')+'</div>'
  +'<div class="bt"><button data-a="dl" data-n="'+n+'">'+ico('save')+' Mentés fájlba</button><button data-a="sh" data-n="'+n+'">'+ico('share')+' Küldés</button><button data-a="im" data-n="'+n+'">'+ico('folder')+' Betöltés fájlból</button><button data-a="del" data-n="'+n+'" class="del">Törlés</button></div></div>';}).join('');
 el.querySelectorAll('button[data-a]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();const n=+b.dataset.n,a=b.dataset.a;haptic(10);
  if(a==='use'){setSlot(n);elog('info','Mentési hely: '+n);renderSaves();MENU_SIG='?';}else if(a==='dl')downloadSave(n);else if(a==='sh')shareSave(n);else if(a==='im')importSave(n);
  else if(a==='del'){if(!confirm('Biztosan törlöd: '+loadProf(n).name+'? Az utazás, a képeslapok és a rekordok is törlődnek.'))return;try{localStorage.removeItem(saveKey(n));localStorage.removeItem(profKey(n));}catch(_){}if(n===SLOT){PROF=loadProf();G.save=loadSave();}renderSaves();MENU_SIG='?';}}));
 el.querySelectorAll('input.nm').forEach(i=>i.addEventListener('change',()=>{const n=+i.dataset.n,pr=loadProf(n);pr.name=i.value.trim().slice(0,24)||(n+'. utazás');try{localStorage.setItem(profKey(n),JSON.stringify(pr));}catch(_){}if(n===SLOT)PROF=pr;MENU_SIG='?';}));}
function openSaves(){if(G.state!=='title')return;G.savesOpen=true;renderSaves();$('saves').classList.add('open');MENU_SIG='?';}
function closeSaves(){G.savesOpen=false;$('saves').classList.remove('open');MENU_SIG='?';}
$('savesClose').addEventListener('click',e=>{e.stopPropagation();closeSaves();});
['pointerdown','touchstart','keydown'].forEach(ev=>$('saves').addEventListener(ev,e=>e.stopPropagation(),{passive:true}));
/* ---- album, útinapló, kitüntetések ---- */
function cardCanvas(i,got){const dpr=Math.min(2,window.devicePixelRatio||1),w=78,h=94,c=document.createElement('canvas');c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);c.style.width=w+'px';c.style.height=h+'px';
 const g=c.getContext('2d');const L=LEGS[i];
 if(got){g.setTransform(dpr*w/156,0,0,dpr*h/188,0,0);try{drawLandmark(g,lmkOf(L.to),0,0,156,188);}catch(e){g.fillStyle='#3a4152';g.fillRect(0,0,156,188);}}
 else{g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle='#232937';g.fillRect(0,0,w,h);g.fillStyle='#3a4254';g.font='800 34px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText('?',w/2,h/2-4);}
 return c;}
function fmtT(sec){sec=Math.round(sec||0);const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60);return h?h+' ó '+m+' p':m+' perc';}
function openAlbum(){G.albumOpen=true;G.albumWasPaused=!!G.paused;if(G.state==='play')G.paused=true;const el=$('album'),st=PROF.stats||{},aw=PROF.awards||{},alb=PROF.album||{};
 el.querySelector('h3').textContent=PROF.name+': album és rekordok';
 const grid=el.querySelector('.cards');grid.innerHTML='';LEGS.forEach((L,i)=>{const got=!!alb[i],d=document.createElement('div');d.className='card'+(got?'':' no');d.appendChild(cardCanvas(i,got));const t=document.createElement('span');t.textContent=L.to.split(' (')[0];d.appendChild(t);grid.appendChild(d);});
 el.querySelector('.ct').textContent=Object.keys(alb).length+' / '+LEGS.length;
 el.querySelector('.aw').innerHTML=AWARDS.map(a=>'<div class="a'+(aw[a[0]]?' on':'')+'"><b>'+ico(a[1])+'</b><div><i>'+a[2]+'</i><small>'+a[3]+'</small></div></div>').join('');
 el.querySelector('.act').textContent=Object.keys(aw).length+' / '+AWARDS.length;
 const rows=[['Megtett út',fmt(Math.round(st.km||0))+' km'],['Teljesített szakaszok',(st.legs||0)+' (bírság nélkül: '+(st.cleanLegs||0)+')'],['Körutak haza',st.wins||0],['Játékidő',fmtT(st.playS)],['Legnagyobb sebesség',(st.vmax||0)+' km/h'],
  ['Elköltött pénz',fmt(Math.round(st.spent||0))+' Ft'],['Tankolások',st.refuels||0],['Boltlátogatások',st.shops||0],['Pihenők',st.rests||0],['Autómosások',st.washes||0],['Bírságok',st.fines||0],['Kerékcserék',st.fixes||0],['Totálkárok',st.totals||0]];
 el.querySelector('.st').innerHTML=rows.map(r=>'<div><span>'+r[0]+'</span><b>'+r[1]+'</b></div>').join('');
 el.classList.add('open');MENU_SIG='?';}
function closeAlbum(){G.albumOpen=false;$('album').classList.remove('open');if(G.state==='play'&&!G.albumWasPaused)G.paused=false;MENU_SIG='?';}
$('albumClose').addEventListener('click',e=>{e.stopPropagation();closeAlbum();});
/* ---- beállítások: könnyű mód, hangerők, akkukímélő ---- */
function openSettings(){G.setOpen=true;G.setWasPaused=!!G.paused;if(G.state==='play')G.paused=true;const el=$('settings');
 el.querySelector('#setEasy').checked=!!PROF.easy;el.querySelector('#setBatt').checked=!!BATT;el.querySelector('.who').textContent=PROF.name;
 el.querySelectorAll('input[type=range]').forEach(r=>{r.value=Math.round((VOL[r.dataset.k]??1)*100);r.nextElementSibling.textContent=r.value+'%';});
 el.classList.add('open');MENU_SIG='?';}
function closeSettings(){G.setOpen=false;$('settings').classList.remove('open');if(G.state==='play'&&!G.setWasPaused)G.paused=false;MENU_SIG='?';}
$('setClose').addEventListener('click',e=>{e.stopPropagation();closeSettings();});
$('setEasy').addEventListener('change',e=>{PROF.easy=e.target.checked;saveProf();elog('info','Könnyű mód: '+(PROF.easy?'be':'ki'));if(PROF.easy&&G.trip){G.trip.driveS=0;G.trip.mood=Math.max(G.trip.mood||0,4);if(typeof P!=='undefined'&&P)P.cranky=false;}MENU_SIG='?';});
$('setBatt').addEventListener('change',e=>{setBatt(e.target.checked);MENU_SIG='?';});
document.querySelectorAll('#settings input[type=range]').forEach(r=>r.addEventListener('input',()=>{initAudio();setVol(r.dataset.k,r.value/100);r.nextElementSibling.textContent=r.value+'%';if(r.dataset.k==='sfx')tone(880,0.08,'square',0.08);if(r.dataset.k==='voice'){clearTimeout(window.VTST);window.VTST=setTimeout(()=>{TTS.last='';speak('Szia! Indulhatunk?','anya');setTimeout(()=>{TTS.last='';speak('Mehetünk!','apa');},1500);},350);}}));
['pointerdown','touchstart'].forEach(ev=>{$('album').addEventListener(ev,e=>e.stopPropagation(),{passive:true});$('settings').addEventListener(ev,e=>e.stopPropagation(),{passive:true});});
/* számítógépen: kéz alakú egérmutató a vásznon kattintható dolgok (megállóhely-csipek, megállók, pénz, SEGÍTEK) fölött */
{let hvT=0;cv.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const n=performance.now();if(n-hvT<90)return;hvT=n;let on=false;
 try{if(G.state==='play'&&P&&!G.paused&&!MG&&P.sub==='drive'){const r=cv.getBoundingClientRect(),q={x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H};
  on=(G.chips||[]).some(c=>inRect(q,c.r))||inRect(q,MONEY_R)||(G.helpBtn&&inRect(q,G.helpBtn))||!!tapPOI(typeof tiltOn==='function'&&tiltOn()?{x:q.x,y:q.y-scrDy(q.x)}:q);}}catch(err){}
 const c=on?'pointer':'';if(cv.style.cursor!==c)cv.style.cursor=c;});}
document.querySelectorAll('[data-ico]').forEach(e=>{if(!e.firstChild)e.innerHTML=ico(e.dataset.ico);});
window.APP_OK=true;
