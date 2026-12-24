# Nebelhafen — editorial and visual review, chapters 1–10
**24 December 2026 | English production handoff | proposals, not a second story canon**

Reviewed the ten English chapter scripts in this directory and the seventeen existing chapter 1–4 room plates on `james/p1-art` (base b851c1e). The coordinator's current developer branch d84c4c6 has the German five-chapter prototype integrated; the later chapters below are reviews of the English design, not claims that they have been played. No timing has been independently measured for the complete English campaign. Keep actual puzzle IDs/solutions, existing assets and save flags wherever possible. This review is deliberately additive: implement the highest-value changes while translating and extending the existing game, rather than restart the project.

## Editorial verdict
The strongest feature is the premise: an office can cancel tomorrow, but not the real world. Mara's sealed parcel makes that abstract joke a tangible problem. The weakest stretch is chapters 5–9: too many variations of compare two records, ask somebody what they observed, find a permission, and repeat the conclusion. That can feel like an administrative training exercise. Make every chapter a miniature story in which somebody wants something, disagrees, changes their behaviour, and makes a consequence visible. The 45–60-minute target should come from reasoning and interacting, not counting dialogue clicks. Preserve the 1978 case, all exact clue values, and the final Friday reveal.

### P0: close these story questions before English integration
1. **Why tonight, why fifteen years?** Establish an independent state audit scheduled for 08:00 on physical Friday 12 November; give it a special reason (the Department IV closure in April forced an independent close-out of old accounts). Previous annual internal carry-forward was rubber-stamped, not fifteen identical cancellations or fifteen years without anybody asking. Quast inherited control of the recurring entry he created in 1978 and never closed it. Make annual replacement of ice a progressively ridiculous cost, not a clever profitable scam. Add a short note to the K2 notice or K4 invoice linked to the already-existing inspection; one visible consequence for Quast (irrecoverable expense and accountability). K7 reveals the pattern, not K1.
2. **Why doesn't Boysen simply speak?** She can and does explain the current voyage in K3. She has only this year's current bridge strip available for ordinary inspection; the sealed set of older ship records is a formally addressed original packet. Show she sent it because the audit now threatens to close the account falsely, but does not know who altered the signature. Bodo's official receipt in K9 restores chain of custody; no year-by-year copies, pink contents or proof of the old loss in K3. Make the sealed-envelope rule Mara's professional choice, not arbitrary fear of magic. Give an optional K1 line justifying it: "I opened a letter once because the address was wrong. The address wasn't the problem." No mandatory invented backstory quest.
3. **Two clocks, one actual day.** K1 21:10 actual reception, header Friday, is a false sender field; 23:45 gate clock stops, 23:47 public notice, 00:20 real Friday/24:20 officially Thursday. Explain why manual Friday header and subsequently extended Thursday coexist: advance-completed transfer record first, then the office postpones closing/audit. Neither changes physics. At 08:00 the 32-hour official Thursday would advance to Saturday; the independent audit was never controlled by the local display. Have Ada say that in K6, and the inspector use an independent wristwatch in K8/K10. Don't force arithmetic if the player already understood the first conversion. The official clock correction is an authorised change to the local record, not a magical sunrise trigger.
4. **What has actually been proved?** K3 four decades? No, annual 1979–1993 (15 sets): the 41 *names* map to freight tags, not actual missing humans. K4 only three weights and one inspected crate, never claim all 41 contained ice unless an actual corroborating record is introduced. K5 copied W-19 image proves copied authorisation, not which individual pasted it. Tape identifies a declared sender and independent receipt, not a cryptographic proof of Quast personally transmitting. K10 Quast must acknowledge his own responsibility for the original loss, authorising the ongoing false account and the signature alteration, or explicitly clarify who altered it and how he authorised it. Do not leave an unexplained fourth villain. Replace "There are no further copies of the completed delivery" with "There are no other ship copies for that account": the pink copies prove the account was not genuinely completed. Change K10 A2 to distinguish possession/use of NZ4 from the ice observation.
5. **An ending people feel.** We need more than correcting a form: before K3 briefly show how cancellation hurt a normal resident (bread delivery, shift, misplaced pay packet). Make it the same optional resident seen again at the Gazette and at dawn, with their ordinary Friday restored. No new required branch, expensive crowd simulation, or real personal details. Bodo's identity, Ada's professional credibility and Mara's delivery should each have a visible personal payoff. Keep the delightful full stop and three copies callbacks.

