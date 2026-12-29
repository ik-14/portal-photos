# Portal Photos artwork

The built-in Imagegen tool produced the two map backgrounds and the [postcard](public/art/postcard.png). The game draws the four photo doors, photographer, gull, grass and controls separately.

## Current maps

| Background | Image size | World size | When it appears |
| --- | --- | --- | --- |
| [Landscape](public/art/landscape.png) | 1672 × 941 | 2016 × 1134 | The window is wider than it is tall. |
| [Portrait](public/art/portrait.png) | 941 × 1672 | 640 × 1134 | The window is square or taller than it is wide. |

Each layout has its own paths, door positions and bench in [map.ts](src/world/map.ts). If you move a landmark, check its landing, the route across the nearest bridge and the [grass coverage](src/world/grass/plant.ts) on that map.

[PhotoDoor](src/world/portals/PhotoDoor.tsx) frames each preview with [SVG scenery](src/world/portals/Scenery.tsx) that visitors can click or tap. The local drawing grid spans 64 × 120 units with its origin at the bottom center of the photograph. [Door settings](src/world/portals/stops.ts) select the photo and horizontal crop for each destination.

### Landscape prompt

```text
Use case: precise-object-edit
Input image 1 is the exact edit target. This is a production game map aligned to existing code. Perform a surgical object removal. Treat all pixels as locked except the three flower-trimmed stone arches and their interiors. Remove all three stone arches entirely, together with the glowing scenes inside them, the colored light they cast and the flowers growing directly on them. Erase the pink doorway near the riverside houses at 24% across, 37% down, the purple doorway in front of the pointed glass skyscraper at 50% across, 24% down, and the teal doorway near the white cliffs at 65% across, 45% down. Fill each small gap by naturally continuing the landscape behind it in the same sharp pixel art style. Leave the three existing peach sandy path landings open, empty, flat and in exactly their current positions. No new objects, gateways, doors, arches, monuments, glow or markers.
Preserve every other detail in the image as exactly as possible. Keep the precise 16:9 canvas, viewpoint, crop, scale, color palette, crisp pixel edges, sunshine and shading. Do not move or resize the three wooden bridges, the entire winding path and its forks, river and shorelines, buildings, four chimneys, glass spire, cliffs, sailboat, seagulls, shrubs, flowers or trees. Keep the large open grass meadow at the bottom and the single brown bench under the bottom-right trees perfectly unchanged. No text, UI, borders, new paths or characters. Output the entire edited game map.
```

### Portrait prompt

```text
Use case: precise-object-edit
Asset type: Single full-bleed 9:16 PORTRAIT mobile game terrain background (a tall phone wallpaper).
Input image 1 is the landscape map to edit. Reflow that exact sunny pixel-art world into a vertical phone composition. Preserve the source's bright spring palette, chunky crisp pixel clusters, top-down oblique viewpoint, lighting, shadows, and landmark designs. Remove EVERY portal, stone archway, glowing opening and wall of flowers, and remove birds. The only water, buildings, rocks and large features should be confined to the TOP THIRD. The bottom two thirds must be unobstructed grassy game space.
Top 37% of the tall frame: recompose the same compact miniature world. Cluster the four tall white chimneys atop red brick Battersea Power Station and terraced riverside homes toward the upper left, with the gleaming glass Shard nearby, just left of center. Warm green hills back the skyline all the way to the top, no sky. On upper right, the white chalk cliffs curve into a sparkling turquoise blue sea, with one tiny sailboat. A small bright blue river winds across this upper third with reeds along the edge. ONE beautiful little bowing timber footbridge in the horizontal center crosses the river from foreground to background. Its near end must land 35% down the frame. Match the bridge and water style from the source.
Bottom 63%: a single wide uninterrupted walkable meadow. Open negative space of sunny plain, evenly mown soft yellow-green grass matching the reference foreground, very little texture, a few broad soft pixel shapes of slightly lighter or darker greens. A narrow winding pale sandy trail runs from the bridge down the meadow, forking gently, with a branch exiting at left and a curved branch leading to the bottom edge. Keep the paths modest in width. Only a few very tiny wildflower clusters at the far edges. At the extreme lower right corner only, add a very small wooden bench by a single small leafy tree cropped by the right frame edge. Keep the meadow otherwise very clear for game pieces to be drawn later.
Do not place ANY portals, arches, doorways, people, animals, birds, text, letters, numbers, icons, signage, labels, interface, frames, screens or borders. Deliver a vertical edge-to-edge pure game background.
```

