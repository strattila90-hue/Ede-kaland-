# Családi Vakáció – útmutató Claude-nak

Magyar nyelvű, böngészőben futó családi autós játék (PWA), GitHub Pages-en: https://strattila90-hue.github.io/Ede-kaland-/
Nincs build lépés, nincs csomagkezelő: sima HTML + klasszikus `<script>` fájlok, közvetlenül szerkeszthetők.
A felhasználó magyarul ír, a játék szövegei, a commit üzenetek és a README is magyarul vannak.

## Munkamódszer
Andrej Karpathy megfigyelései alapján (multica-ai/andrej-karpathy-skills), ehhez a projekthez igazítva.

1. **Előbb gondolkodj.** Mondd ki a feltevéseidet. Ha a kérés kétféleképpen érthető, és a kettő mást eredményez, kérdezz; ha nem, válaszd a kézenfekvőt, és írd le, mit választottál. Ha van egyszerűbb út, mondd meg.
2. **Egyszerűség.** Csak azt építsd meg, amit kértek: kéretlen funkció, egyszer használt absztrakció, nem kért beállítás nélkül. Ha 200 sor helyett 50 is elég, írd át.
3. **Sebészi pontosság.** Csak ahhoz nyúlj, amit a kérés érint; a szomszédos kódot, megjegyzést, formázást ne „szépítsd”, a meglévő stílust kövesd. A nem kapcsolódó hibát vagy holt kódot jelezd, de kérés nélkül ne javítsd. Ami a saját változásod miatt maradt árván, azt töröld. Minden módosított sor vezethető legyen vissza a kérésre.
4. **Ellenőrizhető cél.** Hibánál előbb reprodukáld (lehetőleg teszttel), csak utána javíts. Többlépéses munkánál írj rövid tervet, lépésenként ellenőrzéssel. Csak akkor mondd, hogy kész, ha az ellenőrzés le is futott (legalább `node --check` és `tests/flash.py`).

## Parancsok

```bash
# szintaxis-ellenőrzés minden szkriptre (minden módosítás után)
for f in js/*.js; do node --check "$f" || echo "HIBA: $f"; done

# verzióléptetés: előbb APP_VERSION a js/core.js-ben, aztán ez frissíti a version.json-t és az sw.js VERSION-t
python3 tools-version.py

# helyi futtatás (a service worker / offline csak http-n megy, file://-on nem)
python3 -m http.server 8765    # -> http://localhost:8765/index.html

# tesztek (Playwright + Chromium; ebben a környezetben a böngésző itt van:)
export PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers
python3 tests/flash.py     # ~15 mp, elvárt: black 0, ERR []
python3 tests/devices.py   # ~1 perc, 9 képernyőméret, elvárt: minden "overlap": "" (képek: tests/out/)
python3 tests/crash.py     # ~3 perc, törésteszt: saját vezetés, fékpróba, öv nélkül, hátsó, fékút burkolatonként, csomag + ismétlés; elvárt: ERR [] (képek: tests/out/crash_*.png)
python3 tests/wreck.py     # ~1 perc, roncsoló műhely: mind a 11 eszköz a gombsor kattintásával és egérrel; elvárt: ERR [], leszakadt részek (képek: tests/out/wreck_*.png)
python3 tests/terrain.py   # ~1 perc, domborzat minden szakaszon, Vršič-hágó (50 hajtű, csúszás, autopilóta), lejtős rajz éjjel, határ, helyi nevek, alagutak; elvárt: HIBÁK 0, ERR []
python3 tests/time.py      # ~4 perc, időgép: családi autóval nem indul, Kronosz 88 km/h 5 mp, mind a 8 idősík (üzemanyag, feladatok), vissza ugyanott, folytatás kevés üzemanyagnál, dizájnok, mentés korszakban; elvárt: HIBÁK 0, ERR [] (képek: tests/out/time_*.png)
python3 tests/gpsstop.py  # ~30 mp, távoli megálló a GPS-térképről (ikonra kattintás -> autopilóta odavisz és megáll); elvárt: HIBÁK 0, ERR []
python3 tests/playhouse.py # ~1 perc, játszóház: megállás, bowling, labdafürdő, trambulin gépi játékossal végig; elvárt: HIBÁK 0, ERR [] (képek: tests/out/play_*.png)
python3 tests/home.py     # ~30 mp, kiinduló város: mind a 19 városból felépül az első és utolsó szakasz, a „Ki utazik?” ablakból indul, mentés után megmarad; elvárt: HIBÁK 0, ERR [] (képek: tests/out/home_*.png)
python3 tests/soak.py      # ~20 perc, mind a 22 szakasz; elvárt: "HIBÁK 0", legsDone 22, win 1, pageerrors []
```