## Character voices / conversation design
- **Mara Fink:** brisk, hands-on, impatient with euphemisms. A person who carries heavy things in the rain notices boots, weight, smells, address, physical route. She wants a signature and a dry pair of socks. Can be wrong: jumps to "missing people" or "open the package"; she learns to wait for proof, without becoming a perfect lawyer.
- **Bodo Klee:** formal, precise, occasionally very funny because he's sincere. Uses a full sentence, a small affectionate detail or a dated memory instead of an aphorism. He sometimes believes an old rule too much. A frightening personal conflict: the system he spent his career defending is treating him as disposable. By K9 he uses the system to protect somebody, by K10 he records a messy truth instead of a tidy lie.
- **Ada Voss:** skeptical, observant, technical but not a lecturer. She wants a clean test result, initially doubts the paperwork investigation, then recognises it is necessary. She can miss social context. Start with a concrete object, not "let us distinguish the fields" in every scene.
- **Rux:** terribly helpful until two of his rules contradict. **Tidemann:** never wastes a syllable, has authority behind a counter; her standing up later is a gesture, not a speech. **Boysen:** sea expressions, practical; would rather get her crew home. **Matthes:** direct businesswoman protecting her shop, knows weights by feel. **Edda:** warm, mildly impatient mentor; not a second Ada. **Ruth:** reporter with a strong need for a printable story, not a neutral quest terminal. **Quast:** initially passive constructions used to evade responsibility; by K10 he speaks simple active sentences. **Sommer:** calm, insists on checking, not an antagonist.
- Humor should arise from contradictory incentives and physical behaviour. One gag can develop over three chapters; don't have everybody deliver clever quips, or retell the same three-copies joke every time. Keep K1 counter joke, K2 lit-window/tea, K3 ticket booth, K4 herring roll, K9 original callback. In the confession let the silence work.
- **Talk is a mechanic.** Offer at least one conversation puzzle per chapter where the player chooses a specific question/evidence, receives a meaningful response, and follows up. Ask about personally seen events before presenting the record. A wrong accusation can make the NPC correct a concrete claim, not lock the player out. Alternate voices can have different reactions; no need to build a reputation/morality engine. Distinguish witnessed fact from guess in the journal once, then use a visual badge instead of repetitive lecture. Avoid dialogue that states the answer before the player selects it. Let the player make the deduction and then show character reaction. Make optional conversations reveal something human; keep all required clues accessible after skip/reload. Give important conversations six to twelve natural turns with interruptions, silence, body language, and differing goals, not six consecutive speeches. Wrong item reactions should be object-specific or one short line; never spoil a solution.

## Ten chapter repair cards
### 1 — The Missing Day (opening hook)
**Risk:** the first minute exposes retirement, transfer, parcel, missing date, 41 names and multiple future times while the player has not met anyone. Too much exposition. Keep only the cancellation notice, rain-soaked parcel and counter in the first exchange. Discover the ferry discrepancy and Bodo's case by actual clicks. Introduce Ada through the ringing phone after two discoveries.
**Replacement opening** (once Mara has spotted the notice):
Mara: "They've cancelled Friday."
Bodo: "Tomorrow, technically."
Mara: "Friday was tomorrow until they put the sign up."
Bodo: "Well, I doubt the sign has informed the tide."
[Mara picks up the parcel.]
Mara: "Somebody's left a perfectly good delivery out here."
Bodo: "Is there an address?"
Mara: "There was. Now it says 'Tomorrow'."
[Player inspects sleeve.] Existing NZ4 and Old Pier 4 clues stay exact. Let the first correct map overlay point to the distant lighthouse rather than narrate it. Give one short resident moment and one optional absurd inventory look.
**Art:** Harbour Square is a genuinely strong opener, good composition and silhouette. Keep it. Clock and timetable need exact native overlays as in P1 polish, English functional text. Move rain to animated layer outside only; preserve bench, phone booth, map points. Use a brief close-up of dripping parcel sleeve floating in the foreground and snap back to the full room. At end show the three correct hands and the lit Town Hall window.