## Earlier studies and postcard prompts

<details>
<summary>Show the original concept, earlier maps and both postcard designs</summary>

### Original concept

```text
Use case: stylized-concept
Asset type: Landscape 16:9 design study for a proposed original game-like photography website called Portal Photos. One evocative full-bleed concept screenshot, just the screen.
Show a charming miniature Southern England journey compressed onto a single contiguous top-down pixel art overworld. Fill the frame edge to edge with the landscape. No horizon or sky. True handcrafted crisp 2D pixel art, consistent visible pixel grid, purposeful clusters like a 400 by 225 native resolution upscaled with nearest neighbor. Combine old handheld adventure charm with rich modern indie color design. No logos from real games.
COMPOSITION: A winding sandy path comes up through a green wildflower meadow from the bottom and forks left, up, and right across little wooden bridges. A small yet very legible ORIGINAL player sprite in a sunflower-yellow raincoat, teal satchel and dark bobbed hair stands at the fork with a tiny camera, facing a glowing portal on the path right of center. A small inquisitive white gull in a coral scarf is beside them. A sparkling turquoise river makes a lazy S under the bridges to the sea. At upper left, cozy terracotta London riverside terraces and an iconic stylized red brick Battersea Power Station with four white chimneys. At upper middle, a blue glass needle-like Shard in a small cluster of riverside buildings. The right third is rolling grass-topped white chalk cliffs with a coastal footpath and sparkling blue sea below, seagulls and tiny sailboat. Invented geography that feels walkable, intimate and legible. Frame the bottom corners with groups of leafy trees. Let big, quiet pockets of grass separate the landmarks.
MAIN FEATURE: Three clearly visible jewel-like arched stone gateways standing on paths near their landmarks. The closest is large and mossy, just to the right of the character, with a luminous aquamarine border framing a glimpse of the actual sunny white cliffs and sea, a few cream star shaped sparkles and a soft pool of light. The two smaller portals have coral and lilac glows. Bright sunny golden-hour grass, jade shadows, ocean blues, warm cream.
UI: the only interface is one small charming stitched oxblood passport book icon with a gold camera on it at top left and one small cream pixel speech bubble anchored above the closest portal, with a dark ink pixel font that reads exactly "Seven Sisters". No other text, no heading, no mockup border, no floating dashboard. This is a visual proposal for the mood, not an asset sheet.
```

### First map

This prompt turned the concept illustration into a background for the first playable map.

```text
Edit the attached ORIGINAL pixel art map concept into an empty playable landscape background for the same original game. Preserve its gorgeous rich detailed handcrafted pixel clusters, colors and composition. Landscape 16:9, camera pulled back by about 10 percent to reveal a little extra meadow and foliage around the edges, a bit of open space above all landmarks. Show the complete top of the Shard. No horizon. Full bleed, fixed top-down view. Remove the player character, animal companion, passport icon, label 'Seven Sisters', speech bubble and ALL text and UI. Replace them seamlessly with the underlying scenery, widening the paths slightly. No people, no text or graphic overlays whatsoever.
Keep the three glowing arch doorways exactly as in the concept, with three distinct landscapes inside. Preserve the left pink arch by Battersea, the purple arch in front of the Shard, and the front-right aqua arch at Seven Sisters. Each must be distinct and jewel bright and not covered by the scenery. IMPORTANT keep a wide clear sand pathway, safe open space for a character to stand in front of each arch, bridges and a generously sized open central path intersection. Make the middle bridge and path connect to the purple doorway. Reduce the size of the very large right-hand arch by 15 percent and move it a little to the right to make the world look more balanced. Leave a clear gap of grass between the center and right portals. Retain the sweeping coastal cliffs, bridges, waves, meadow and river, butter-yellow wildflowers, the foreground trees and red brick skyline, blue-green depths. Pixel art with crisp, clean hard square pixels, never blurred, no tilt-shift, no painterly noise. Keep the paths between portals green and gold, wide, bright and easy to read.
```

### First postcard

The original postcard used the concept illustration as a reference.