Feltöltés: a kész változat közvetlenül a main ágra megy (a felhasználó kérése), a commit végén a szokásos Co-Authored-By sorral. Ha a munkamenet egy kijelölt munkaágon dolgozik (felhős Claude Code), előbb oda tölts fel, és a main-re csak akkor, ha a felhasználó abban a beszélgetésben is kéri:
```bash
python3 tools-version.py && git add -A && git commit -m "vX.Y.Z: ..." \
  && git fetch -q origin main && git rebase -q origin/main && git push -q origin HEAD:main
```

## Szerkezet

| Fájl | Mi van benne |
|---|---|
| `index.html` | minden CSS, a DOM-os kezelőgombok (`#touch`, `#topbar`), menük, lapok (`#ledger`, `#inst`, `#gpsv`, `#elog`, `#keys`, `#bye`), kétlépcsős betöltő + önjavítás (`heal()`) |
| `js/core.js` | `APP_VERSION`, vászon (logikai 480×270, `SC` skála), hibanapló (`elog`), szövegrajzolás (betű- és szövegtár: `GLC`, `STC`), hangok, billentyűzet (`kRole`, két kiosztás: `KEYMAP` a/b), `resize()` |
| `js/radio.js` | rádió, motorhang (`engine`), zene |
| `js/car.js` | családi autó oldalnézet (`drawCarSide`, sérülés: `drawDamage` – ráncok, ajtórés, csöpögő olaj/hűtőfolyadék/benzin; `wheel(…,flat,r,bent)` – defekt és elgörbült futómű; hajtáslánc és belső szerkezet külön rétegben a karosszéria alatt: `dtState`, `drawDrivetrain(g,s,t,'static'|'dyn'|'all',grp)`, grp: 'soft' gyűrődő / 'rigid' merev motor+váltó; a `bodyPath` körvonalhoz vágva), utasok (`person`: módok, köztük pihenős mozdulatok: run, stretch, bend, squat, hips, backrub, sit, drink, slide, jump; ízületek `ik2`), forgalom (`drawTraffic`), tréler (`drawTowTruck`, `towBed`), tűzoltóautó (`drawFireBody`), sérült forgalmi jármű (`drawTrafDmg`: gyűrődés, betört üveg, vészvillogó, tűz), fék- és irányjelző lámpa (`TRL`) |
| `js/world.js` | kiinduló város a fájl végén (`HOMES`: város -> első és utolsó szakasz útja, `setHome`, `HOME`, `homeLabel`; az utazásban `G.trip.home`, új játékhoz `PROF.home`); `DIST_X=2`: a játékbeli km kétszer gyorsabban telik (`buildLeg`: `pk=PXKM/(ts*DIST_X)`); útvonal: `GEOC` (városok koordinátái), `LEGS` (22 szakasz, ~9700 km; a `path` elemei lehetnek koordináták is: a szerpentin cikcakkja a GPS-en; szakasz 6. eleme opciók: `{rg,serp,hp}`), országok és helyi nevek (`CTRY` sebességhatárokkal, `CITYCC`, `LOCN`/`locName`), domborzat (`ALT` magasságok, `buildTerrain`: `leg.gr`/`leg.el` 50 m-es mintákban, `gradeAt`, `elevAt`, `leg.slopes`, `leg.hps` hajtűk, `leg.borders`), útszéli táblák (`drawTerrainSigns`, `roadSign(…,cc)` országonkénti stílussal), szerpentin a háttérben (`drawSerpBG` -> `drawSerpLevels`: a felső fordulószintek a hegyoldalon ellentétes lejtéssel (`SERP_C`, `SERP_S`), támfallal, a hajtűnél ékben futnak le; `scrDy`-jal döntve), alagutak (`buildTunnels`, `leg.tunnels` {x0,x1,km}, `tunAt`, `drawTunnels`: hegytömb, portálok, mennyezeti lámpák a `lights`-ba), helyi nyelvű feliratok és saját benzinkút-márkák országonként (`LOCS`, `loc(cc)`, `poiCC(p)`, `curCC()`, helyi pénznem: `locPrice`), játszóház épülete (`drawPlayHouse`), szakaszgenerálás, tájrajz (`drawFar`/`drawMid`/`drawNear`), megállók (`drawPOI`), lámpák (`lightState`: zöld 20 / sárga 3 / piros 10 mp), előre megrajzolt képtárak (`layerTiles`, `sprite`) |
| `js/game.js` | játékállapot (`G`, `P`, `LEG`), lejtő: `P.gr` meredekség, `P.tilt`; csíkos rajz (`GRC`, `scrDy`, `tiltOn`: a talaj külön képre, 8 px-es csíkokban függőlegesen eltolva, ne alakítsd ferdítésre/forgatásra, az szoftveres rajzolásnál 25%-kal lassabb), pihenő (`drawRest`: a család mozdulatsora, `REST_APA`), hajtűkanyar (`hairpins`, `nextHp`; a kép nem ugrik), alagút (`tunnels` üzenet, `tunnelScr`, sötétítés a `darkness()`-ben), határ (`borders`), szakaszonkénti tájegység (`legRg`), `update`/`updPlay`, autopilóta (`startAuto`, `autoDrive`, `tapPOI`), sérülés/totálkár, autómosó, HUD (`drawHUD`, `drawStrip` haladási sáv, `drawLightAdvisor`), plakát (`drawPoster`), mentés (`save`/`loadSave`), képkocka-ciklus (`frame`, interpoláció `renderI`), minőségszabályzó (`qualityStep`); padkán álló radaros rendőr (`radar` entitás háromlábú traffipaxszal, `copPerson`, 600 m-es előrejelzés), baleseti helyszín (`scene` entitás: `updScene` oltás/füst/gőz, `drawScene` rendőr, tűzoltók, mentősök, sérültek; `debris` törmelék; dugó `jam`), ütközéskor a másik autó is sérül (`trafHurt`, `e.hurt`/`e.hz`), segítség minijáték nélkül (`drawHelpBtn` SEGÍTEK gomb, `K.helpTap`/Enter, `drawHandshake`, `hsIcon`) |
| `js/app.js` | DOM-menük (`menuDef`, `menuAction`), költségnapló, telepítés, offline/frissítés (`autoOffline`, `doUpdate`), hibanapló- és billentyűzet-ablak, kilépés/vissza-gesztus csapda |
| `js/shops.js` | boltok, benzinkút, szerviz, játszóház (`SHOPS.jatszo`) |
| `js/minigames.js` | minijátékok; a játszóház játékai (`MINI.bowl` bowling bábufizikával, `MINI.pit` labdafürdő, `MINI.tramp` trambulin; `playEnd`: jó eredménynél +1 kedv, a boltlapról `it.play` indítja) |
| `js/crash.js` | törésteszt (Apa garázsa): 300 m-es pálya követő kamerával, saját vezetés (`ctDrive`: fokozatok, motorhang, ABS) vagy automata, ütközés (`ctImpact`, lassított `hit` fázis), lassulásgörbe (`ctPulse`, `ctChart`), öv nélküli mód, útburkolat (`CT_SURF`), csomag (`ctMass`, rögzítetlen bőrönd), visszajátszás közeli kamerával (`ctReplay`, mentett `CT.i0`), beállítás-almenü (`CT.cfg`), fékpróba (`ctBrakeRes`), folyadékszivárgás (`ctLeak`, `CT.fp`), elgörbült futómű és szétdurranó gumi (`ctCar`), röntgen (`CT.xray`) a hajtáslánc sérülésével (`ctDT`; a merev motor+váltó egyben tolódik, `ctMap(99.5)`), értékelés (`ctScore`, `ctPanel`); vezetés közben a `#touch` csak a két pedált mutatja (`crashui` osztály) |
| `js/wreck.js` | roncsoló műhely: 11 eszköz (`WK_TOOLS`, ebből lőfegyverek: `wkFire`; nyomva tartott eszközök: `WK_HOLDT`; a gombok `wk…` műveleteit az `app.js` `menuAction` a `ctAction`-nek adja tovább), a sérült autó egy képben (`wkDC`) műveletlistából (`WK.ops`: dent/hole/cut/tint/scorch/glass/crease/det, `wkOp`), 5 leszakadó rész + 2 kerék (`wkHurt`, `wkDetach`, `wkWheelHurt`), olvadás izzó foltokkal (`wkHeat`, `WK.hot`, cseppek, tócsák), prés (`WK.sq`), kerék levegője és futóműve (`air`, `leak`, `susp`), körvonal-benyomódás (`crush`, `wkEdge`), folyadéktartályok (`WK_RES`, `wkLeakHit`, tócsák `WK.fp`, benzintűz), hajtáslánc-alkatrészek (`WK_COMP`, `wkDT` sérülés a lemez védelmével, `wkDTUpd` következmények: füst, gőz, leállás, kieső motor, lengő féltengely; álló része gyorsítótárban `wkDL`), Motor és Röntgen gomb, hő- és fagykamra (`wkClimate`: `WK.ta` levegő, `WK.tc` autó, `ice`, `brit` ridegség -> `crack` művelet és szilánkos leválás, `burn`/`sag` műveletek, dér- és izzásréteg `wkTints`, panel `CHAM_R`/`wkChamBtn`); a `crash.js` `CT.dest` jelzővel adja át neki a frissítést, rajzot és menüt (bal oldali `ctside` gombsor) |
| `js/time.js` | időgép (lusta betöltés, a `game.js` horgai `typeof` ellenőrzéssel: `tmPre` az `updPlay`-ben, `tmDraw`/`tmTop` a `drawPlay`-ben, `tmUnder`/`tmCarO`/`tmCarFX` a `drawPlayer`-ben, `tmReset` a `startLeg`-ben, `tmFlush` az `onSC`-ben; `o.deco` a `drawCarSide`-ban): állapot `TM` (`era`/`view`: now vagy a `CHAIN` egyik idősíkja, `hold` 88 km/h-s töltés 300 képkocka, `fx` átmenet: lángcsóva `trails`, villanás, időalagút `tmTunnel`, érkezés), korszakban a szakasz helye `TM.legDist`-ben vár, a `P.dist` közben a korszak saját 4 km-es (`ERA_KM`, `ERA_PX`) távja (a `save` a `legDist`-et menti); saját vezetés `tmEraUpd`, 3 időüzemanyag után ugorhat tovább (`tmReady`); krétakor `pastBG` (borostyán, T-rex `TM.rex`, láva), 2126 `futBG`/`futFG` (nano-szerviz `gateX`, időkapu `portX`, lebegés `tmHover`); autó dizájnok `DESIGNS`/`DSG` (`cv-design`, a nyitás `PROF.tm`), KRONO panel (`TM.panelR`, J billentyű: `K.kronoP`); a rétegek `layerTiles`-szal, korszakonként legfeljebb 3 réteg (a képtár 8 csempés) |
| `js/eras.js` | idősíkok a `time.js`-hez (utána töltődik): `ERA_SKY`, `ERA_BG` (3 réteg: távoli, közép, közeli sáv + út egy csempében: `eraGround`), `ERA_SETUP`, `ERA_LOGIC` (feladatok: mamutcsorda `TM.herd`, ördögszekér `weed`, fénycsóva `beam` + `P.lightMode`, veterán autó `oldcar`, kaszkadőrjelenet `TM.stunt`, nanofelhő `swarm`), `ERA_ENT` rajzok, időüzemanyag `itemDraw`, időkapu `portalBack`/`portalFront`; találkozások `NPCS` (idősíkonként 2, `npcSetup`/`npcLogic`/`npcUI`, megállás az autó előtt a felső sávban: `npcNear`, gomb `TM.cbtnR` / Enter, beszélgetés `lines`, jutalom `rew`, ár `cost`), emberalak `npcFig`, járókelők és állatok `WALK`/`walkerLogic`, korabeli járművek `VEH`/`vehLogic`/`drawVeh`. Az idősíkok adatai és sorrendje a `time.js`-ben: `ERA`, `CHAIN`, `TM_NEED`=3 (`TM.fuel`), `nextOf`, `PROF.tm.at` (honnan folytatja), `tmItems`, `tmEnd`, `tmBump` |
| `js/towns.js` | települések (lusta betöltés, a `world.js` `drawMid` hívja, `typeof tSeed` ellenőrzéssel): országonkénti stílus (`TST`: homlokzat, tető, tetőforma), városi ház (`townHouse`), falusi ház (`villageHouse`), nevezetességek (`LMD` rajzok, `TLMK` városonként, falvaknál `v:` templom + egyedi tárgy, ismeretlen városnál `g:` székesegyház), helyük a szakaszon (`townLM`, `leg.lmk`), rajz 80%-os méretben sprite-ként (`drawTownLM`) |
| `js/map.js`, `js/geo.js` | térképrajz, durva Európa-partvonal (`GEO`) |
| `js/gps.js`, `js/geohd.js` | teljes képernyős interaktív GPS, részletes partvonal (`GEOHD`, Natural Earth 1:50m) |
| `sw.js` | service worker, gyorsítótár neve `csaladi-vakacio`, `ASSETS` lista |
| `version.json` | verzió + fájlméretek (a frissítés ellenőrzi velük, hogy minden fájl az új verzióé) |
| `tests/` | Playwright tesztek (lásd fent), kimenet a `tests/out/` mappába (gitignore) |