### 2 — The Wrong Channel (bureaucratic comedy)
**Risk:** current English brief's index wheel/courtyard route and existing code's actual nine-ish distinct interactions differ; use latest running room-swap 12/13, switchboard 22/12/31, safe 29-12-78, tea 25 minutes, GAZETTE 9273883, window/half seals. Keep these. Legal terms P-118 and R-118 should be revealed in a readable comparison, not spoken by every character.
**Dialogue puzzle:** Rux will not open a new case; Bodo wants access and Mara wants to skip the queue. Rux changes his mind when the player shows the dated existing case, not because player picked the nice line.
Rux: "Retirement enquiries are handled on Fridays."
Bodo: "That's precisely why I've come on Thursday."
Rux: "Oh. Well, you'll be early for quite some time."
Mara: "Here's his receipt. You opened the case on Wednesday."
[Rux checks actual player-presented P-118.] Rux: "Ah. An existing nuisance. Come in."
Afterwards, Jürgens remembers Bodo's own retirement cake ("We put your proper date on the cake. I bought it.") so the falsified entry feels like it happened to a person. Allow Bodo to be briefly defensive and Mara to pull him away from the desk.
**Art:** sole lit second-right window is already excellent environmental puzzle. The Time Office and Lobby have near-identical brass lamps, arches and polished parquet. Make Time Office a distinct 1970s institutional room (off-white walls, green linoleum, fluorescent strip, cream teleprinter), preserve all hotspot geometry. A moving paternoster cabin and mechanical telephone sockets beat a generic modal. The abandoned Department IV should feel actually abandoned: one lamp, dusty matte surface, old coat hooks; avoid pristine uniform glints.

### 3 — Forty-One Names (big reversal)
**Risk:** the crew immediately tells us it was freight and the script gives the conclusion "no forty-one missing people" before the player compares both tickets. The false-name reveal loses tension. Let Hendrik say he opened only the freight gangway before showing his memories, not tell full passenger count. The actual list/crate aliases in existing code and exact tide/echo/receipt values remain. Let the player notice the weirdly inhuman names before the crew confirms them.
Boysen: "Find me one passenger who paid."
Mara: "Greta Tonne. Ticket 1842."
Boysen: "Have you looked at what we unloaded?"
[Player matches crate tag, then compares duplicate errors.]
Mara: "She's written on a barrel."
Boysen: "And she didn't ask for a refund."
Ada (after proof): "These aren't names on a passenger list. They're labels on a freight list."
**Art:** empty ferry salon and freight hold should provide contrast. The current salon and bridge show a suspiciously identical white vessel out of the window, like the ship is visible from itself. Replace those window plates with the actual quay from the ferry's orientation (another distinct silhouette only if a second ship is intended). The passenger gangway was closed on arrival, not necessarily closed now: use a visible rope/sign and a distinct freight route, or a flashback still. Put condensation and worn vinyl in salon, not the same varnished town-hall floor. The hold's eight-slot lifting frame and chalk marks are good; show crates gliding in as the eight-slot logic resolves. Show 41st crate visually in a separate marked spot, no counting tiny background objects.

### 4 — Fresh Cargo (first physical reveal)
**Risk:** the balance, temperature-disc, slips and crane checks are strong, but the equal weight conclusion does not need three more dialogue speeches. One careful conclusion then move on. Don't have Quast explain the 1978 loss in this chapter. The player should hear a different side of him as he unwraps his herring roll before seeing the record.
Matthes: "Would you mind taking him his lunch? He pays on time, I'll give him that."
Mara: "It's half past two in the morning."
Matthes: "His lunch is always yesterday."
[At inspection, crate opens, visible ice. Pause before text.] 
Mara: "That's a very strange lamp."
Matthes: "Give it a minute. Perhaps it's got a filament."
[Bodo looks at old seal.] Bodo: "That's my department's stamp. I recognise the damage on the rim."
Quast (pressed with evidence): "I authorised today's movement." [He folds his wrapper, avoids further disclosure.]
**Art:** existing cold store's icy cyan is a successful distinct palette. Fish Hall and Crane Office again have wet reflective indoor floors. The fish hall can have localized damp tiles; crane office should be scuffed matte concrete, old locker labels, paper chart. Put real opening and ice exposed states on top of the crate (existing artwork/hotspot), a drop creeping to table edge and visible breath. Don't change the clue on the tag or accidentally show ice before opening. Crane remains a symbolic archival model, not operational instructions.

