# Chapter 1 — The Missing Day

> **Update after Jo's first play test (25 Dec).** The wording in `src/content/` now replaces the wording below: every line answers the one before it, and every find says what it means. Facts, times and names are unchanged. Two item steps are new in chain B: the broken pins are pulled out of the test module with the **fish-bone tweezers** from the fish stall, and the **pasted strip from the timetable** covers the snapped-off record tab of the cassette. Relaxed mode skips both.

**Canonical English story/puzzle script.** Underlying 8 puzzle chain A1/A2, B1/B2, C1/C2, D, E unchanged; extend four deductions inside chains for 45–60-minute target. Based on actual Claude prototype d2c292b and James's tested P1 polish, not a fresh retelling. UI shows English descriptions; clue and options are exact. 11 November is Thursday, 12 November is Friday in 1993.

## 1. Opening
Narration: "Nebelhafen. Thursday, 11 November 1993, 23:47. Rain rattles against a parcel on the bench."
Mara: "Nine-ten bus tomorrow. One way. My sister’s made up the spare bed. Last round done."
Bodo: "I'd read the notice before celebrating."
Mara: "'Tomorrow is cancelled.' Very funny."
Bodo: "I was summoned for eight. First time they’ve asked me back since I retired."
Mara: "Is that parcel yours?"
Bodo: "No. I didn't touch it. There's no receipt."
Mara: "Someone’s waiting for it. I'll get it out of the rain."

**Playable handoff:** show the existing parcel and notice; the player retrieves the parcel and investigates the ferry board exactly as before. Do not introduce a collectible bus ticket, new flag, required conversation, timed step, or additional input mode.

**Notice**: "TOMORROW IS CANCELLED. — Town Hall." The town is in Germany; English player-facing notice is a real overlay. 
**Parcel**: "Tied with string, sealed, sitting in the rain. A dispatch sleeve is tucked under the string." Take: Mara: "Courier's rule number one: get it out of the rain before you worry about the paperwork."
**Timetable**: Henriette, Thu 11 Nov, arrival **22:35**, overlaid slip **00:35**; Friday's row crossed out; attached passenger list shows **41 names**. Mara: "The Henriette's already here. According to this new slip, she won't arrive until tomorrow." The slip must be shown as separate visual layer; the ferry is visibly empty.
**Clock**: 23:47 local; 12h analog 11:47, correct visible hands. Do not imply time literally froze.

**Telephone rings after parcel + timetable.**
Mara: "Harbour Square telephone box."
Ada: "Voss, radio workshop. I tried the harbour office, but their line's dead. Is anyone there?"
Mara: "Nobody answering. They've cancelled tomorrow."
Ada: "That's interesting. My receiver's just picked up a message dated tomorrow."
Bodo: "Even my personnel file contains a transaction I never signed. If someone's entering tomorrow's business tonight, I'd like to know who."
Mara: "I'll try Lost Property. There ought to be a proper address on this thing."
Ada: "I'll decode the signal and record it. Then we'll have something we can actually check."
Mara: "Meet back here. Assuming they haven't cancelled the square as well."
The clerk opens the outer door: "The door's open. The counter is not."

