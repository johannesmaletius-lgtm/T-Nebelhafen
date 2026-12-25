# P3-J — Ferry scenes and characters
**Player-facing game language is now English.** Keep internal filenames / IDs stable. Four new original 1672×941 room plates: `kai2.webp` (Pier 2), `henriette-fahrgastraum.webp` (Passenger Lounge), `henriette-bruecke.webp` (Wheelhouse), `anlegerbuero.webp` (Ferry Office). There are no necessary clue values baked into any image. The English documents and puzzle logic are DOM overlays. Original NPC sprites (enna.png portrays Swantje Boysen): `design/p3-props/enna.png`, `moeller.png` (stationary busts with true alpha); lossless `ferry-npcs.webp` source and reproducible export. No animations claimed. Place Captain Swantje Boysen (asset enna.png) behind the chart desk near (495,470), Möller behind the ticket counter near (230,527). Adjust to the foreground depth of actual scene. Neither should obscure the document hotspots. 
See [canonical English script](../../docs/story/en/03-FORTY-ONE-NAMES.md), and the [original German technical draft](../../docs/story/kapitel/03-EINUNDVIERZIG-NAMEN.md) only for structural context. The English version supersedes German wording completely.
 
### Provisional scene geometry (normalised x,y,width,height; at = foot coordinate)
| room | hotspot | rect | at |
|---|---|---|---|
| Pier 2 | ferry/gangway entrance | .646,.397,.106,.27 | .69,.735 |
| | Ferry Office door | .156,.36,.065,.37 | .185,.79 |
| | timetable board | .228,.367,.053,.19 | .25,.79 |
| | cargo crates / covered area | .304,.425,.106,.23 | .375,.76 |
| | hand cart | .752,.605,.183,.20 | .86,.83 |
| | signpost | .855,.196,.1,.087 | .88,.84 |
| | return path to harbour | .005,.83,.056,.16 | .05,.90 |
| Passenger Lounge | exterior door left | .002,.233,.071,.63 | .08,.87 |
| | passenger list | .085,.295,.078,.147 | .15,.825 |
| | ticket register/clipboard | .171,.333,.04,.109 | .186,.825 |
| | old ticket punch | .12,.494,.036,.091 | .15,.825 |
| | deckhand (sprite) | .095,.40,.10,.17 | .19,.825 |
| | benches | .223,.528,.53,.2 | .49,.792 |
| | forward corridor | .821,.245,.101,.455 | .87,.765 |
| | wheelhouse door right | .941,.28,.058,.504 | .957,.84 |
| Wheelhouse | exit left | .003,.097,.097,.744 | .105,.87 |
| | Boysen (sprite) | .244,.31,.11,.18 | .31,.80 |
| | bridge log | .144,.50,.083,.073 | .19,.81 |
| | chart | .215,.49,.119,.076 | .29,.81 |
| | helm | .427,.427,.155,.264 | .51,.79 |
| | shift-board (fictional) | .838,.163,.147,.256 | .86,.815 |
| | signal/radio | .739,.418,.104,.104 | .79,.825 |
| | stairs down | .814,.519,.185,.294 | .873,.87 |
| Ferry Office | old manifests (blue/red) | .427,.538,.172,.078 | .52,.86 |
| | receipt roll | .604,.52,.073,.092 | .65,.86 |
| | codeboard | .684,.263,.14,.275 | .76,.846 |
| | shift wheel | .713,.107,.079,.139 | .76,.846 |
| | ticket punch | .104,.43,.042,.083 | .135,.89 |
| | filing drawers | .268,.532,.079,.281 | .30,.86 |
| | exit right | .848,.14,.151,.704 | .915,.87 |
### Walk polygons
pier [[.005,.84],[.15,.783],[.3,.73],[.55,.68],[.73,.69],[.85,.76],[.99,.85],[.99,.98],[.005,.98]];
lounge [[.005,.89],[.17,.82],[.29,.772],[.77,.77],[.9,.755],[.99,.87],[.99,.98],[.005,.98]];
wheelhouse [[.005,.88],[.15,.83],[.33,.79],[.62,.79],[.79,.83],[.88,.865],[.99,.91],[.99,.98],[.005,.98]];
office [[.005,.9],[.16,.862],[.3,.86],[.53,.85],[.75,.85],[.99,.86],[.99,.98],[.005,.98]]. These are first-pass visual estimates, not renderer test evidence. On the ferry use subtle ocean/rain outside windows, avoid camera sway that makes pointer input difficult.