### 5 — The Borrowed Signature (personal stakes)
**Risk:** most of the retirement/resignation comparison already occurred in K2. Don't replay it verbatim. Start with Bodo angry because his word alone isn't enough. Jürgens can be sympathetic but require one specific decisive missing proof.
Jürgens: "I remember your retirement cake."
Bodo: "Then you remember I didn't walk out."
Jürgens: "Yes. But the next person at this desk won't remember either of us."
Bodo: "Right. Show me where the copies are kept."
[Player aligns stain and torn punch on W-19/R-118.]
Ada: "Your coffee stain has resigned as well."
Bodo: "That was coffee from the machine on the second floor. Terrible stuff. I remember spilling it."
The old coffee ring and punch must align exactly (SVG/native evidence layer) rather than infer identity from generated handwriting. A rotating/translucent overlay with manual nudge and snap provides a distinctive action. Optional: ask Rux a leading question; he corrects the false inference; ask what he actually saw. Preserve A/B/C flexible ordering but bundle already-known documents in a pinboard, not a second collection quest.
**Art:** new old Council Chamber or Tidemann back room should visually contrast with K2: old pale green stacks, matte paper, single corridor and cabinet, asymmetric composition, no same harbour view. Add a close-up of Bodo holding two sheets; his hand hesitates. Use existing busts plus worried/angry neutral variants.

### 6 — The Clock That Tells the Truth (Ada's chapter)
**Risk:** repeating K1 signal/timing plus K2 date puzzles. Teach one new distinction by experimentation. Let the player choose an input on Edda's safe fictional diagnostic panel, observe two different fields, and test which date changes. The test should establish source vs displayed header, not simply choose an answer from a manual. Retain the five actual times and date conversion but auto-place known events once the player has derived them.
Edda: "Tell me what moved."
Ada: "The date on the printout."
Edda: "And your watch?"
Ada: "Nothing. I can make the printout lie without making the watch wrong."
Mara: "Can you make it say payday?"
Edda: "Certainly. I wouldn't try spending it."
Then Edda gives Ada room to reach the diagnosis. Ada is tempted to fix the apparatus now; Bodo stops her for good reason (the false completion must be withdrawn), not arbitrary locked button.
**Art:** retired relay station is a strong opportunity for massive looming equipment with red/green indicator lights, worn 1993 electronics, cold green industrial paint, an overhead close-up or side wall to change composition. Edda's flat is ordinary, warm but not brass: floral wallpaper, carpet, family-free domestic objects, kettle. Clock loft large wheel and removable Friday plate with correct labelled native controls. At 04:20 the exterior still dark but rain can ease; time progresses via scene state, not real timer.

### 7 — Fifteen Years on Paper (the town remembers)
**Risk:** third round of cargo records and second repeated dates/copy comparison. Give the player a visual reconstruction instead of all three being spreadsheets. Nissen observes one recovered crate and recalls the cancellation, not the final perpetrator's admission. Stage the 1978 winter as an illustrated evidence board: morning receipt, snowbound quay, recovery image, cancellation stamp; player places these in order, flips between years, reconstructs what the documents really show. Viewpoint is explicitly archival/remembered material, no invisible true flashback revealing Quast's guilt. Use existing exact dates and same 17 label.
Nissen: "We had a shovel, a tea urn and a boy who kept asking where the lamps were."
Bodo: "Did you see the lamps go?"
Nissen: "No. I saw the empty crate. The rest I heard in the pub."
Mara: "Then we'll put the crate in the report. Leave the pub out of it."
Nissen: "Pity. It's a splendid pub."
Add one optional callback to the ordinary resident; why does it matter that the office keeps carrying a loss? Bodo sees a notice for an old light never repaired because paperwork claimed it had been. Keep it a fictional consequence, not another required quest. End with a step towards wider public accountability, not yet sealed parcel contents.
**Art:** a distinctive old Dispatch Office with faded whites, slate blue and dusty shelves, and 2–3 archival snow images in muted cream/black, hand-captioned with native text. No gold-lit harbour copy. Use photograph edge overlay to separate archive and present, give it a purposeful close-up.