```text
Make a NEW landscape illustrated souvenir postcard (3:2 horizontal aspect ratio) that is a collectible reward for this original pixel art adventure. Use the supplied image as reference for the unique characters, pixel art style and locations ONLY. Change the framing completely to a low-angle joyful close-up keepsake as if our seagull photobombed our selfie. A delightful white seagull with gold beak and a little red neck scarf is very close in the right foreground with wings out creating a playful silhouette, eyes closed happy, while our photographer with a bob haircut and yellow coat and teal bag, smiling, is waving just behind and a little to the left of the gull facing the viewer, on a high grassy cliff. Both characters prominent and toward the bottom half. In the rolling scenery behind them the white chalk cliffs of Seven Sisters, turquoise water with sailboats and the sunlit London skyline with Battersea power station and The Shard in the distance under pink-gold fluffy clouds at sunset. Just a tiny arc of a magic doorway in the distance. Warm golden sunlight, soft long shadows, bright flowers, pink sky. Crisp carefully crafted pixel art. Layout like a printed travel postcard, tiny ivory paper border framing the whole image, big legible beautiful vintage cream hand lettered title with burgundy drop shadow across the sky near top reads exactly "From city to sea". Only those words. No other text, no game interface, no passport icon, no stamp, no drawings of a postcard lying on a table, just the full flat printable artwork.
```

### Expanded meadow

This earlier landscape with stone arches provided the reference for the new backgrounds.

```text
Edit this original full-bleed pixel art map for an expanded game world. Landscape 16:9. Slightly zoom OUT keeping the visual identity, rich colored architecture and precise crisp pixel art of this image, but simplify the grass, give the scene MORE OPEN SPACE at bottom. The new scene continues on all sides, especially the bottom third. The top two thirds should tell the SAME story, the SAME three portals, similar size, locations and colored glow as original, and the same landmarks. Important keep each portal big enough to see through, only 3 portals TOTAL. Left pink portal at Battersea along red brick Thames, middle violet portal at The Shard with a wooden bridge DIRECTLY below it leading south to the path junction, turquoise portal to the right by the white Seven Sisters chalk cliffs and ocean far right, an ENLARGED EMPTY MEADOW in the foreground. Preserve bridges to all archways. Connect to the portals by clean sandy winding paths. Keep the organic path fork around the exact center of the image, a little below the middle vertically. Much more open walkable green meadow BELOW the fork all the way down. There is no horizon or sky.
The biggest change is WIDE EMPTY GRASSY AREAS of clean, quiet spring-green field punctuated with a few groups of tiny white daisies, a gentle winding footpath curving down to the lower left through the new meadow, with a little rustic wooden bench on the grass near the lower right edge looking out at the sea and two leafy trees framing it. Sparser flowers and fewer props. Grass will be rendered with a shader later so use SIMPLE GREEN GROUND without blades, broad quiet areas of color, broken up with dappled patches of golden sunlight. Calm jade shadows under trees. Give the eye space.
Stay faithful to the rich magical vintage 2D HAND-PIXELLED look of this art, gorgeous spring day, crisp pixel edges and delightful depth. Clean organic pixel clusters, minimize dithering and visual noise. Preserve the white cliffs, river and neighborhood in detail without losing their scale. No characters. No icons. No lettering or UI anywhere, no numbers, no banner, no borders, no HUD.
```

### Photographer and revised postcard

The [photographer sprite](src/world/sprites.ts) was drawn in code using Ismail’s portrait and 3D avatars as visual references. The [current postcard](public/art/postcard.png) uses the previous postcard and a sheet of poses rendered from that sprite. The original portrait and models are outside the game.

```text
Edit image 1, the original vintage pixel-art souvenir postcard. Replace ONLY the character in the yellow coat on the left with the young adult man whose pixel-art design is shown in image 2, the character sheet. Draw this man as an entirely integrated character in the same charming, joyful, detailed pixel art illustration style and selfie pose as the original postcard. Use his warm medium brown skin, dense short black tight curls with a few small curls hanging over the forehead, tapered sides, expressive dark brows, fine mustache and short neatly trimmed dark goatee, dark brown eyes smiling, a happy smile, short sleeved pale powder blue T-shirt, and teal crossbody camera bag. No glasses. Keep his arm extended to the bottom left as if holding a selfie camera, other hand waving. Match the warm sunset lighting. Keep the white gull with red scarf on the right, the cliffs, Battersea Power Station, Shard, sunset ocean and the exact legible lettering “From city to sea” and cream border as in original image 1. Full flat postcard, landscape 3:2, no extra lettering, no extra characters, no other changes. Image 2 is a character reference only.
```

</details>
