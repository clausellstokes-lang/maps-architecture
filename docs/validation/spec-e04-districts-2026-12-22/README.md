# Q217: the districts' count and the gate wards (spec child EX, 2026-12-22)

One round is drafted: **M0-e-04 S7**, four lines, a declared shift. It rests on 31 real CITY towns measured here and on a
working prototype. On those towns both failing bars pass: the count is within ± 1 on 31 of 31 (0 today) and the wards'
median is below the town's on 30 of 31 (3 today; the bar asks 90 %). It needed five rulings, listed below: **BOUND 2026-12-22 (J833), all five as recommended; the round starts on the tree that holds round S6 (child EO).**

| file | what it holds |
|---|---|
| `spec-M0-e-04-S7.json` | the entry, composed by `tools/session/compose_entry.py` from `probes/round.py` |
| `leftovers.txt`, `pockets.txt`, `corpus.txt` | what the small compartments are; the thin ones without a partner; the skeleton downgrades by kind of face |
| `ablation.txt` | both bars with the rule whole and with each part left out |
| `relief-60-default-1.png`, `relief-3000-default-1.png` | two towns, today and with the four lines |
| `prototype.diff`, `q217.test.ts`, `mutants.txt` | the tried form, its pins, 32 mutants (all red) |
| `probes/` | the scripts |
| `review.md`, `review-2.md` | the refuter's report; the second reader's, on the corrected entry |
| `line4/` | LINE 4's measurement: the script and the base half's store |

## Is the row still real?

Yes, on the head (40680244). Every one of the 31 towns is off, by 23 to 102 districts. The towns are the harness's own:
relief-60 seeds 1 – 11 and relief-3000 seeds 1 – 12 in the default configuration, seeds 1 – 4 of each in the coarse one.
Each was derived through S6, its face graph was dumped, and the grower was replayed offline from the dump. The replay gives
the stage's own owner for every face.

## What the leftovers are

A compartment is a set of faces no barrier divides. At CITY a compartment is nearly always one or a few faces.

| per town | relief-60 | relief-3000 |
|---|---|---|
| compartments that reach the band's floor (≈ 7.3 ha) | 11 – 15 | 13 – 17 |
| below it, meeting a district across a street: wide | ≈ 18, 23 % of the land | ≈ 9, 6 % of the land |
| the same, thin (under 20 m) | ≈ 11 | ≈ 43 |
| thin, with no district across a street (beside a wall or the river) | ≈ 11 | ≈ 25 |
| wide, with no district across a street | 6 in all, on two seeds | none |

So the leftovers are of three kinds. Wedges between converging streets are real land. Specks at gates, half of them under
60 m², are not. Whole compartments are not the excess: they are about as many as the law's 18.

**The gate wards fail for another reason.** A gate takes the first touching face in face order. On relief-3000 that is under
0.25 ha for about 55 % of the wards. On relief-60 it is usually a whole compartment, or the ward is its compartment's only
seed and takes all of it in the end. Gates and bridgeheads also use 14 to 19 seeds where the law gives 18 or 19.

## The choice between the forms

| form | result |
|---|---|
| the floor's merge reaches them (streets only) | not enough alone: still 7 to 53 too many |
| the count is of the seeded districts, compartments named apart | not taken: it changes what the bar counts and leaves the slivers in the map; J238 (3) forbids it |
| the law's cells move | not taken: the law is right, about 18 compartments reach the floor |
| **a fourth form, in four parts** | the merge crosses a street; scraps beside a wall go to its strip; a ward sits on real land near its gate and wards are at most a third; a count step ends at N_d + 1 |

What each part does (31 towns, the prototype's own code; `ablation.txt`):

| left out | count within ± 1 | wards below the town |
|---|---|---|
| nothing | 31 | 30 |
| the scraps' rule | 5 | 2 |
| the count step | 15 | 31 |
| the stop at N_d − 1 | 28 | 30 |
| the wards' limit | 31 | 20 |
| the limit by size (taken in seed order) | 31 | 16 |
| the seat on real land | 31 | 28 |
| the 100 m reach | 31 | 30 |
| the floor's merge across a street | 31 | 29 |

The last three do not carry the bars; they keep the map right. Without the seat, wards stand on specks. Without the reach, one
stands 679 m from its gate. Without the merge across a street, the count step still crosses streets, but 282 more scraps go
to the wall strips.

## What moves

- **The map:** the districts of every CITY town, so their seams, quarters, kinds and names, and through their lineages S8's
  lanes and blocks. Streets, walls, gates and water do not move. Some districts now hold a street inside them.
- **S8, run whole on three towns with the final form:** no district refused. Built land within 1 %.

| town | districts | blocks | residue, ha |
|---|---|---|---|
| relief-60 seed 2 | 44 → 19 | 1 349 → 1 323 | 2.0 → **2.7** |
| relief-3000 seed 1 | 83 → 19 | 1 252 → 1 203 | 3.3 → 3.1 |
| relief-3000 seed 3 | 93 → 18 | 1 236 → 1 237 | 3.5 → 2.5 |

- The residue on relief-60 seed 2 rose. An earlier form gave 1.7 ha there, so it looks like the lanes being drawn anew; that
  is a guess, not a finding.
- **District sizes:** 1.8 districts a town lie above the band's top, against 1.3 today. The largest is 2.87 × the mean in both:
  a single compartment.
- **Statistics:** M0-e-06's summary, and every figure read from a run with S6 in it (the integrated half of M0-c-06's among
  them). The fusion half has no S6 and stays.