### 8 — Tomorrow's Paper (turn evidence into public action)
**Risk:** the player re-confirms three facts already solved in K3/K5/K7, and all people answer like fact-checkers. Give Ruth a real deadline and a different agenda: her editor wants an exciting headline, and she refuses a claim she can't print. Make the player assemble accurate, readable front page using known citations, choose lead vs supporting quote, and see an absurd wrong headline privately on the proof before correcting it. No actual countdown or penalty. Let her prefer an easy sensational claim before Mara pushes back.
Ruth: "Forty-one missing people. That'll sell."
Mara: "And when forty-one people don't turn up to read it?"
Ruth: "Fair point. What have you actually got?"
[Player shows matched crate tags.] Ruth: "Forty-one passengers with a combined luggage allowance of forty-one crates. That's a headline."
Ada: "Make the distinction clear. A real person might believe the first one."
Ruth: "All right. 'Town logs freight as passengers.' Not quite as good for sales. Much better for sleeping."
The underlying accurate proof remains, no misleading article published. Return optional statements via already-known witness notebook instead of walking three rooms again. Choice of headline tone changes flavour, not canonical facts. Payoff: first actual printed page crops up as an in-world prop; cancellation has been paused, not completely repealed.
**Art:** newsroom should burst with desks, newsprint racks, ink-black type, overhead fluorescent white and red proof marks rather than brown oak. A close-up of moving print rollers and a proof sheet with precise SVG/HTML text. Café uses cream formica, checked floor, ordinary tired residents; pale predawn windows. The screen visibly changes when print proof approved.

### 9 — Through the Proper Channels (parcel payoff)
**Risk:** too much paperwork immediately after newspaper and old history, and making player re-walk all three witness locations. Reuse earlier testimony; have the three witnesses present at the hearing lobby or accessible through one illustrated route screen. The actual five-layer carbon stacking is a good physical tactile puzzle (white/carbon ink down/yellow/carbon ink down/pink); keep it, show test imprint. Bodo confronting Rux with R-118's effective date is the payoff to the rules, not a new random permit. Give Mara/Bodo a real emotional exchange before receipt.
Mara: "Do you want me to sign as witness?"
Bodo: "No. This one has my name on it."
[He signs, full stop.]
Mara: "There. That's for you."
[He opens packet; pink slips fan out and a beat of silence.]
Bodo: "I thought it was one delivery."
Mara: "So did I."
Ada: "Fifteen years. Look at the dates."
Keep the three-copy callback once here; leave the last two lines quiet rather than have each character explain it again. The opening is a cinematic reward, interactive compare three key years and sweep overview of all 15, not read all pages individually.
**Art:** make layered carbon transfer look like real paper, with visible ink orientation and tactile thumb tabs, use native labels and keyboard controls. Close-up of three signatures and the single full stop (avoid real signatures). Parcel has been carried through rain all night: wrinkled string and worn corner should remain recognisable from K1. Dedicated opening-state sprites, pink paper catches the first dawn light. Tidemann standing matters; give her a real stand pose, not a dialogue caption alone.

### 10 — Friday Is On (closure)
**Risk:** yet another three records to correct and a rapid confession that undersells 15 years of wrongdoing. Use the actual hearing as a culmination: the player presents their selected evidence to *different claims*, Quast tries to answer in passive voice, then has to say "I". Existing three correct signal values (light4/sender2/bell7) and schedule 24-hour/FRIDAY remain. Make each final operation display a visible change, but do not require solving the same time comparison yet again.
Quast: "The report was not completed."
Bodo: "By whom?"
Quast: "By me."
[pause]
Quast: "I was twenty-two. I put the crates out on the ice. I thought I could get them back before the next shift."
Sommer: "And after the next shift?"
Quast: "I had a clean report and nothing to show for it. I kept the report."
Mara: "Forty-one lamps. Fifteen years. What a ridiculous thing to be frightened of."
Bodo: "I see why you were frightened. Now sign what actually happened."
Quast explicitly acknowledges his later authorisations and the false resignation using the evidence; the independent inspector records responsibility and correction, not an instant acquittal. Let the player guide which of three records supports which claim. End sunrise gameplay callback, not a long summary lecture. Tidemann's usual exceptions and cup-of-tea final exchange are excellent.
**Art:** height and scale of clock loft, one cinematic cut of the real watch beside the official display, Friday plate rotates and three signal icons align. Animated paper notice replaced, then the *identical* Harbour Square at sunrise as the K1 shot. The warm amber lights switch off one by one because daylight is arriving, rain stops naturally, kiosk opens, optional resident gets ordinary appointment/delivery. Make the repaired visible day the callback; don't change geography. Keep an accessible skip/static ending.