## 2. A — Parcel, map, stamp, statements
**A1 parcel sleeve.** Mara opens the dispatch sleeve only, not the sealed parcel: "I'm allowed to read the sleeve. The parcel itself stays closed." Text: crossed-out **Old Pier 4**, replacement address **Tomorrow**, stamp **NZ 4** (oval, double rim); tracing paper card with triangular pier, lighthouse, three road markings. "That street disappeared from the new map. Lost Property still has the old one."
Match tracing-paper overlay to the map. Wrong: "The pier on the tracing paper points out into the harbour. Try lining up the lighthouse as well."
Correct: "Old Pier 4. That's the lighthouse. The street's gone; the building isn't." Journal confirms physical site, not sender.
**A2 register.** 
- FB 2 rectangle/single rim (black umbrella); NZ 7 oval/dashed rim (small freight, upper row); NZ 4 oval/double rim (small freight, lower row). Real SVG stamp with text, accessible form label.
- Bodo on similar wrong stamp: "The shape is right, but look at the broken rim and the final digit. Close is not the same as correct."
- Correct: "Oval, double rim, NZ 4. It's the same stamp." 
- Register row: "Received Thu 11 Nov, 23:20. Delivered Fri 12 Nov, 00:15." Bodo: "Quarter past midnight? That hasn't happened yet. And we still have the parcel."
**Tidemann conversation:**
Miss Tidemann: "The counter is closed. We're reviewing our opening hours."
Mara: "You're sitting behind it."
Miss Tidemann: "I'm reviewing them."
Bodo: "Miss Tidemann, can you tell me what NZ 4 stands for?"
Miss Tidemann: "Retrospective delivery. Department IV. The parcel came in at twenty past eleven; the delivery was already in the register when I opened it."
Bodo: "Did you see it delivered?"
Miss Tidemann: "No. I saw it entered. Those are different things."
Bodo: "Who wrote it?"
Miss Tidemann: "I honestly don't know. My pen was missing and the entry was there when I found another one."
Bodo: "Department IV handled navigation aids. The lighthouse. That was my department."
**New deduction:** select two distinct claims "received at 23:20" vs "delivered 00:15" and ask "Which did you actually witness?" She's observed intake, not delivery. Journal confirms actual incoming entry and unverified future delivery. Inspect stamp rack (six hooks, five stamps): Bodo: "There should be a sixth stamp. NZ 4 belonged to my old department. It was meant to be destroyed when we closed in April." Only after interacting with rack present the discrepancy to her: "The register used a stamp that shouldn't exist anymore." Tidemann: "Then I'd like that noted in the file. I certainly didn't use it." Never accuse her based on inference.
Optional:
- Mara: "When do you reopen?" Tidemann: "When the review is finished." Mara: "When is that?" Tidemann: "During opening hours."
- Bodo examines tabby while Mara nearby: "He slept through the third committee meeting." Mara: "The cat?" Bodo: "No, the committee."
- Bodo, about records: "I spent thirty years in that office. You never know how quiet it is until you've left."

## 3. B — Signal
Ada workshop: 
Test module display **TEST CIRCUIT OPEN**, three visible contact markings. Device sheet: "Use a plug with a crescent-shaped notch. See the module for the number of contacts." Four choices: two teeth/crescent, three/triangle, three/crescent, four/triangle. Wrong: "Right notch, wrong number of contacts." / "Three teeth, yes. The sheet shows a different notch." / "Four teeth. That's a fork."
Correct: "Three contacts, crescent. There you are." She takes the fictional test plug and uses it in the module; "The test light's on. Now I can read the signal." No real-world electronics repair instruction.
**Signal Codebook**, short/long pulses with visual and accessible text:
Sender: Weather Service short short long; Lighthouse long long short; Harbour Office long short short. Day: Wed short short, Thu short long, Fri long short, Sat long long. Message: Storm warning long long long; Night watch short long short; Transfer long short long.
Correct output Harbour Office / Friday / Transfer. "The received signal says Friday. The machine logged the reception at 21:10 on Thursday." Distinguish **Received Thu 11 Nov, 21:10** from **Message header Fri 12 Nov**. 
Wrong example: "Thursday is what we'd expect. It isn't what they sent." 
**New deduction**: place 'Thursday, 21:10' into reception, 'Friday' into message header. "One is a clock in my workshop. The other is what the sender told it. I can vouch for the first, not the second." Record blank cassette labelled *Washing-Up Hits, Volume 2*. "If nobody believes the signal, they can listen to it themselves. Preferably not all of side B." Journal: source and receipt mismatch. 
**Independence:** Ada never names register time 23:20 before discovering A2. "I don't know what's been transferred. I know this message was received before the date it claims." Once A2 confirmed, optional line: "The register says the parcel was received at 23:20. Our radio message came at 21:10. They're separate times; let's keep them apart."
Optional Ada inspections: "Third cup. The teabag's requested a transfer." / "I used to trust the radio. I still trust the receiver; it's the person transmitting I'm less sure about."

