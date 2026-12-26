# M0-c-02 S9, the final wording read once more (2026-12-23)

A fresh reader held the amended text of the wall function against its prototype and wrote a second implementation from the text alone.
Twenty edits came of it; all are in `round-c02-s9.json`. What it found and what it ran:

**In short.** The order can go out with the 20 edits applied. As it stands it cannot. In six places a builder following the text would lay another wall or fill the list of reasons otherwise. P14 cannot hold on relief-60 42, and P1b fails if it is read at the gates. I wrote a second implementation from the text alone. With the edited readings it stands at most 1 cm from the prototype on all ten stored edges, with the same lists of reasons. On all eight draws of each edge it stays within 0.27 m on `coarse` 242 and 0.22 m elsewhere, so P6 holds for a form that is not the prototype. Every named mutant I ran dies on its pin. Only edit 20 adds a check: three fixed places on three walls, because two rules that move walls by 1.2 to 3.5 m are held by no pin. The order stands without it. I found no contradiction between the replaced passages and the sentences that stayed, every file named exists, and nothing asks for a change outside course.ts, the two words `export` and the test folder. I changed neither the repository nor /home/user/wt-amend9.

## Findings

- (blocks) LINE 1 (a), (b), (c), (e): 'along the edge' does not say which line. The prototype measures lengths, normals and places on the ring `crossWater` gives back, takes only the band from the edge as it came, and keeps a crossing's place at `crossWater`'s own two ends after the slide. Taken on the edge as handed in, relief-60 1's wall lies 23.5 m elsewhere and P12 is red. Placed by the slid ends, relief-60 42's lies 40.7 m elsewhere and P7 and P9 are red. Edit 1.
- (blocks) LINE 1 (a) against P12: by the definition of `held`, a crossing laid without its slide belongs in the list of reasons. P12 wants the list empty on relief-60 42 and only gate 0 on `coarse` 197, and both have such a crossing. The prototype does not list it. Edit 3.
- (blocks) LINE 1 (d): 'differences over 50 cm' reads as 25 cm to either side; the prototype takes 50 cm to either side. With 25 cm the prototype itself fails P6: relief-60 1 moves 26.5 m in draws 1, 2, 3 and 8. Edit 8.
- (blocks) LINE 1 (d): the text does not say that a pivot not above zero counts as a refusal of the step. Without that rule relief-60 1 moves 41 cm in draw 8, against P6's bar of 30. Edit 7.
- (blocks) LINE 1 (d): the order in which breaking points are put back after a Newton step is not told. All at once, or in the opposite order, `coarse` 197's wall lies 13.2 m elsewhere and a second reason enters the list (P12 red). Edit 9.
- (blocks) LINE 1 (e) against P9: 'a street that meets the edge within a crossing' does not say which place is asked in the second pass. Asked of the street's own place, `coarse` 242's second pass stands, 19.7 m elsewhere, although P9 says it fails. Edit 11.
- (blocks) P14 cannot hold as written: relief-60 42's first crossing is laid without its slide and keeps `crossWater`'s entry, 45.4 cm from a corner of the shore. Every other crossing end on the ten edges passes. Edit 18.
- (blocks) P1b cannot hold if it is read on the whole line: with four gates a gate stands 19.8 m from the edge, against the bar of 17 m. It holds at the points that are no gates (16.8 m). Edit 12.
- (should) Two rules are held by no pin although their loss moves walls. One is the two points the dry straight aims at: relief-60 156 by 3.5 m, `coarse` 242 by 3.2 m, with all eight draws of both under P6's bars. The other is the order of the one-point descent: relief-60 1 by 1.2 m, eight draws at most 26 cm. Edits 2 and 5 settle the text, edit 20 holds it with three places. If edit 20 is not wanted, edits 2 and 5 should still go in.
- (should) LINE 1 (c): the sentence on the two parallels can be read as 'a side at a bank point is not read at all'. The prototype always reads the side itself. Edit 4.
- (should) LINE 1 (d): 'at most 6 m a point' can be read as shortening the whole step. The prototype cuts each point's move alone. The difference is 8 cm at the most. Edit 6.
- (should) LINE 1 (e): the fallback for a gate whose street cuts the side beyond the band is missing. The prototype keeps the gate's old place and gives a reason; a function written from the text refuses the whole wall. No stored edge meets the case. Edit 10.
- (should) P12 and P13 leave no room for the last decimal. 17.0 degrees is 16.984 in the list, and P13's '1 %' does not say of what: at a crest the two slopes differ by 200 % of each other and by 0.13 % of the change. Edits 16 and 17.
- (note) Four stale figures or gaps, none of which changes a verdict: P2's 60 m ridge (13.2 m; 15.7 and 16.0; 19.3), the mutant without Newton on relief-60 1 (22.6 m, not 28), the dry straight not asked on relief-60 156 (21.5 m, not 28), and `coarse` 197's count of layings. Edits 13, 14, 15 and 19.
- (note) Where text and prototype differ and the text should stand: where no lawful pair is found, the text puts the crossing in the list of reasons and the prototype does not. No stored edge meets it, so no pin is touched.
- (note) In the prototype but not in the text, without effect on any pin: with fewer than four points and crossings (gates not counted) the pull is left out, which concerns only tiny rings; and the push of (e) adds a reason of its own when the band stops it.
- (note) Left open by the text and harmless, 0.00 m on every edge tried, so no edit: whether the descent takes the better direction or the first that gains; where the sweep and the dynamic programme start; which of several gaining slide moves is taken; whether pairs too near are counted in the 400; how the nearest crossing is measured; whether the 200 is asked at a crossing too; whether water is tested first in (f). The terrain's rim never matters either: at least 240 m of ground lie beyond every stored edge.
- (note) Margins that hold but are thin: P1b 16.79 of 17 m; P6 on `coarse` 242 48 of 60 cm; P9 38 of 45 steps; the mutant 'points beside a gate at 70 m' dies with 10.3 against 10 degrees. My second implementation gives the same figures on P1b and on that mutant.
- (note) Evidence only, nothing for the builder: walls-amended.txt still shows `coarse` 197's first wall as refused, so it is older than giving up the slide at a single crossing. It also lists river 20's first wall with 'water 1: turns 25.3 outward', which LINE 1's evidence does not name among its exceptions.
- (note) Counts and distances agree throughout (five and five make ten edges; 70, 77 and 120 m; which lists are empty), except for the points above. Every file named exists in the study and in the repository. The division directive the text calls C-0125 (6) stands in fields/pass1.ts as `plat/ratio-division`, without that number.
- (note) Nothing in the text asks for a change outside the new src/enceinte/course.ts, the two words `export` in src/enceinte/water.ts, and test files with their fixtures under test/enceinte.