## Visual production plan
**Observation, not a generic moodboard:** the existing harbour square is clear and atmospheric; the fish cold store is notably cyan. But rooms `fundbuero`, `funkwerkstatt`, `k2-zeitstelle`, `k2-foyer`, `k2-abteilung4`, `k3-salon`, `k3-bruecke`, `k4-kranhaus`, `k4-kontor` repeat the same arched window, nearly identical distant lighthouse/ferry, amber industrial pendant lamps and glossy floors. Some interior plates even depict puddle rings. The lighthouse interior appears to look out towards another identical lighthouse. A house style needn't be a repeated image prompt: differentiate the rooms by architecture, material and purpose, preserve the original warm/cool coastal pixel style, remove implausible rain indoors and inconsistent exterior perspectives. A town map with fixed sightlines helps. The hero Mara's yellow coat reads nicely against navy; actual idle art is much more defined than the tiny in-room view, so prioritize sprite-size legibility, consistent pixel grid, contact shadow, genuine walking and gestures instead of scaling a still. Check at actual runtime size, not only source image.
- **P0 gameplay correctness over prettiness:** source room plates at current 1672×941; do not casually move the windows, doors, eight-slot frame, clocks, safe, chart or clickable props. Existing overlays must be checked at phone/laptop; actual native English text for all clues, never rely on AI-generated glyphs or analogue hands. Stable field zones; if replacing a plate, map old/new rects and test every hotspot in scene. Do not add a visible clue that conflicts with the data. Use one consistent in-story German place name with English readable interaction; English signage/translation required for gameplay even if decor is German.
- **P1 characters and close-ups:** 3 heroes × 4 useful poses (idle, walk, point/use, react; walk as 6–8 frames per direction mirrored only if asymmetry permits), 3–4 expression busts (neutral, annoyed, surprised, relieved) per hero, 4 NPC gesture poses for repeated Rux, Tidemann, Boysen, Quast. Use identical silhouette, outfit, face, bag side, base anchor; separate transparent layers, not a disconnected collage. Let characters turn to each other, not speak in front-facing stills. Readable silhouettes and contrast; no universal glowing outline.
- **P1 signature cinematic images:** K1 parcel/sleeve; K3 one freight tag vs passenger name close-up; K4 crate/ice; K5 signature alignment; K6 loft/wheel; K7 1978 archival snow reconstruction; K8 press; K9 pink copies; K10 daylight square. Most can be layered edits/motion, not full rendered videos. Prioritize K7/8/9/10 new locations or payoff plates over a full redraw of chapter 1–4. Backgrounds should remain silent, no added music or audio. Animation: rain outside, water reflections, breathing wind, tea steam, occasional blinking, test lights, print rollers; masks locked to actual background features. Motion reduced/skip, avoid shaking or destroying clue legibility.
- **Colour and time progression:** K1 deep navy amber, K2 institutional green/brass, K3 steel blue/tobacco, K4 frost cyan, K5 olive/paper sepia, K6 muted green/indicator light, K7 pale archival grey snowy flashbacks, K8 ink/paper predawn mauve, K9 muted chamber and pink paper, K10 pale gold daylight. Establish clock time and weather as art state with fixed geometry, not time-dependent on how slowly someone solves. True physical time advances at authored beats. Revisited rooms change only light state and relevant props, not layout. The finale is much stronger if the player recognises the *same* opening view.
- **Production queue:** (1) help Claude integrate English K1–4 on current modular code; (2) produce real K5–10 plates based on confirmed room IDs and hotspot manifests; (3) generate the 1978 archive/printing/parcel/sunrise assets and expressive sprites; (4) add small animation layers and test large text/keyboard/trackpad and touch; (5) polish early plate inconsistencies with tested replacements. Use WebP compressed runtime assets and preserve source masters. No giant image slideshow or separate engine.

## Acceptance and pacing
Keep a chapter with 2–3 independent chains, but vary their action (conversation, observation, manipulation, reconstruction). At least one memorable physical reveal or character turn and one state-changing event each. Avoid repeating a solved conclusion merely to pad the planned 8h44. For each of ten chapters record first-time human time to solution, hint use, dead-end attempts, number of mandatory re-reads, and whether the player can explain the revelation in their own words. Test English wording with fresh reader, not simply literal translation; actual code's GAZETTE keypad mapping and all document strings/labels/alt text/modes/menu/hints in English. Blind-test Standard vs Relaxed; only add more puzzles where players have headroom and the new thinking is meaningful. Preserve clue values and legitimate story gating; accept valid alternate evidence/order, no disappearing evidence, no forced waiting, no inaccessible visual-only answers. K5–10 new proposals should be compared to existing old finale and canonical English scripts, not added blindly on top of them.
