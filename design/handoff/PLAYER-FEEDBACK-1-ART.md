# Art order 1 from Jo's first play test (for ChatGPT / James)

**Date:** 25 December. **Do this before everything else in this folder.** Jo played the public build on a phone. What he said about the pictures, in short: the words in the art are still German, the pictures are a little too clear, some things do not look like pixel art at all, and so the backgrounds and the people do not fit together.

ChatGPT makes all pictures. Claude only builds them in. Please deliver on your own branch (`james/...`) under exactly the file names below. A partial delivery is fine: priority 1 can go live on its own.

## Status, 25 December, 11:05 UTC

**Delivered and live, thank you:** English signs on Harbour Square (night, before dawn, Friday, morning layer), new Council Chamber, Clock Loft and Lantern Room, icons `k3-deichsel` and `k3-doppelstreifen`. Claude checked the three rooms in the running game: all clickable areas, clock hands, date flap and lamps still fit.

**Small repairs in the new pictures, please do these first:**

| File | Problem |
| --- | --- |
| `public/art/rooms/k5-ratssaal.webp` | Two flat, plain brown posts are left over from the old placeholder, at the left of the left window and the right of the right window (x about 190 to 235 and 1312 to 1360). Please remove or draw them. |
| `public/art/props/k5-fenster-tag.png` | The daylight view of the Council Chamber windows is still flat. The new night view has a ferry, a lighthouse and pier posts. Please draw the same view by day, with the same bars and flowers, same size (370×426), without covering the wall around the arch. |
| `k5-boysen`, `k5-schenk`, `k5-tidemann-saal` in `public/art/props/` | Their legs are still plain dark blocks drawn by code. Next to the new rooms this is the most visible flaw. Please draw them standing, full body. |

**Pixel sample:** `design/pixel-grid-sample/hafenplatz-native.png` looks right in the running game. Jo is asked for approval. Please wait for his yes before redrawing the other rooms.

**Who does the interface:** the portrait bar and large text are fixed in `src/ui` and live since commit 7c654e0. Please do not merge the second version from `james/nebelhafen-release-check-responsive`; both together change each other's sizes.

## Priority 1: no German words in any picture (done)

| File | Painted in now | Please change to |
| --- | --- | --- |
| `public/art/rooms/hafenplatz.webp` | "Fundbüro der Gemeinde", "Fahrplan" | "Lost Property Office", "Timetable" |
| `public/art/rooms/k5-hafenplatz.webp` | same | same |
| `public/art/rooms/k5-schluss.webp` | same | same |
| `public/art/props/k5-morgen.png` | same (morning overlay) | same |

This is the first picture of the game and the last one. Keep camera, positions and sizes exactly as they are, because every clickable area is measured on them. Please look through all other plates and props as well, and name any further German word you find.

## Priority 2: one common pixel grid, slightly coarser

![Now and target](reference/pixel-grid.png)

Measured in the current files: the plates have more than 50,000 colours and almost every pixel differs from its neighbour. They are detailed paintings with a pixel look, not pixel art. The characters are drawn on their own, larger grid, and the game then enlarges them by odd factors. That is why they look pasted on.

**Target: a little coarser, not retro.** The right half of the picture shows the coarseness only. It was made by simple shrinking and is not a drawing to copy.

- **Native size of a room plate: 836×470 real pixels.** The game shows each one as 2×2. Deliver the 836×470 original as PNG. The view stays the same.
- **One colour set per room, about 64 to 96 colours.** Characters share the lamp orange, night blue and shadow colours of the rooms. Keep strong colours strong: Mara's red hat and yellow coat must stay red and yellow.
- **Hard edges.** No half-transparent edge pixels, no soft brush, no blur. Light falls off in steps or dithering.
- **Characters on the same grid.** Standing height in native pixels at the front of a room: Mara 196, Bodo 170, Ada 186. At the back about two thirds of that: Mara 131, Bodo 114, Ada 124. Please draw both sizes, so nothing has to be enlarged by odd factors.
- **Same line weight** for people, props and background: one native pixel, dark blue-brown, not pure black.
- **Order:** `hafenplatz` with Mara and Bodo first, as a sample. Jo looks at it, then the rest follows in chapter order.