## 4. C/D — Harbour gate and maintenance certificate
**Gate sign:** "Maintenance access requires: (1) a valid certificate from the department responsible for navigation aids; (2) documented evidence of a time discrepancy." Text accessible from journal. 
Schenk: "You can go as far as the gate. You can't go through it."
Mara: "We're standing still."
Schenk: "Then there's no problem."
Bodo: "What would we need to go through?"
Schenk: "A maintenance certificate and some proof the times don't agree. Doesn't have to be paper. It has to be something I can check."
**New deduction:** ask him about stopped station clock (23:45), actual ferry arrival. "The clock stopped at quarter to twelve. I reported it as a discrepancy. The Henriette tied up at 22:35. I watched the ramp. Nobody came off the passenger gangway." Record explicit observed arrival rather than depending on timetable. He can confirm independently even before B2/A2.
**C2 application 23-b:** Mara's old June delivery receipt for light bulbs, Old Pier 4, signed. Tidemann: "If you've delivered to the address before, I'll restore it as a historical address. Show me the receipt." Accepted. Department options II Lost Property, IV Navigation Aids (formerly Old Pier), VII Opening Hours. Reason options fog / time discrepancy / personal preference. Correct IV/time discrepancy. 
Wrong: "Department II? Have you lost the lighthouse?" / "Fog's not a maintenance fault. It's practically the town mascot." / "Personal preference is not a recognised form of maintenance." 
Correct: Tidemann: "Department IV. Time discrepancy. Certificate 23-b. It's valid from now, retrospectively from yesterday." Bodo: "Is there anyone to authorise it? The department closed in April." Miss Tidemann: "According to the file, you already have." Bodo: "That's what I was afraid of."
**D present evidence in either order.** 
Cassette: Schenk opens service window enough to borrow the tape, plays in old cassette recorder. "Received tonight at ten past nine, dated tomorrow. Those times don't agree. That's evidence. The music isn't." 
Certificate: "A genuine 23-b. I haven't seen one since training. Give me a moment." 
When both: "The certificate is valid and the discrepancy is documented. I'll open the gate. Take both back with you; you'll need them up there. I'd rather you went together." The gate really opens. No timer, no item loss.
Optional joke if blank tape: "Washing-Up Hits, Volume Two? I liked the first one. It won't get you through the gate."

## 5. E — lighthouse controls
Arrival: Mara: "Old Pier 4. We've found the address. Now I need somebody to accept the parcel and sign for it." Bodo: "This was where we compared the navigation stations' shift reports. I used to know every cupboard." Ada: "Good. Then one of these three clocks ought to have something useful underneath it."
**Three clocks panel:** order **Ada's tape — 21:10 reception; timetable/confirmed ferry arrival — 22:35; register — 23:20 intake**. No duplicate choices. After correct, the three physical clock faces show these times. 
Ada: "Signal at ten past nine. Ferry at twenty-five to eleven." Bodo: "The register received the parcel at twenty past eleven. All on Thursday." Mara: "And that display says Friday."
**Calendar drum:** set THU 11. Wrong "That's how we found it. We're trying to set it back to the date the independent receipts actually show." Correct: catch releases, Shift Log opens.
**Shift Log:** 
- Thu 11 Nov, 21:10 — Transfer message received.
- Thu 11 Nov, 22:35 — Henriette tied up.
- Thu 11 Nov, 23:20 — Parcel received at Lost Property.
- Fri 12 Nov, 00:15 — All deliveries completed. No exceptions.
Select the last entry: it claims a completed act with a future timestamp. "Which entry is recorded as completed but cannot yet have happened?"
Mara: "Quarter past midnight. That's still in the future, and we have the parcel right here."
Ada: "The ink's wet. And someone's set the date drum to tomorrow by hand. This isn't just a slow clock."
Bodo: "NZ 4. My old department's stamp. The one that was supposed to be destroyed in April."
Mara: "The ferry came in empty, the list says forty-one people, and this says all the deliveries are finished. Who'd want to write that?"
Bodo: "If Friday's officially cancelled, nobody will be checking today's outstanding delivery. Not if the book already says everything's fine."
Ada: "Possibly. We haven't proved that yet. We need the original passenger and cargo records."
Bodo: "And I want the original of my personnel file."
Mara: "We'll go to the town hall tomorrow."
Bodo: "Mara."
Mara: "I know. Now."
Mara checks her ticket and chooses the town hall first.
End card: *FRIDAY* struck out. "There's still a light at the town hall." Optional text: "Someone has written the day to a close before it has ended. The three set off to find out why." 
Keep author truth secret: the evidence establishes incorrect future record and manual date setting, not perpetrator or true cargo yet.