## What was run

- Replay of the 21 replacements in amend-s9.json on the earlier order: gives amended-lines.json exactly, each old text found once
- Mechanical check of the 20 edits: each old text once in its field, none overlapping; lengths 10311 to 11113 and 5115 to 5629
- go.sh fx.mts on the five edges asked for, eight draws, greatest move: `coarse` 242 0.48 m, relief-60 1 0.22, 156 0.12, 42 0.06, `coarse` 197 0.17 (list: gate 0 at 27.8 degrees)
- go.sh fx.mts on the other five, eight draws: relief-3000 8 0.02 m, relief-3000 7 0.02, river 9 0.12, relief-60 5 0.21, flat 1 0.03; P6 holds on all ten
- Counts on the ten edges: at most 38 Newton steps (relief-60 156); layings as P9 says; `coarse` 197's first pass laid twice, its second fails with a street in a crossing, like 242's
- Longest side on the stored edges: 76.99 m (P6); farthest gate on relief-3000 8: 93.64 m (P15)
- P14 on all crossing ends: only relief-60 42's first entry fails, 45.4 cm from a corner
- Made cases P1 to P5 and P10 to P12 on the prototype: all hold; P1b 16.79 m at the points, 19.76 m at a gate; P2 14.56 and 13.27/13.16 m; P4 chord 30.15 m against 30.00 possible; P12 16.984 degrees
- P13 worked out by hand, not run: slopes of +0.025 and -0.025 % 1 cm either side of a crest with 20 % flanks
- Second implementation written from the text, with the edited readings: at most 1 cm from the prototype on all ten stored edges, same lists, steps and layings; same figures in the made cases
- The same on all 80 drawn edges against the prototype's stored walls: 242 0.27 m, relief-60 1 0.22, 5 0.21, 197 0.16, river 9 0.12, 156 0.10, 42 0.06, the other three 0.03 or less
- Prototype measured along the edge as handed in: relief-60 1 23.54 m, `coarse` 242 19.33, 197 7.56, 42 4.19, river 9 2.44 elsewhere; P12 red on relief-60 1
- Prototype with crossings placed by their slid ends: relief-60 42 40.67 m, 197 35.62, relief-60 1 23.27, 242 19.64, 156 8.25, river 9 6.95 elsewhere; P7, P9 and P12 red
- Prototype with the dry straight aimed from the slid end: 156 3.47 m, 242 3.15 m elsewhere; all sixteen draws under P6's bars (0.14 and 0.48 m at most)
- Prototype with differences of 25 cm to either side: relief-60 1 moves 26.53 m in draws 1, 2, 3 and 8; 43 steps on 242
- Prototype with a pivot not above zero accepted: relief-60 1 moves 0.41 m in draw 8; as stored 242 lies 0.51 m elsewhere
- Prototype with breaking points put back all at once, or in reverse order: `coarse` 197 13.15 m elsewhere and 'water 2: turns 12.9 outward' in the list
- Prototype asking a street in a crossing only of the street's own place: `coarse` 242's second pass stands, 19.66 m elsewhere
- Prototype with the descent swept the other way round: relief-60 1 1.20 m, 242 0.32 m, 42 0.10 m elsewhere; relief-60 1's eight draws at most 0.26 m
- Prototype with the sweep started elsewhere (five edges) and with the first gaining direction taken (eight edges): 0.00 m
- The three places of edit 20: prototype 0 cm; second implementation 0.7, 0 and 0 cm; wrong readings 347, 315 and 120 cm
- Mutant without Newton: flat 1 0.50 m, relief-60 42 0.99 m, relief-60 1 22.57 m; dies
- Mutant with turns counted three times: river 9 1.07 m, relief-60 5 1.35 m, 156 0.75 m (draw 3), 242 1.91 m (draw 7); dies on all four
- Mutant with slide steps not held lawful: 242 touches itself, relief-60 1 0.71 m; mutant with the dry straight not asked: 156 21.51 m; both die
- Mutants halving at the farthest vertex (242 28.87 m), clearance out (42 a why), second laying out (42 and 197 a why), all slides given up at once (197 a why): die
- Mutants gate neighbours at 70 m (42's gate 3 at 10.3 degrees), missed gate on its old place or 80 m (relief-3000 8's gate 6 misses), corner not taken (P14 on five edges), long side left (84.3 and 106.9 m): die
- Terrain of the ten fixtures: at least 240 m of ground beyond every edge
- Repository check: every file and helper the order names exists; the study's evidence and fixtures in the repository are byte-equal to the scratch copies
- End state: the reader's copy of course.ts byte-equal to the study's, water.ts with its two exports as I got it; nothing written in the repository; none of my processes left running
- Under heavy machine load some runs hit the 110 s limit and were repeated with fewer draws; two or three times up to four of my processes ran at once for about a minute, against the limit of two