## Priority 3: new objects for the new puzzles

Icon format as before (transparent PNG, same size as `public/art/items/kassette.png`), on the new grid. Until they arrive, the game uses existing icons as stand-ins. Each object must be recognisable at 50 px on a phone. Pairs that belong together (roll and spool, tray and tray with ice, cold and warm blanket) should look like the same object in two states.

| File in `public/art/items/` | Object | Chapter |
| --- | --- | --- |
| `pinzette.png` | Long steel fish-bone tweezers from the fish stall | 1 |
| `streifen.png` | Damp strip of paper, freshly pasted, curling at one end, "00:35" | 1 |
| `leerkassette-zu.png` | The dishwashing cassette with that strip stuck over the gap in its edge | 1 |
| `k2-rolle.png` | Narrow roll of paper from the ticket dispenser, with a hole through the middle | 2 |
| `k2-bleistift.png` | Hexagonal office pencil, straight and new | 2 |
| `k2-spule.png` | The same roll of paper sitting on the same pencil like on an axle | 2 |
| `k2-verfuegung.png` | Old directive, one sheet, edges wavy from steam, half a seal on the margin | 2 |
| `k4-sieb.png` | Flat metal draining tray for wet fish, full of holes | 4 |
| `k4-eisschale.png` | The same tray with a block of ice in it, a paper slip frozen inside | 4 |
| `k4-slip.png` | Wet freight slip from 1978, handwritten entry (no readable words) | 4 |
| `k5-rahmen.png` | Brass picture frame seen from the back, glass still in it, held by four bent pins | 5 |
| `k5-streifen.png` | Flat, thin, stiff strip of steel from a file binder | 5 |
| `k5-glas.png` | The pane of glass from that frame, with one bright reflection | 5 |
| `k5-plaid.png` | Folded wool blanket from the armchair, cold | 5 |
| `k5-decke.png` | The same blanket, warm (faint steam) | 5 |
| `k5-r118.png`, `k5-w19.png`, `k5-comparison.png` | Thin copy of a resignation letter; lamp request form W-19; both laid over each other | 5 |
| `k6-haelfte.png` | Torn half of a printed log sheet | 6 |
| `k7-salz.png`, `k7-marke.png` | Paper bag of coarse salt; small brass tag from the ice | 7 |
| `k8-kohle.png` | Sheet of carbon paper, dark blue, one corner curled | 8 |
| `k8-loeschblatt.png` | Used blotting paper with mirror-image writing (no readable words) | 8 |
| `k9-tinte.png` | Small jar of cuttlefish ink | 9 |
| `k10-schnur.png`, `k10-kloeppel.png` | Parcel string; the NZ 4 stamp hanging on that string as a bell clapper | 10 |

## Priority 4: puzzle pictures as pixel art

Many puzzle windows still show smooth vector drawings made by code: straight edges, flat colours, no pixels. Next to the rooms they look like another game. Please draw them on the same grid and with the colours of the room they belong to.

| Chapter | Pictures that are vector drawings now |
| --- | --- |
| 1 | Harbour map with the sheet of tracing paper, the plugs of the test module, the wall of clocks |
| 2 | Town Hall front with the windows, teacup with thermometer, clock face, safe dial, switchboard |
| 3 | Mooring post with the ship's side, sea chart with its marks, crane frame with the prints |
| 4 | Scale with crate and weights, recorder disc, crane from the side and from above, crate 17 from above |

- **Order:** start with the Town Hall front, the teacup and the mooring post as a sample. The rest after Jo has seen them.
- **File names:** `public/art/puzzles/k<chapter>-<name>.png`, 1 native pixel shown as 2×2. Width at most 418 native pixels, because phones in portrait are narrow.
- **Moving or clickable parts as separate transparent files** (clock hands, weights, plugs, the ship), each cropped to its own size.
- **No words or numbers in the picture.** The game writes them, so they stay readable.
- Whatever shows the solution now (which window is lit, the height of the red rail, the shape of a stamp) must stay just as clear.

## Please do not change

File names, camera, positions of doors and objects, code, texts, puzzles. If a picture needs something moved, write it in your handoff note and Claude moves the clickable area.
