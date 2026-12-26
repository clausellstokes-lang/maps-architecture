# M0-a-05 S24: the draft (child HR, 2026-12-26)

Four lines, class 2 throughout. Entry: `round-a05-s24.json` (its five parts), `spec-M0-a-05-s24.json` (composed). Refuter: `review.md`.
**Base of every probe: wip/child-a05s21 @ 91381b09** (S22 built, its last test chain running; its notes not yet written). The evidence is run once more
when S22 has landed (section 8).

| subject | outcome |
|---|---|
| 1 Q216, the twelve | 2 commit on the base, 3 have a route (LINE 1), 6 have none (LINE 2: five new proofs, one landed), 1 (flat-9) is refused by step 2 alone: QUESTION 1 |
| 1 Q216, the other 79 | 32 unlawful by proof; 45 refused alone by today's commit, which is no proof: QUESTION 2; **2 are lawful after all, and certified on the base** |
| 2 Q297, rest of Q233, N-s14-1 | LINE 4 (the insertion's door); the doors of rekey and removal are M0-a-06's: a seam |
| 3 Q304 with Q331 | NO LINE: the cheaper cure lies in src/tx/ (M0-a-06). Section 5 |
| 4 Q327 | **CLOSED: not real.** Section 6 |
| 5 Q328 | LINE 3: not a cap but the cause, an endless loop. Section 4 |

## 1 What is lawful, and what became of it
Of the 91 open cases FOURTEEN are lawful inputs, not twelve. Each but flat-9 ends committed or proved (`measured/twelve-base.jsonl`, `rules.tsv`):

| input | outcome |
|---|---|
| −7817 constructive 223 way:2; −6803 constructive 1466 way:5 | commit on the base |
| 6301 constructive 9792 way:5 | LINE 1, the fan: (3477, 30) (3777, 186) (3852, 137) (3822, 176) (3970, 171), 25.14 cm at its nearest |
| −5203 constructive 7689 way:6 | LINE 1, the pair with the segment after |
| 5101 constructive 528 way:6 | LINE 1, the pair with the segment before |
| 7703 mandatory 9354 way:m; 5309 random 564 way:x; −5407 mandatory 4984 way:m | certified by the landed certificate |
| −7817 constructive 9463 way:5 | LINE 2, shadow |
| −5801 constructive 5498 way:5 | LINE 2, the rim |
| integrated-73; site-relief-3000-default-77 | LINE 2, shadow with reach |
| integrated-243 | LINE 2, landing |
| flat-9 | OPEN or 'refused by step 2' (question 1): in bound the one edge (−7198, 79844) – (−7158, 79822) is a route; its end stands beside the vertex asked |

**The 79** (`measured/seventynine.tsv`, `seventynine-rest.tsv`). The claim that the commit refuses them all does not hold as it stood: laid alone in an empty
frame through tx/, 51 are refused for branches, 26 stop earlier at another rule and 2 COMMIT. So each is shown in its own way: 32 have two segments that
cross with all four ends farther than 147 cm from the other segment (`probes/selfcross.py`: any two routes within the bound meet, whatever the router); 45 are
(no proof: the refuter found a route for 5903 mandatory 8359 way:m) refused `branches` alone in the frame (15 of them, and 2 of the 3 in `seventynine-rest.tsv`, asked as mandatory, for their optional class stops them earlier for precision; the last one in a
wider frame, for it left the small one); the 2 that commit are the lawful ones above.

## 2 LINE 1: how the routes were found
From the dumped geometry (`measured/geo.jsonl`, `probes/show.py`), by hand, then built. The earlier study's joint search missed −5203 and 5101 because it
ordered landings by distance; both need the corner on the far side of a line. The new readings run in a THIRD attempt of the fifth pass, after today's two have failed.
Census (`probes/zzcensus.test.ts`, `cmp.py`; the 195 cases of S18's evidence that reach the pass): 746 chains bit for bit, 6 newly committed (three of the
twelve; −6607 random 7516, −7207 mandatory 2126, 7103 random 7701), 0 lost, 0 moved, every commit judged clean. Counted refusals 112 → 106. The item's folder at
1 000 runs, seed 5309: 691 of 700, the nine reds all named in the lines (two counts of attempts, two of the source scan, five of the certificate's tests, four since `exact` is a reading apart).
Mutants: `measured/mutants.txt`, each killed by its own case alone.

## 3 LINE 2: soundness
Fresh cases: 11 551 commits, no cut (`measured/sound-long.jsonl`). The census cases asked before insertion: see section 8.

## 4 LINE 3: Q328's cause
The row blames the second attempt. Traced: the port route costs 600 units there; the cost is `cutTo` placing a point, cutting it back, and placing it again, 257 times,
in seven readings of every attempt. Remembering the state ends it at the second turn. 1 282 924 → 73 070 units, and the chain commits. A cap would be useless:
the dearest refused second attempt is then 109 775 units, the dearest that commits 153 681.

## 5 Q304 and Q331: no line in this round
Two cures are named. (A) A ROW FOR EACH ROLE: the registry (M0-a-02), `writeShapeRows` (this item), `settleShapeRows` and `retypeEdges` (M0-a-06), the loader (M0-a-07) and the
suite. It cures both rows and moves EVERY `shape` row of every town but a `way`'s (counts: section 8), so the roots of S4 to S8. (B) THE ROW SETTLED ONCE AT THE END OF A CHANGE OF NAME: in `src/tx/` alone; cures
Q331, not Q304; moves no town, for no stage of M0 asks for a rekey (`retypeEdges` is called by enceinte/trace.ts and water/faces.ts without one).
**Recommendation: (B), as a line of M0-a-06's next round; Q304 stays open** (4 of 3 000 random sequences, editing only) until the registry is opened for another reason.
As a seam: where rule M1 strips a `shape` row in a rekey, the batch keeps (vertex, new name, level); at the batch's settlement the new name gets the row where it then passes the
vertex on two edges and `settleShapeRows` would keep it.

## 6 Q327: not real
`portSearch` sorts ports by distance, y, x, and a stable sort leaves ties in the query's order. That order is no slot's: src/index/query.ts sorts the edges by their two ends' coordinates, and did when the
row was written (c9993a748). Run (`probes/zzdbl.test.ts`): 96 arenas of two lines at under 1.6 degrees, 276 of 384 searches with two seats at one point, the edges laid in four slot orders: 288 of 288 comparisons equal
on the base. RECOMMENDATION: close the row; the comment in snapRound.ts says why.

## 7 Seams, and what was left out
- M0-a-06 (`retypeEdges`, `removeEdges`): refuse, before the first write, a key that stands at two levels (LINE 4), and its test 'an L4 ring of the entity goes with its L2 ring …', which builds that input.
- M0-a-06: (B) of section 5.
- No cap on work (section 4). No reading for the 77 unlawful chains.

## 8 The long runs
- **Towns** (`probes/towns.sh`, `towncmp.py`, `measured/towns.txt`): 36 of test size and fusion 3, integrated 4 at CITY, through S8, base against the prototype of all four lines: 38 of 38 equal in roots, records, report,
  refusals and the arenas' rows (944 `shape` rows among them). Bundled before a cap on arcs was taken out of the prototype; the census is equal with and without it (cenP, cenQ). Run again on S22 as landed.
- **What cure (A) of section 5 would move**, `shape` rows at CITY by the role that passes there (`measured/rows-by-role.txt`): fusion 3 67 of 71, integrated 4 63 of 68, relief-60 2 77 of 79, river 5 84 of 84: 291 of 302
  (the 11 others are `way`'s, role 0). No row has two roles of its entity passing, so no town holds the case of Q304 or Q331. Cure (B) moves none.
- **The certificate on the 195 census cases**, asked before each insertion: 539 commits, no cut; 55 chains of more than 40 points were not asked. Of the 67 counted refusals of short chains 40 are certified.
- OWED: the same evidence on S22 as landed.

## 9 The refuter's changes (`review.md`)
All folded: 1 EXACT is no proof any more (rule off unless asked, a class of its own); 2 the 45 are no longer called unlawful whatever a router does; 3 the red test of M0-a-06 has a tried patch
(`proto/seam-demotion-test.diff`) and the design's missing sentence is named; 4 the census sentence, the work, the walk judge; 5 the loop's count, the misplaced comment. Not run by the refuter or me: layout and testkit
beyond the 38 towns; the readings asked in the second attempt; the kernel's tests outside insert/, tx/ and faces/.

## 10 Rulings (the managing session, 2026-12-26, 05:00Z)
1. flat-9 and integrated-751: 'refused by step 2' is a lawful refusal under J264, a class of its own, pinned with the distance (68.6 and 42.0 cm).
2. Lawfulness is read off the chain AS GIVEN, by the exact predicates. **THE SPLIT (`probes/exactsplit.py`, `measured/exactsplit.tsv`): the second kind is EMPTY.** Of the 45, 42 cross themselves and 3 touch themselves as given; the 32 all cross;
   the 2 that sections 1 and 3 call lawful cross too. 5903 mandatory 8359 is a ring of four points whose sides 1 and 3 cross; its route exists because the bound draws the crossing together, not because the input is simple. So nothing of
   the 79 stays open, and the lawful inputs are the TWELVE (all twelve are simple as given, the same script): 5 commit, 6 certified, 1 refused by step 2. This overrides the word 'fourteen' above.
3. The sentence of §3.4 and `E_LEVEL` is written by the managing session at the landing: 'a key (role, entity, ordinal) stands at one level; an insertion, a rekey or a stretch that would give it a second, or meets one, is E_LEVEL.'
   Beside it: the removal of a WHOLE chain that stands at two levels stays lawful (section 11).
4. Q327 closed; Q331 to M0-a-06; Q304 open with its count (291 of 302).

LINE 1's budget, new since the ruling: the third attempt's searches test 262 144 arcs together; the census is the same with it, bit for bit and in work (`measured/cenT-*.jsonl`).

## 11 Two lines for M0-a-06, ready to bind
`seam-a06-lines.json` holds them in the entry's form; the trial is `proto/seam-a06-key-levels.diff`.

**LINE A — A REKEY MEETS A KEY AT TWO LEVELS AND THROWS: REFUSED BY NAME AT THE DOOR.**

Evidence. tx/writers.ts `retypeEdgesIn`: `chainLevel` answers the coarsest level of a key, and `routesOf` then reads the finer run at it: 'tx: a run has route vertices at its own level' (tx/chains.ts `linesOfRuns`). Run on wip/child-a05s21 @ 91381b09 for L1+L4, L2+L3 and L1+L2, the batch at either level, the old name at two levels or the new one: 12 of 12 throw, the arena as before (docs/validation/spec-a05-s24-2026-12-26/measured/key-base.txt, probes/zzkey.test.ts). RULED unlawful (J843, J892). Since M0-a-05 S24 no insertion makes such a key; a loaded arena may hold one.

Required change. In `retypeEdgesIn`, right after `enterWriter` and only where a rekey is asked, both names: where the rows of (role, name) stand at more than one level, E_LEVEL '(<role>, <name>) stands at L<a> and L<b>: one key, one level (§3.4)', before anything is resolved, charged or written. The check that the two names' levels are equal stays after it. A trial of lines A and B is proto/seam-a06-key-levels.diff: 24 of 24 readings as asked, 9 files of test/tx beside it green, 321 tests. PINS: the twelve cases, arena, index and version as before; the arena is built through the arena's own `addRole` on a chain inserted at one level under another name, for the insertion's door refuses it. MUTANTS: the old name alone read; the new name alone; the check after the resolving (the throw comes back).

**LINE B — THE REMOVAL OF A STRETCH MEETS SUCH A KEY AND THROWS: REFUSED BY THE SAME TEXT.**

Evidence. The same file, `removeEdgesIn`, its part for a stretch: at the coarser level the same throw (3 of 3), at the finer one E_LEVEL of the strip rule, whose text names the batch and not the key (measured/key-base.txt).

Required change. The same test at the head of the part for a stretch, before `resolveStretch`. THE WHOLE CHAIN'S REMOVAL STAYS AS IT IS: a batch at the coarser level takes such a key out today, and that is the one way to mend an arena that holds one. PINS: the stretch at either level refused with the key's text, nothing written; the whole chain gone at the coarser level, the arena sound after it. MUTANTS: the test missing (the throw); the test put before the branch, so that the whole removal is refused too.

**New faults met:** none beyond the rows named here. That today's commit refuses 5903 mandatory 8359 alone although a route exists is question 2's matter (class 2).