- **`corpus` does not move** (*the managing seat, J833: measured here with the ROOF use, whose corner bound is 5° by ruling; district faces are only ever asked for their spine, whose bound is 1° since M0-a-11 S6, and the pinches are Q180 (c)'s reader fix: no new row*). Today's downgrades are sharp corners and pinches of the faces the streets cut. Faces of whole
  compartments fail as often (36 of 620) as the small ones; the scraps hold 6 of the 106.

## Tests

- The final prototype on the item's folders and two of M0-e-06's site files: 209 green, 4 red. The four reds assert the old
  reading; the lines say how each is restated. The 100-seed bars are among the green.
- `growthRun` in the folder's support shows the defect without the site spike (36, 35, 34 districts against 18), so the
  round has a real-town pin that takes about 15 s a town.
- **Red in other items' files, all seams:** M0-x-04's run.test.ts (2) and M0-x-05's chain.test.ts (1) and rungs-s8.test.ts (2).
  M0-x-05's fixture names two districts by address; one no longer exists, so its rung `cut/slide` is not forced any more.
- Green on an earlier form and not repeated: the rest of M0-x-04's base folder, M0-e-06's compose and spike tests, the fields,
  infill, codec and identity tests. RELATED@1000 was not run.

## Rulings asked

1. **May the floor's merge cross a street?** I recommend yes. §4.5's sentence on the merge names no barrier; the reading that
   it stops at one is ours (C-0245 (9)), and so is the item's test line "no district crosses an arterial". Against: §7.3's
   step 6 keeps vacated land from joining across an arterial. Growth would still never cross.
2. **May a scrap beside a wall take its strip's owner, or join a district across the setback line?** I recommend yes. It is
   ground between the wall and its setback line. §4.5 says every face inside the perimeter belongs to a grown district; the
   strips are already the exception. C-0245 (3) counts the setback line as the wall trace, so this refines it. Seven scraps
   on 31 towns go to a strip across the wall line, as a last resort.
3. **May gates go without a ward?** I recommend yes: at most a third of N_d. About 10 gates and bridgeheads a town are then
   dropped and reported (2 today). Without the limit the ward bar stays at 20 of 31.
4. **May a ward stand off its gate, up to 100 m?** I recommend yes (it refines C-0257 (1)). 135 of 186 wards touch their gate
   and 13 stand over 50 m off. At 50 m the bars were 31 and 29 of 31 when tried, before one last correction.
5. **May two districts above the floor merge when the count exceeds N_d + 1?** I recommend yes: §4.5 gives N_d seeds "in
   all". Without it half the towns miss the bar.

Two rows I suggest beside the round: **`corpus`** as a queue row of its own, and **the strips' open ends** (M0-c-02's
`layStrips`) as a note, since LINE 2 takes what they leave. M0-x-05's fixture needs a round of its own or a seam at the landing.

## The review

The refuter found six blocking faults, and all six stood: wards with no reach, scraps given to the wrong side's strip, a stop
that counted scraps about to vanish, M0-x-05's tests unnamed, the setback crossing without a ruling, the survivor of a merge
unsaid. All are corrected in the entry, the prototype and the pins. The eight smaller findings are folded too.

A second reader then read the corrected entry against the prototype (`review-2.md`). The six are gone. Three places in the
**wording** would have led a builder to other districts, and all are rewritten: which strips a scrap may go to (235 of 457 are
met across a street, not a setback line), that scraps and small districts share one walk, and the order in which wards pick.
Nine smaller points are folded as well, with three more mutants. The prototype did not change.

## What is not proven

- The count bar asks ± 1 on **every** derivation. 31 towns cannot show that for 800. A town the river cuts into many small
  banks could still miss. LINE 4 measures 40 seeds a group; the full run is the session's after the landing.
- The 31 towns are 23 different sites; the eight coarse ones repeat default seeds. The rules were shaped on these towns, so
  the ward bar (28 of 31 is the least that passes) has little room.
- The bars come from replaying the prototype's code on dumped towns. On the three S8 towns the full pipeline gave the same
  districts.
