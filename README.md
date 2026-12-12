English · [Magyar](README.hu.md)

# Family Vacation (Családi Vakáció)

A side-scrolling family road-trip game: drive a minivan with five family members from a Hungarian town of your choice (19 to pick from, Komárom by default) across Europe, with real distances, real fuel use and a real budget (in forints).

![Gameplay](docs/demo.gif)

### [▶ Play now](https://strattila90-hue.github.io/Ede-kaland-/) · [Download APK](https://github.com/strattila90-hue/Ede-kaland-/releases/download/apk/csaladi-vakacio.apk)

[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE) [![Last commit](https://img.shields.io/github/last-commit/strattila90-hue/Ede-kaland-)](https://github.com/strattila90-hue/Ede-kaland-/commits) [![Repo size](https://img.shields.io/github/repo-size/strattila90-hue/Ede-kaland-)](https://github.com/strattila90-hue/Ede-kaland-) ![PWA](https://img.shields.io/badge/PWA-installable-5a0fc8) ![No build step](https://img.shields.io/badge/build-none-blue) ![Vanilla JS](https://img.shields.io/badge/vanilla-JS%20%2B%20canvas-f7df1e)

The game is in Hungarian. It runs in the browser, can be installed as a PWA, and works offline once loaded.

Installation guide (Hungarian): [TELEPITES.md](TELEPITES.md)

## Features

- **22 legs, about 9,700 km, 14 countries**: Komárom, Lake Balaton, Zagreb, the Vršič pass, Venice, Rome, Nice, Madrid, Lisbon, Paris, Berlin, Prague, Vienna and back home.
- **Real-scale driving**: distances, speed limits per country, fuel consumption and a 60 L tank of a 125 hp, 7-seat minivan. Terrain with climbs, descents and a hairpin serpentine (50 bends) on the Vršič pass.
- **The family**: Dad, Mum, Anna, Petra and baby Atti. Choose who travels; mood, tiredness and needs affect the trip. Characters speak with text-to-speech.
- **Stops along the way**: petrol stations, shops, a burger place, a car wash, a service garage, mini-games.
- **Smarter autopilot** (v2.48): when you pick a stop, the car steers around potholes, puddles, cones, crashes and broken-down cars, overtakes slow vehicles, keeps a braking-distance gap to traffic ahead and only pulls in at the kerb lane; lane changes get exponentially quicker with speed. More realistic crash damage on all vehicles, a proper tractor wheel and mouse-pointer hints on desktop.
- **Lifelike eras, more thrills, fun facts** (v2.52): on desktop the light switch row is clickable too (lights, fog lights, flasher, hazards, radio); every time-travel character, animal and vehicle has been redrawn with realistic proportions and shading; new chases (sabre-tooth cat, mounted bandits) and a meteor shower with impact markers; stopping beside a pedestrian makes them share a fact about their era.
- **Seaside, beach stops and panoramas** (v2.51): a coastal landscape on the Italian coast, the Côte d'Azur and the Côte Vermeille (open sea to the horizon, headlands, sailboats, beaches, umbrella pines and palms); beach stops replace rest areas there, and stopping at a beach or a mountain-pass viewpoint shows a slowly panning panorama photo (+2 mood, +2 photos).
- **Realistic door opening** (v2.50.1): doors open again on arrival and swing outward on their front hinges (foreshortened panel, visible door edge with latch, cabin interior in the opening); rest-stop doors open and close smoothly.
- **Faster trips, new landscapes and passes** (v2.50): distance runs at a road-dependent pace (towns and villages as before, country roads 4x, motorways 10x, serpentines unchanged) while the odometer still shows real km, so the full tour takes about 11-12 hours of driving instead of 44. New regions: Dutch-German polder, Polish forests, Czech-Moravian hills, the Pyrenees and the Apennines; two new serpentines (Futa Pass, Banyuls Pass) and new villages on the long legs.
- **Service lanes at stops, traffic while you stand** (v2.49): petrol stations, the car wash and shops have their own lane beside the road with an exit and an entry ramp (villages keep kerbside stops); traffic keeps flowing past while you refuel, shop or fix a tyre, and cars behind change lane or wait. More realistic petrol station (forecourt, pump islands, pumps with displays and nozzles, canopy lights, shop) and car wash (wash hall, gantry on rails, water jets, mist, foam curtain, roof dryer).
- **Interactive GPS map** with the whole route, and a trip ledger, photo album and achievements. Since v2.53 you can tap any stop on the GPS map (petrol station, shop, tobacconist, burger place, garage…), even 15-20 km ahead: the map closes, Dad's autopilot drives there and stops, and the chosen stop shows at the right end of the progress strip.
- **Damage, total loss, tow truck and repair shop** (v2.47: the flatbed's wheels roll, it has proper fenders, wheel wells, a hydraulic tilt frame and a winch cable to the car; mud and dust build up in detail on the car and its wheels, and leaking fluids drip, splash and spread into puddles), plus "Dad's garage": a **crash-test lab** (walls, dummies, braking tests, replay, X-ray of the drivetrain) and a **wrecking workshop** with 11 tools (hammer, bullets, laser, press, explosives, heat and frost chamber).
- **Every town looks different** (v2.43): buildings in each country's own style, and every city has its own landmarks (Eiffel Tower, Colosseum, Brandenburg Gate, Atomium, Sagrada Família, Komárom's Monostor fortress...); every village has its own church and a unique sight.
- **Lifelike roads** (v2.43): roadside police with a tripod speed camera announced 600 m ahead, accident scenes with a burning wreck, firefighters putting it out, paramedics with injured people, debris and a traffic jam; buses and trucks with brake lights, turn signals and diesel smoke; help stranded drivers with a handshake button. Game kilometres pass twice as fast as before.
- **Time machine** (v2.44): pick the *Kronos time machine* car design, hold 88 km/h for 5 seconds and the car leaves blazing fire trails, flashes blue and jumps to the **Cretaceous** (volcanoes, long-necked dinosaurs, amber, a T-rex chase) and then on to **2126** (flying cars, neon towers, a hovering car and a nano repair gate) before coming back home. Two more car designs unlock along the way. Since v2.45 the journey runs through **8 eras** (Cretaceous, Stone Age, Wild West 1888, 1944 blackout, 1975 oil crisis, a 1995 movie studio, 2126 and the nano age of 2500): collect 3 time-fuel items in each era and solve its task (wait for a mammoth herd, dodge tumbleweeds, switch off your lights, overtake vintage cars, nail a stunt scene, avoid nanobot swarms) to travel on. Since v2.46 each era is 4 km long, with two characters to stop and meet (a baby triceratops, a cave family, a sheriff, a movie director, a robot...), period passers-by and animals on the pavement, and period vehicles to overtake (stagecoach, vintage cars, studio tram, hover cars).
- **Cleaner screen** (v2.54): shorter in-game messages (one line, up to ~55 characters; anything longer wraps instead of running off-screen), one consistent look for panels and labels, and the KRONO panel moves aside when the light buttons would cover it.
- **Tunnels, serpentines, dirt** (v2.55): 12 road tunnels in the Alps, Apennines, Pyrenees and on the Ligurian coast (dark inside, ceiling lamps, a reminder to switch on the lights); on serpentines the next switchback levels of the road show on the hillside above you, with small cars on them, instead of the screen jumping at each bend; dirt now covers the whole car (dust film, specks, drip streaks from the windows and roof, mud splashes behind the wheels, dusty roof box and windows).
- **New icon, install guide** (v2.56.1): a new app icon (the family car with its roof box on the road to the mountains at sunset), screenshots and a step-by-step installation guide ([TELEPITES.md](TELEPITES.md)).
- **Abroad, playhouse, family at rest** (v2.56): abroad, shops, kiosks, newsagents, garages and car washes have signs in the local language (Tankstelle, Alimentari, Tabac, Myjnia…), and each country has its own made-up petrol station brand with its own colours, plus prices in the local currency. New stop: the **playhouse** with three playable games: **bowling** (aim, then power; the ball hooks, pins knock each other over; 3 frames), a **ball pit** (pick the colour Petra asks for) and a **trampoline** (tap just before Anna lands, and she jumps higher and does somersaults). At rest stops the kids play tag, go down the slide and jump around; Dad stretches, bends, squats and rubs his back, and Mum sits on the bench with a coffee. The family is drawn in more detail: both arms, joints, a collar and belt for Dad, a tunic for Mum, a skirt for Anna and a striped shirt for Petra. On serpentines the road levels above zigzag in opposite directions, with stone retaining walls, guardrails on the valley side, trees in between and haze in the distance.
- **Car radio**, synthesized engine sound, day and night, weather, wildlife, traffic.
- **Android app (APK)** with background updates, plus keyboard, touch and gamepad-style controls for any screen size.

## Screenshots

![Main menu](docs/screenshot-menu.png)
![Driving](docs/screenshot-drive.png)

## Run locally

No build step and no dependencies: plain HTML and classic `<script>` files.

```bash
git clone https://github.com/strattila90-hue/Ede-kaland-.git
cd Ede-kaland-
python3 -m http.server 8765
# open http://localhost:8765/index.html
```

The service worker (offline mode) only works over `http://`, not `file://`.

## Tech

Vanilla JavaScript, HTML5 canvas (all graphics drawn in code), Web Audio for sound, a PWA with a service worker, and a thin WebView-based Android wrapper built by GitHub Actions. Tests use Playwright.

## Contributing

Issues and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE) © 2026 strattila90-hue

---

If you like it, please give it a star — it really helps!