## Hints (3 stages; teach reasoning, not answer first)
- Parcel: "The parcel has more than one address." / "The tracing paper belongs on an old map." / "Open the dispatch sleeve as Mara, then use the tracing paper on the old harbour map."
- Stamp: "The stamp matters more than the parcel's size." / "Compare shape, rim and final digit." / "Choose oval, double rim, NZ 4; ask Miss Tidemann what she witnessed."
- Signal: "The module tells you what it's missing." / "Count contacts and consult the device sheet." / "Three teeth and a crescent; then use the Signal Codebook, set Harbour Office/Friday/Transfer, distinguish reception and header, record the tape."
- Gate: "Read the notice and ask Schenk what he actually saw." / "Use the old delivery receipt and Department IV." / "Form 23-b: Navigation Aids, time discrepancy. Show the certificate and the recorded tape in either order."
- Lighthouse: "The clocks need independent evidence." / "Sort actual receipt and arrival times, not future claims." / "Tape 21:10, ferry 22:35, register 23:20; THU 11; mark the Fri 12 Nov 00:15 completed-delivery entry."

## Optional object lines (use where appropriate)
Mara:
- Parcel on bench: "It's been delivered to the rain. Not to a person."
- Empty bench: "Wet paint. Wet bench. Well, they got one thing right."
- Fish stall: "The sign says fresh. It's not very specific about when."
- Wrong item: "That's not going to help me deliver anything."
Bodo:
- A closed box: "Oh. It wasn't even locked. I'll have to get used to this."
- Records cabinet: "Found. Lost. Both. Miscellaneous. That last drawer was always full."
- Clock: "The council has commended it for punctuality every year since 1974."
- Wrong item: "Two perfectly respectable objects with no business being together."
Ada:
- Barrel: "Might be empty. Round here that's called stock."
- Cat: "Good steady frequency. I'd take that receiver any day."
- Warm tea: "This has been brewed three times. The teabag's resigned."
- Wrong item: "Wrong socket. Right idea, wrong machine."
All flavor lines in actual engine also need idiomatic English; avoid exposing information not yet discovered.

## Character arc — integrated dialogue and staging pass
**After the telephone call (mandatory):** Mara starts to leave, then asks Ada for the actual time on her receiver. Bodo holds the door, not a debate. Mara: “I was finished for the night.” Ada: “So was I.” Bodo: “Then this is a rather unfortunate coincidence.” Mara: “All right. We find out where this thing goes, then I'm off.” The player can immediately follow either unlocked chain. 
**Before the lighthouse end card:** Bodo insists the handwriting belongs to his department; Mara pushes back: “That's a stamp. Not a person.” Ada confirms both the actual time and the date header. Mara looks at her ticket, then places it back in her pocket: “Town hall first. The bus can wait that long.” Preserve the existing deduction and the struck-out Friday card.

**Integration:** place these short exchanges beside the named existing success/entry beats, not in new exposition scenes. Where they replace equivalent lines above, use these lines; never play both versions. All existing evidence, puzzle IDs, solutions, order constraints and save flags are unchanged. No new required branch, item or deadline.