## The twenty edits

1. `lines[0].required_change`
   - old: handed the band, so that a crossing is routed along its banks as today.
   - new: handed the band, so that a crossing is routed along its banks as today. THE RING IT GIVES BACK, the edge with its crossings in it, IS THE EDGE in all that follows (lengths along it, normals, the points' places); only the band is measured from the edge as it came. On that ring a crossing keeps the place of `crossWater`'s own two ends, wherever the slide takes them.
   - why: BLOCKS. The text never says along which line 'along the edge' runs, nor where a slid crossing stands on it. The prototype measures on crossWater's ring (R = cr.ring) and places a crossing by crossWater's own ends (s0, s1). Read on the edge as handed in: relief-60 1's wall 23.5 m elsewhere with 'gate 6 turns 17.1 outward' (P12 red), `coarse` 242's 19.3 m, 197's 7.6 m. Read with the slid ends' place: relief-60 42's 40.7 m and no second laying (P7, P9 red), 197's 35.6 m with 'water 2 turns 10.3' (P12 red).
2. `lines[0].required_change`
   - old: and the straight from the entry to the edge's point `pointSpacingCm` before it, and from the exit to the edge's point as far after it, where the wall's next points stand, lies over no water;
   - new: and the straight from the entry to the edge's point `pointSpacingCm` before `crossWater`'s own entry, and from the exit to the edge's point as far after its own exit, where the wall's next points stand, lies over no water (`wetSides`);
   - why: SHOULD. 'before it' reads as 70 m before the slid entry; the prototype aims at two fixed points, 70 m beyond crossWater's own ends. The other reading lays relief-60 156's wall 3.5 m and `coarse` 242's 3.2 m elsewhere, and no pin as they stand sees it (edit 20 adds one). `wetSides` is named because the straight begins ON the bank: a test that counts touching would call every own end wet, nothing would then be asked, and that is the mutant of relief-60 156 (reasoned, not run).
3. `lines[0].required_change`
   - old: (relief-60 seed 42's second wall and `coarse` 197's first).
   - new: (relief-60 seed 42's second wall and `coarse` 197's first); a crossing laid without its slide for this is NOT in the list of reasons.
   - why: BLOCKS. `held` is defined as a reason 'for each gate or crossing it had to leave as it was', so relief-60 42's crossing 0 and 197's crossing 0, laid without their slide, belong in it; P12 wants the list empty on 42 and only gate 0 on 197. The prototype lists neither.
4. `lines[0].required_change`
   - old: (`wetSides`), read, where neither end is a bank point, on the side itself and on its two parallels 50 cm to the left and right:
   - new: (`wetSides`), read on the side itself and, where neither end is a bank point, on its two parallels 50 cm to the left and right too:
   - why: SHOULD. As it stands the sentence can be read as 'a side at a bank point is not read at all'. The prototype always reads the side itself and leaves out only the parallels there. No stored edge moves with the settled difference step, but my second implementation lost `coarse` 197's wall with the other reading.
5. `lines[0].required_change`
   - old: then descent one point at a time (a crossing's outward turn is not counted in it;
   - new: then descent one point at a time, in the ring's order (a crossing's outward turn is not counted in it;
   - why: SHOULD. The order of the sweep is not told and moves the wall: swept the other way round, relief-60 1's lies 1.2 m elsewhere, `coarse` 242's 0.3 m, and no pin as they stand sees it (P6 still holds, 26 cm; edit 20 adds one). Where the sweep starts does not matter (0.00 m on five edges).
6. `lines[0].required_change`
   - old: a step (at most 6 m a point) is taken only when
   - new: a step (each point's own move cut off at 6 m) is taken only when
   - why: SHOULD. Can be read as shortening the whole step until no point moves more than 6 m; that lays relief-60 1's wall 8 cm and river 9's 5 cm elsewhere. The prototype cuts each point's move alone.
7. `lines[0].required_change`
   - old: at a refusal four times more and at least 0.001,
   - new: at a refusal, and a pivot that is not above zero is one, four times more and at least 0.001,
   - why: BLOCKS. The prototype refuses a step whose elimination meets a pivot <= 0 (27 times on `coarse` 242, 63 on relief-60 156); the text does not say so. Without it draw 8 moves relief-60 1's wall by 41 cm (P6's bar is 30), and as stored `coarse` 242 lies 51 cm and 156 24 cm elsewhere.
8. `lines[0].required_change`
   - old: (slopes and curvatures are read by differences over 50 cm,
   - new: (slopes and curvatures are read by central differences, 50 cm to either side,
   - why: BLOCKS. 'Over 50 cm' reads as 25 cm to either side. THE PROTOTYPE ITSELF with 25 cm moves relief-60 1's wall by 26.5 m in draws 1, 2, 3 and 8 (P6 red; a side lands 40.16 m from the edge and is halved) and needs 43 Newton steps on `coarse` 242 (P9's bar is 45).
9. `lines[0].required_change`
   - old: after it, a point that would add a broken law is put back and held.
   - new: after it the points are asked one after another in the ring's order, each on the line as those before it have left it, and one that would add a broken law is put back and held for the rest of the laying.
   - why: BLOCKS. Put back all at once, or in the opposite order, `coarse` 197's wall lies 13.2 m elsewhere and 'water 2 turns 12.9 outward' enters the list: P12 is red.
10. `lines[0].required_change`
   - old: where the street does not cut that side, the gate keeps its place and the reason is given.
   - new: where the street does not cut that side, or cuts it beyond the band, the gate keeps its place and the reason is given.
   - why: SHOULD. A fallback of the prototype (distToRing(g, E) > limit) the text lacks: without it the whole wall can be refused for a gate a centimetre too far out. No stored edge meets it; on a made ring of 50 m radius with one gate the prototype gives a reason, a function written from the text `why: band`.
11. `lines[0].required_change`
   - old: A street that meets the edge within a crossing is a `why`.
   - new: A street that meets the edge within a crossing is a `why`; in the second pass this is asked of the place its points are centred on (`coarse` 197 and 242: the first pass stands).
   - why: BLOCKS. Asked only of the street's own place, `coarse` 242's second pass is laid and stands: another wall, 19.7 m elsewhere, against P9's 'the second pass fails before a step is taken'.
12. `lines[1].required_change`
   - old: by at most 17 m at 30 % on a ring of 600 m radius.
   - new: by at most 17 m at 30 % on a ring of 600 m radius, read at the points that are no gates (16.8 with four gates, 14.7 without; a gate on its straight side stands up to 19.8 m from the edge).
   - why: BLOCKS if read on the whole line: with the four gates of the made cases a gate stands 19.76 m from the edge; 17 m is the points' own figure (16.79 measured).
13. `lines[1].required_change`
   - old: the one of 60 m 13.1 m (15.4 and 16.1 without the turn's price, 19.4 without the cap);
   - new: the one of 60 m 13.2 m (15.7 and 16.0 without the turn's price, 19.3 without the cap);
   - why: NOTE. Figures of an older state; measured now: 13.27 and 13.16, 15.69 and 15.99, 19.34 and 19.31. Every bar holds with either.
14. `lines[1].required_change`
   - old: 28 m (relief-60 1);
   - new: 22.6 m (relief-60 1);
   - why: NOTE. Measured with the study's own fx.mts and newton off: 22.56 and 22.57 m in draws 6 and 8. The mutant dies either way.
15. `lines[1].required_change`
   - old: (on 242 the second pass fails before a step is taken and the first stands; on 197 the builder records the number)
   - new: (on both the second pass fails before a step is taken, a street in a crossing, and the first stands; on 197 the first takes one more)
   - why: NOTE. Measured on the prototype and on my second implementation: 197's first pass is laid twice (crossing 0's slide given up), its second fails like 242's.
16. `lines[1].required_change`
   - old: gate 0 turns outward by 17.0 degrees and is in the list of reasons with its angle,
   - new: gate 0 turns outward by 17.0 degrees (this angle and the one below within half a degree) and is in the list of reasons with its angle,
   - why: SHOULD. The list gives the angle in cdeg: 1 698 is measured (16.984), so an equality with 17.0 fails on the last decimal.
17. `lines[1].required_change`
   - old: the slope read 1 cm either side of it equal to 1 %
   - new: the slope read 1 cm either side of it equal to 1 % of that change
   - why: SHOULD. One per cent of what is not said. At a crest, the case a tester takes first, the two slopes are +0.025 and -0.025 % for 20 % flanks: 200 % of each other, 0.13 % of the change.
18. `lines[1].required_change`
   - old: every end of a crossing is itself a corner of its shore or stands more than 50 cm from each.
   - new: every end of a crossing is itself a corner of its shore or stands more than 50 cm from each, but for a crossing laid without its slide, which keeps `crossWater`'s ends (relief-60 42's first: its entry stands 45 cm from a corner).
   - why: BLOCKS. The pin cannot hold: relief-60 42's crossing 0 is laid without its slide, and crossWater's own entry (74967, 29738) stands 45.4 cm from the shore's corner (75012, 29732). All other ends pass.
19. `lines[1].required_change`
   - old: (P6: relief-60 156, 28 m)
   - new: (P6: relief-60 156, 21.5 m)
   - why: NOTE. Measured with the study's own fx.mts and dry off: 21.51 m in draws 2 and 6. The mutant dies either way.
20. `lines[1].required_change`
   - old: no side but a crossing is longer than 77 m.
   - new: no side but a crossing is longer than 77 m, and the wall passes within 50 cm of (50905, 49589) on relief-60 156's, of (18779, -55314) on `coarse` 242's and of (82024, 27155) on relief-60 1's.
   - why: SHOULD, and the one edit that adds a check: leave it out and the order still stands. Two rules are held by no pin although their loss moves walls by more than a metre: the two points the dry straight aims at (edit 2) and the order of the descent (edit 5). The places are corners of the prototype's own walls, in cm. Measured there: the prototype 0, a second implementation written from the text with these edits 0.7, 0 and 0 cm; the dry straight aimed from the slid end 347 and 315 cm (156, 242), the descent swept the other way round 120 cm (relief-60 1).