Betöltési sorrend (`index.html`): kritikus: core, radio, car, world, game, app; utána lusta: towns, geo, map, gps, geohd, minigames, shops, crash, wreck, time, eras (`window.LAZY_DONE`).

## Android-alkalmazás (APK)

- `android/`: WebView-alapú alkalmazás (`MainActivity.java`), a játékot az APK-ba másolt `assets/www`-ből tölti (`WebViewAssetLoader`, https://appassets.androidplatform.net/assets/www/index.html), így első indításkor is offline.
- Építés: GitHub Actions (`.github/workflows/apk.yml`) minden feltöltéskor, kiadás: `releases/download/apk/csaladi-vakacio.apk`. Itt helyben nincs Android SDK; az eredmény: `gh run list -R strattila90-hue/Ede-kaland-`.
- Aláírás: `android/csaladi-vakacio.keystore` (jelszó a `app/build.gradle`-ben). Ne cseréld le, különben az új APK nem telepíthető a régire.
- JS-híd: `window.CVNative` (`NTV` a `core.js`-ben): `speak`, `stopSpeak`, `hasTts`, `saveFile`, `share`, `openUrl`, `exit`, `version`. Alkalmazásban nincs service worker és `autoOffline`, a Frissítés gomb az új APK-t nyitja meg (`apkUpdate`).
- Új játékfájl (pl. kép, hang) a workflow „Játékfájlok” lépésébe is kell, ha nem a `js/` vagy `icons/` mappában van.
- **Háttérfrissítés:** az alkalmazás (`Updater.java`) magától letölti a weboldalról a `version.json`-ban felsorolt fájlokat a saját tárhelyére (méret-ellenőrzéssel), és a következő indításkor (vagy `reloadGame`) azokból fut. A JS oldalon `cvUpdate(fajta,verzió,üzenet)` jelez (`READY` / `NEED_APK` / `APK_READY` / `FAIL`).
- **`android/NATIVE_REV`:** az alkalmazás-keret sorszáma (a `version.json` „apk” mezője). **Ha a Java-kódot, a manifestet vagy a JS-hidat (`CVNative` új függvénye) módosítod, növeld eggyel**, különben a régi alkalmazás csak a játékfájlokat frissíti, és az új híd-függvények hiányoznak. Ilyenkor az alkalmazás a háttérben letölti az új APK-t, és egy koppintással telepíthető. A JS mindig nézze meg, létezik-e a híd-függvény (`typeof NTV.x==='function'`).

## Teendők új fájlnál vagy átnevezésnél

Egy új JS fájlt **három helyre** kell felvenni: `index.html` betöltőlista, `sw.js` `ASSETS`, `tools-version.py` `files`. Különben offline vagy frissítéskor hiányzik.

## Kezelőfelület-stílus (játékon belüli rajz)

Új HUD-elem, panel, gomb vagy felirat csak ezeket az értékeket használja; ha eltérést látsz, igazítsd ide (a `jatek-csiszolas` skill alapján).
- **Háttér:** panel, gomb, sáv: `UI_BG` (`rgba(8,11,18,0.88)`); egysoros felirat (üzenet, címke): `UI_PILL` (`rgba(8,11,18,0.78)`). Mindkettő a `core.js` elején. Kivétel csak a jelenet fölötti halvány hátterek (0.55–0.6: SEGÍTEK gomb fénye, kedv-szívek).
- **Sarokkerekítés** (`frr`, és a keret `rrect`-je ugyanannyi): nagy panel (40 px magas fölött) 10, közepes doboz (17–38 px) 7, egysoros felirat (11–13 px) 5.
- **Szöveg:** `text(...)` 1-es méret a normál, 0.6–0.8 csak apró jelölésre (km-címke). Színek: fehér `#ffffff` fő adat, szürke `#9fb0c2` címke, sárga `#ffd84a` kiemelés/cél, zöld `#7cff7c` / `#5bd06a` jó hír, narancs `#ffb347` figyelmeztetés, piros `#ff8a8a` / `#ff8a5a` baj, kék `#9fd8ff` / `#9fe8ff` tájékoztatás.
- **Ikonok:** emojit ne használj (se a menüben, se feliratban). A saját rajzolású ikonkészlet a `core.js` elején van: `ICO` (24×24, 2 px vonal), DOM-ban `ico('név')`, menüpontban `ic:'név'`, statikus HTML-ben `<i data-ico="név"></i>`, vásznon `icoDraw(g,'név',x,y,méret,szín)`. Új ikon kell? Rajzold meg ugyanebben a stílusban, és vedd fel az `ICO`-ba.
- **Üzenetek (`flash`, `tmSay`):** legfeljebb ~55 karakter (ennyi fér el egy sorban), egy rövid mondat, a gomb vagy billentyű zárójelben a végén. A `wrapTxt` két sorba töri, ami mégis hosszabb, de ez csak biztonsági háló. Ha egy ikon, szín vagy a meglévő kijelzés (haladási sáv, megállás-gomb) már elmondja, ne írd ki szövegben is.

## Fontos szabályok és buktatók

- **Teljesítmény telefonon:** nem a felbontás, hanem a képkockánkénti rajzolási műveletek száma a szűk keresztmetszet. Új tájelemet a `sprite()` / `layerTiles()` képtáron keresztül rajzolj, ne képkockánként sok `fill`/`arc` hívással. Ne használj `shadowBlur`-t, `filter`-t, és ne olvass vissza a vászonról (`getImageData`).
- **Minőségszabályzó:** csak a valóban késő képkocka (két kép között >26 ms) számít akadásnak. A telefon saját 60/120 Hz-es váltása nem. Ne alakítsd vissza a frissítési idő minimumához mérő változatra (az okozta a 30 kép/mp-es hibát).
- **A menü frissítése (`appTick`) a `frame()`-ben fut minden képkockán**, nem a `render()`-ben, mert a főmenü képét a játék nem rajzolja újra (`TITLE_DRAWN`).
- `app.js`-ben a `$()` hiányzó elemnél egy üres elemet ad vissza (régi oldal + új szkript keveredésekor se álljon le a menü). Az `app.js` utolsó sora `window.APP_OK=true`; ha ez nem fut le, a betöltő egyszer tisztán újratölt.
- **Szöveg:** `text(g,str,x,y,col,scale,align)`. A betűk színenként és méretenként egy-egy atlaszképben vannak (`glyphAtlas`, `drawGlyph`, legfeljebb 40 atlasz). **Ne hozz létre elemenként külön kis vásznat** (betűnként, tárgyanként): telefonon ezer fölötti kis vászon miatt a rendszer leállította a játékot (hibanapló: „VÁRATLAN LEÁLLÁS”, „betű 1276”). A számot tartalmazó szövegek betűnként rajzolódnak, nem kerülnek a szövegtárba (`STC`, legfeljebb 80).
- **Elveszett vászontartalom:** Androidon a Chrome memóriahiánykor elveheti a vásznak tartalmát, és üresen adja vissza (tünet: nincs felirat, az autóból csak ablak és kerék látszik). Minden gyorsítótár-vásznat `mk()`-val vagy `watchCv()`-vel hozz létre, a `cvCheck()` ilyenkor `flushCaches()`-sel mindent újrarajzol. Új, `mk()`-val készült tárolt képet az `onSC()`-ben is nullázz.
- **Mentés:** `localStorage` kulcs: `csaladi-vakacio-v2`, `routeV:2` (a régi, 12 szakaszos mentést a `loadSave` átalakítja).
- **Arculati korlátok:** a gyorsétterem saját „Burger Pont”, nem McDonald's. A térkép neve „GPS”, nem Google Maps. Az autó saját tervezésű, nem a Citroën C4 Picasso másolata.
- **Frissítés és service worker:** az `sw.js` a tárolt fájlt adja vissza (`ignoreSearch`), ezért a frissítéshez kért fájlokat (`?t=` vagy `cache:'no-store'`) a `sw.js` külön ágon mindig a hálózatról kéri. Ezt ne vedd ki, mert akkor a méretellenőrzés soha nem megy át, és a frissítés örökre elakad (v2.16.2 – v2.21.1 hibája). Tartalék: `swInstallNew`, `cacheMatches`, `cleanReinstall` az `app.js`-ben.
- **Hibanapló:** `elog(kind,msg)` (`kind`: `hiba` / `info` / `leállás`), a felhasználó a főmenüből küldi el. Ha „véletlen kilépést” jelent, először a naplót kérd.
- Változás után legalább a `node --check` és a `tests/flash.py` fusson le; játékmenetet érintő változásnál a `tests/soak.py` is. Utána frissítsd a README-t, és léptesd a verziót.
