# Ride a bike through Madrid

A bicycle ride through the centre of Madrid in the browser. You fly in past the Almudena and the Royal Palace, land on a bike on the Gran Vía and ride wherever you like, from the Royal Palace to the Retiro. Real streets, real buildings with their real heights, traffic that stops at red lights and people who wait at the zebras.

Needs a browser with WebGPU (current Chrome, Edge or Safari) and a real graphics card.

## Run it

```sh
npm install
npm run dev      # http://localhost:5199
npm test         # physics, traffic, crowd and city data
npm run build    # static files in dist/, ready for any web host
```

Chromium on Linux may keep WebGPU switched off. This opens the game with it, in a profile of its own:

```sh
chromium --user-data-dir="$HOME/.cache/madrid-bike-browser" --ozone-platform=x11 --enable-unsafe-webgpu --enable-features=Vulkan --use-angle=vulkan --app=http://localhost:5199/
```

`--ozone-platform=x11` matters: with Vulkan under Wayland, Chromium 159 leaves every 2D canvas empty, so the maps, the shop signs and the number of the bike are missing. Headless pictures do not show this. The game follows the refresh rate of the screen its window is on.

| Ride | Keys |
| --- | --- |
| Pedal, steer, brake | W, A D, S or the arrows |
| Sprint, bell | Shift, Space |
| Map, and jump to any street | M |
| Look around | Mouse |

On a phone the left thumb rides and steers, the right side looks around.

## How it works

| Where | What |
| --- | --- |
| `src/city` | Façades, ground, trees, street furniture, landmarks, traffic, people, rain on the streets, fountains and the city beyond the edge |
| `src/core/herd.ts` | Draws thousands of like things: a compute pass sorts them by view and distance, the GPU draws them indirectly |
| `src/core/skyline.ts` | Knows the roofs, so that great buildings behind other houses are not drawn |
| `src/light` | The sun stands still, so house shadows and open sky are worked out once on loading; one sharp shadow map follows the rider |
| `src/look` | Materials, the one way everything takes its light, mirrors on wet ground, and the final picture |
| `src/ride` | Bicycle physics, handlebars, camera, controls, sound and the flight |
| `src/ui` | Map, street names, speed and sights |
| `tools/city` | Python: open data in, compact files in `public/city` out |
| `tools/assets` | Python: surfaces, leaves, rooms, vehicles, people, the rider's gloves and bicycle |
| `models` | Blender files of the bicycle, street furniture, vehicles and landmarks |
| `tools/blender` | Scripts that build the palace, the churches and the other monuments inside `models/landmarks.blend`; `finish.py` writes the model file. `clutter.py` makes the kiosks, plants and other small things |

Coordinates are metres: x to the east, z to the south, y up from 640 m above sea level, with the origin in the middle of the 3000 × 1800 m area (EPSG:25830).

## Build the city again

The finished files are in the repository. To make them from the sources, with [uv](https://docs.astral.sh/uv/):

```sh
uv run --with pyproj tools/city/fetch.py                                             # about 250 MB into data/raw
uv run --with numpy,scipy,shapely,pillow,mapbox_earcut,pyproj tools/city/build.py    # the area
uv run --with numpy,scipy,shapely,pillow,mapbox_earcut,pyproj tools/city/rim.py      # what lies around it
```

`tools/city/area.py` holds the borders of the area. Moving them is the first step towards more of Madrid; buildings with a known style are listed in `src/city/layout.ts`, landmarks in `src/city/landmarks.ts`. Great houses can be dressed with bays from Blender (`KITS` in `layout.ts`): the walls stay those of the cadastre, the bays are fitted to them.

## Look at it without riding

Put these behind the address, and join them with `&`:

| Query | Effect |
| --- | --- |
| `ride` | Skips the flight |
| `on=Gran_Vía` | Starts on that street |
| `at=x,z,degrees` | Starts at that spot |
| `view=x,y,z,tx,ty,tz` | Holds the camera still |
| `cars=0`, `people=0` | Empties the streets |
| `scale=1` | Fixed resolution, no automatic steps |

`tools/views.sh callao sol gate` takes pictures of the usual places with a headless Chromium; `node tools/close.mjs mupi kiosk` takes close ones of cars and street furniture; `node tools/pace.mjs "on=Gran_Vía&demo=1,0,1" 10` rides along and tells how many pictures came each second (`SIZE=1920x1080` for another window). Measure with no other browser drawing: they share the graphics card. Where pictures come late, effects and resolution go down by steps (`src/look/ease.ts`), measured against the pace of the display.

`node tools/assets/posters.mjs` prints the street posters from photographs taken in the game.

## Sources

Map data © OpenStreetMap contributors (ODbL), Dirección General del Catastro, and PNOA and MDT of the Sistema Cartográfico Nacional (CC BY 4.0). Models, surfaces and people are listed with their authors and licences in [credits.html](credits.html).
