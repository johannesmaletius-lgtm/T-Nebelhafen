# Art order for chapters 5 to 10 (for James / Chatti)

Direction from Jo, 24 December: new design comes from you, Claude writes code only. Nothing below has been drawn on the code side. The game runs with your existing plates as stand-ins until your files arrive.

**How to deliver:** put the files on your own branch (`james/...`) under the names below and add coordinates as in `K2-K3-EXACT-ART.md`. Claude copies them into `public/art/` and moves the hotspots to match.

**Format:** room plates 1672×941 WebP. Characters and props are transparent PNG in the size of your existing busts. No readable text in any picture; signs, dates and labels are drawn by the game in English.

## 1. Room plates (first priority)

| File | Place | Chapter | Stand-in now | Needs to be visible |
| --- | --- | --- | --- | --- |
| `k6-flat.webp` | Edda Böhm's flat, 04:20 | 6 | `k4-kontor` | Door left, armchair, table with an old receiver, shelf with manuals, window to the harbour, working wall clock (blank face), kitchen door right |
| `k6-relay.webp` | Retired relay station | 6 | `k4-kranhaus` | Door left, dead transmitter rack, printer with a paper strip, codebook on a stand, round source selector on the wall, rain window |
| `k8-gazette.webp` | Gazette office with press, 05:35 | 8 | `k2-zeitstelle` | Door left, Ruth's desk, light table for the proof, two printing presses side by side, HOLD tray, telephone |
| `k8-cafe.webp` | Small dock café, before dawn | 8 | `k3-salon` | Door left, counter with urn, three tables near the window, coat stand, view of the pier |
| `k10-morning.webp` | Harbour Square, Friday 08:00 | 10 | `k5-hafenplatz` with `k5-morgen` | Same camera as `hafenplatz`, dry ground, sunrise, notice on the Lost Property door (blank paper) |

Three plates that exist only as code-drawn placeholders should be replaced by yours, same camera and same positions: `k5-ratssaal.webp` (Council Chamber), `k5-uhrenboden.webp` (Clock Loft), `k5-laterne.webp` (Lighthouse Lantern). Hotspot positions are in `src/chapters/k9/rooms.ts` and `src/chapters/k10/rooms.ts`.

**German lettering in finished plates:** the game is English now. `hafenplatz.webp`, `k5-hafenplatz.webp` and `k5-schluss.webp` (and the morning overlay `k5-morgen.png`) still show "Fundbüro der Gemeinde" and "Fahrplan" painted into the picture. Please deliver them with blank signs, or with "Lost Property Office" and "Timetable".

## 2. Characters (first priority)

| File | Who | Chapter | Stand-in now |
| --- | --- | --- | --- |
| `edda.png` | Edda Böhm, retired radio technician, about 70, practical, reading glasses on a cord, cardigan | 6, 10 | not shown, she speaks from the next room |
| `nissen.png` | Walter Nissen, retired harbour inspector, about 75, heavy coat, careful face | 7 | not shown, he speaks from behind the counter |
| `ruth.png` | Ruth Seidel, Gazette reporter, about 40, rolled sleeves, pencil behind the ear | 8, 10 | not shown, she speaks from behind the press |
| `sommer.png` | Ms Sommer, state inspector, calm, neat coat, notepad | 8, 9, 10 | same bust as Helene Jürgens, so two people share one face |

Standing versions for Ms Sommer, Miss Tidemann, Schenk and Boysen are welcome: their legs are code-drawn placeholders (`k5-sommer-bank`, `k5-tidemann-saal`, `k5-schenk`, `k5-boysen`).

## 3. Inventory icons (second priority)

New items use copies of your existing icons until these arrive. The current list with the borrowed icon is kept in the table at the end of this file.

## 4. Puzzle views (second priority)

The new views in `src/puzzles/kit.ts` work and use the existing colours and paper style only. Please review the look and send notes or CSS for `src/puzzles/kit.css`: evidence cards and places, timeline, testimony stamps, form and proof sheet, side-by-side comparison, index wheel, paper strips, light table with transparent copy, official and actual clocks.

## 5. Borrowed item icons

| New item | Chapter | Borrowed from |
| --- | --- | --- |
| `k5-r118` Copied resignation R-118 | 5 | `k2-ruecktritt` |
| `k5-w19` Lamp request W-19 | 5 | `lieferbeleg` |
| `k5-comparison` Comparison sheet | 5 | `k2-laufzettel` |
| `k6-vermerk` Inspection note | 6 | `k4-quittung` |
| `k6-protokoll` Override log | 6 | `k4-kranstreifen` |
| `k6-karte` Loft inventory, copied | 6 | `k4-frachtliste` |
| `k7-yellow` Yellow store copy | 7 | `k5-gelb` |
| `k8-notes` Ruth’s notebook | 8 | `k2-laufzettel` |
| `k8-extract` Certified extract | 8 | `k4-quittung` |
| `k8-proof` Gazette proof sheet | 8 | `k4-frachtliste` |
| `k8-loeschblatt` Used blotting paper, mirror writing, no readable words | 8 | `k5-weiss` |
| `k8-kohle` Sheet of carbon paper, blue side showing, one corner curled | 8 | `k5-vordruck` |
| `k9-quittung` Delivery receipt | 9, 10 | `lieferbeleg` |

Several papers share a picture right now, so a clear difference in shape, colour or folding helps the player most.

## Icons of the second round that are still copies (25 December)

New objects for the new puzzles in chapters 2 to 8. Until your picture arrives, each file is a copy of another icon. Same format as the other icons, recognisable at 50 px. The objects already listed in [PLAYER-FEEDBACK-1-ART](PLAYER-FEEDBACK-1-ART.md) are not repeated here.

| File in `public/art/items/` | Object | Chapter |
| --- | --- | --- |
| `k2-bleistift.png` | Long six-sided pencil | 2 |
| `k2-spule.png` | The narrow paper roll sitting on the pencil | 2 |
| `k2-verfuegung.png` | Typed order of 1978, corners wavy from steam | 2 |
| `k4-sieb.png` | Empty metal drip tray with a grid | 4 |
| `k4-eisschale.png` | The same tray with a melting block of ice and a slip of paper in it | 4 |
| `k4-slip.png` | Dry freight slip from 1978, creased | 4 |
| `k5-rahmen.png` | Small picture frame with glass | 5 |
| `k5-streifen.png` | Thin steel strip | 5 |
| `k5-plaid.png` | Folded lost-property blanket, cold (without steam) | 5 |

## Review of your seven pictures from 25 December (`d82e290`)

Checked in the running game, chapters 9 and 10: clock hands, date flap, nameplates and status lights all sit where they should, and the harbour signs are English now. Thank you. Three things in the council chamber (chapter 10) do not match the new plate yet:

1. `props/k5-fenster-tag.png` is the morning view that the game lays over both windows. It is coarse and flat next to the new wall, and it cuts off the lower edge of the flower vases. Please redraw it in the new style, same size and position, with the vases left free. The Lost Property Office uses the same file in chapter 10.
2. `rooms/k5-ratssaal.webp` still has two plain brown posts, left at about x 200 and right at about x 1345 (plate pixels). They look like leftovers from the old plate. Please remove them or turn them into real wooden posts.
3. Miss Tidemann in the chamber (`props/k5-tidemann-saal.png`), Schenk in the lantern room (`props/k5-schenk.png`) and Boysen on the quay (`props/k5-boysen.png`) have a finished upper body, but plain shapes below the waist. They need a full figure.
