# Portal Photos

Explore four photo doors on a single map. Tap a photograph or its illustrated scenery to walk over and step inside. All four doors stay in view, with a separate layout for portrait screens.

| Door | Opening photo | Passport |
| --- | --- | --- |
| Battersea | By the Power Station | One stamp |
| The Shard | Above London Bridge | One stamp |
| Seven Sisters | Pebble Beach | One stamp |
| Jazz Club | Jazz Club, London | Optional visit |

Open a photo from the map or passport to earn that place’s stamp when it loads. Close the photo after your third stamp to collect the downloadable postcard. You can reopen it from the passport.

The two layouts share your stamps. Rotate your phone or resize the window to switch maps. Your photographer returns to the new starting point. Stamps survive a reload when local storage is available and stay in the same browser at the same site address.

## Play on this Mac

Double-click **Play Portal Photos.command** in Finder. It opens [the local game](http://127.0.0.1:4173/) in a browser. Keep the Terminal window open while you play. If the preview is already running, the launcher opens it directly.

| Action | Controls |
| --- | --- |
| Walk | Click or tap the ground, use WASD, or use the arrow keys. |
| Brush the meadow | Move the cursor through the grass or swipe a finger across it. |
| Put on sunglasses | Tap the photographer. Tap again to take them off. |
| Sit down | Tap the bench southeast of the fork, or stand next to it and press Enter. Walk to get up. |
| Enter a photo | Click or tap the photo or its scenery. When nearby, press Enter, E, or Space. |
| Look around | Drag or use the arrow keys. Scroll, pinch, or use plus and minus to zoom. |
| Switch shots | Pick a thumbnail, use the arrows beside the thumbnails, or press [ or ]. |
| Return | Use the back button or Escape. |
| Open the passport | Select the red book or press P. Choose a stamp to filter photos. |
| Get a hint or turn on sound effects | Select the gull or press the question mark. Sound starts muted. |

## Two playable sketches

Open [Open field](http://127.0.0.1:4173/ideas/#field) to walk through the grass and into a photograph. Try [Night bus](http://127.0.0.1:4173/ideas/#bus) to pick a stop and press the red button. Both sketches use the game's panorama viewer and leave the passport unchanged. Their [source](src/ideas) loads only on the separate ideas page.

## Run from source

Use Node.js 22 or newer with npm. Run these commands inside the project folder.

```sh
npm ci
npm run dev
```

Vite serves the game at [localhost on port 5173](http://localhost:5173/). The local Express server listens on port 3001. For a production preview, stop the dev servers and run the following commands.

```sh
npm run check
npm run lint
npm test
npm run build
HOST=127.0.0.1 PORT=4173 npm start
```

## Photos and storage

The map and passport use small previews. The Three.js viewer loads the selected panorama on demand. Nine wide sweeps stop at their edges. The jazz club and *Last Light on the Moor* wrap through 360°. Open the passport to browse all eleven photos. Browsers without WebGL get a 2D viewer.

**Open in tab** uses a temporary browser URL that disappears on reload. **Upload to server** is a separate choice when the API is available. It writes a JPEG, PNG or WebP up to 10 MB into the ignored `uploads/` folder. The list belongs to the current browser session and lives in server memory. Restarting the server clears the list but leaves files on disk. Anyone with a file URL can access it on that server. Use the tab option for private photos.

Vercel runs `npm run build -- --mode static` and serves `dist/` without Express. This build publishes the WebP photos and previews, skips the upload API and leaves the original JPEGs and their location metadata out of the deployment. The originals remain in the Git repository. Visitors can still open images in their own tab.

## How the meadow works

[Planting](src/world/grass/plant.ts) samples the active background and scatters tufts on walkable grass. The same seed keeps each root in place as the window resizes. One WebGL2 draw call renders the blades as instanced triangle strips.

[BendField](src/world/grass/field.ts) tracks sideways lean and downward pressure in world coordinates. Each frame the player, gull and pointer press into that grid. A damped spring brings the blades back up. The [vertex shader](src/world/grass/meadow.vert.glsl) samples both channels, combines them with passing gusts and holds the roots still. The [fragment shader](src/world/grass/meadow.frag.glsl) shades the blades in bands.

Tune brush size and strength in the [renderer](src/world/grass/renderer.ts). Its Canvas 2D fallback uses the same grid with fewer blades when WebGL2 is unavailable. Reduced motion turns off wind and pointer animation.

## Where to make changes

- [Photo catalog](src/photos.ts) sets titles, groups and viewing directions. [Door settings](src/world/portals/stops.ts) choose the opening photos and preview crops. [Door artwork](src/world/portals/Scenery.tsx) adds the animated SVG scenes.
- [Map](src/world/map.ts) defines paths, door positions and framing for both layouts. [World](src/world/World.tsx) handles walking, input and the gull.
- [Player and gull](src/world/sprites.ts), [icons](src/components/Pixel.tsx) and [map effects](src/world/ambient.ts) use original pixel art drawn in code. [Art notes](ART.md) document the map and reward illustrations.
- [Panorama renderer](src/components/Panorama.tsx) handles controls, projection and the fallback viewer.

The original JPEGs remain in `public/textures/`. Optimized views live in `public/views/`, with smaller files under `thumbs/`. When adding a photo, keep those names in sync with its catalog ID and run the tests.
