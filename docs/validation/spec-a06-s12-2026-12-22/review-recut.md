# The recut: S13 LINES 2 (the guard) and 3, S11 LINES 5 to 10, queue row 7, design-rule-3's last paragraph

A fresh refuter's findings, 2026-12-22, on the entries as changed after `review-part3.md` (prototypes p7, p8, p9).

**Verdict.** Two lines must change before they go out. **S13 LINE 3**, built as written or as prototyped, still commits an arena that
does not load, in six lawful operations. **S11 LINE 8** says two false things (rings, `linear`), and its prototype does not do what
the line asks for a rekey. LINE 9 has a pin nobody can write; LINE 10 has two wrong statements. No line falls whole. For findings 1 to 4
a fix was written and run, so the words below are words that worked.

Scripts: /home/user/maps-scratch/rev4/probe, all `<script> <tree>`, run from rev4/plat with
`corepack pnpm exec tsx --conditions=plat-source ../probe/<script>`. rev4 = the LINE 3 prototype plus finding 1's fix
(`nested-fix.diff`, 11 lines); rev4b = p8 plus the fixes of 2, 3 and 4 (`rev4b-writers.diff`, against the base).
CONFIRMED = run; REASONED = read.

## Findings, most serious first

**1. S13 LINE 3 (b): AN ISLAND INSIDE A DEMOTED RING IS RECORDED AS A HOLE OF THE FACE OUTSIDE IT. CONFIRMED.** The new record's holes are chosen
among the cycles brought together, and the ring round the island is present only as a hole itself. Nothing says that what lies inside
one hole is no hole of the same face. `nest.mts`:

| case (all `invisible`, squares) | operations |
|---|---|
| H1 | L1 (1500, 1500) side 400; L2 `big` (1000, 1000) side 1500 round it; L3 along `big`; L3 (1200, 1100) – (1300, 1100); remove `big` |
| H2 | L1 `big` and L1 `small`, the same squares; L3 along each; the same L3 line; remove both in one batch |

    spec-wt H1 | committed | L3 face 1's holes are not its view face's (2 recorded, 1 in the view) | DOES NOT LOAD: two L3 face rows claim one ring | CI []
    rev4 (prototype) H1, H2 | committed | the same problem | DOES NOT LOAD | CI [one-record-per-face: two L3 records, 0 and 1, share one view face]
    p7, p9 H1, H2 | the same
    rev4 with the fix, H1, H2 and two variants | committed | [] | loads

H1 fails on the head too. H2 throws on the head and COMMITS under the prototype (one level apart it commits on both): (b)'s 'every other
demoted side that lies in the same face' brings it in. The probes behind '0 of 2 500' do not nest islands on purpose. `g4.mts` does: 2 bad in 996
commits (380 demoting) with the prototype; with the fix 0 in 6 932 (2 612 demoting).
*Change (b) to:* 'AT THE NEW LEVEL, every other demoted side that the same record of the level above holds brings its cycle, so two islands
demoted in one batch are both holes of the one record. **A cycle that lies inside another hole of the face is no hole of it** (a coarser
island inside a demoted ring; a second demoted island nested in the first): it is left out, by a vertex of it not on that hole, exact.'
*Add to PINS:* H1 and H2 as above, encoded and loaded; the property draws rings inside rings and removes several chains in one batch.
*Add to MUTANTS:* the nested hole kept (H1 and H2 red). *In the evidence:* 'the prototype still fails H1 and H2; the pin comes first'.

**2. S11 LINE 8: 'a ring is always read counter-clockwise and does not turn' IS FALSE FOR THE PART OF A RING. CONFIRMED.** Cut open, the rest is an open
run, read from its lower (y, x) end, which may be clockwise; and an open chain that a join closes into a ring may turn as well.
`hand810.mts` B, the square (1000, 1000), (3000, 1000), (3000, 3000), (1000, 3000), step values 100, 200, 300, 400, its first edge removed:

    before 3000,1000>3000,3000: 200 | 3000,3000>1000,3000: 300 | 1000,3000>1000,1000: 400
    p8     1000,1000>1000,3000: 100 | 1000,3000>3000,3000: 400 | 3000,3000>3000,1000: 300     (spec-wt the same)

`prof3.mts` (seed 1, 900 sequences), cases with a changed sample: a ring cut, step, 45 of 77 on p8 and 45 of 77 on the head.
*Change to:* 'a chain that stays a ring does not turn; the open part of a cut ring, and an open chain that a join closes, may.' *Pin:* the square, cut on
its first and on its second side. *Mutant:* a part of a ring never treated as turned.

**3. S11 LINE 8: '`linear` profiles are untouched' IS FALSE WHERE ONE VERTEX HAS TWO KNOTS, and LINE 9 makes such vertices the usual result
of a join. CONFIRMED.** On a turned part the two values must change places. `hand810.mts` A: the entry's own chain (500, 1000), (1500, 3000), (2500, 2000),
(3500, 1500), linear [400, 400, 700, 900] with 400 and 700 both at (2500, 2000), the first edge removed:

    before 1500,3000>2500,2000: 400 400 | 2500,2000>3500,1500: 750 850
    p8     3500,1500>2500,2000: 775 525 | 2500,2000>1500,3000: 625 475   values [900,400,700,400]
    rev4b  3500,1500>2500,2000: 850 750 | 2500,2000>1500,3000: 400 400   values [900,700,400,400]

With two-knot vertices drawn (DBL=1), linear cases changed on p8: ring cut 28 of 65, join 39 of 91, closing join 49 of 65, rekey to a fresh id 10 of 39, cut 3 of 41.
*Change to:* '`linear` profiles keep every knot's value; where a vertex carries two, the two change places on a turned part.' *Replace the mutant*
'`linear` treated the same way' by '`linear` given the step rule' and '`linear`'s two knots at one vertex left in their old order'. *Pin:* the case above.
'0 of 1 703 linear samples' stays true, but `prof.mts` never draws two knots at one vertex: say so.

**4. S11 LINE 8: THE PROTOTYPE DOES NOT TURN `to`, NOR JUDGE THE MOVED PART ON THE JOINED CHAIN; '0 with the prototype' COVERS ONLY END CUTS OF OPEN
CHAINS. CONFIRMED.** The entry asks for it rightly; a seat that copies the prototype fails it. `prof3.mts`, step, p8: join 21 of 75, closing join 49 of 62, shared
stretch 11 of 81. `hand810.mts` C: `to` at 100 | 200 comes back as 200 | 200.
*Add to the evidence:* 'the prototype handles the part a removal leaves and a rekey to a fresh entity; it does not turn `to`, and it reads the moved
part's direction on the part alone'. *Add to the change:* 'THE DIRECTION IS READ EDGE BY EDGE, EACH OLD LINE AGAINST THE FINAL LINE it lies on (the joined
chain, not the moved part alone).' *Mutant:* the moved part's direction read before the join.
Findings 2, 3 and 4 with 5's fix, built that way in rev4b: 0 changed samples in 2 642 operations (seed 5, both forms), 0 throws, the tx folder 461 of 461 at 100 runs.

**5. S11 LINE 10 (a): INSIDE THE SHARED STRETCH THE JOIN RULE DROPS `to`'s OWN KNOTS. CONFIRMED.** `joins` holds every vertex the two chains share, not the ends alone;
for `step` two neighbours are each dropped for equalling a knot that goes too. `hand10.mts`, `to` with step values 200, 200, 400 at x = 1500, 2500, 3500, `from` along the shared part:

    p8     → [400]            (the value 200 is lost everywhere)
    rev4b  → [200, 200, 400]

*Add after 'as at any join (LINE 9)':* 'The join rule is asked ONLY at a vertex where an edge `to` did not have meets one it had; every other knot of `to` stays,
equal to its neighbour or not (the canonical form is applied nowhere new: LINE 8).' *Pin:* this case, with `from` inside `to`. *Mutant:* the join rule asked at every shared vertex.

**6. S11 LINE 10, pin J1: 'both ways round … the joined chain has the points 500, 1500, 3000 and 3500' IS TRUE ONE WAY ONLY. CONFIRMED.** `hand9.mts`, p8:
the first chain onto the second 500, 1500, 3000, 3500; **the second onto the first 500, 3000, 3500**. p9: 500, 3000, 3500 both ways.
*Change to:* '… 500, 1500, 3000 and 3500 when the first is rekeyed to the second, and 500, 3000 and 3500 the other way; once S13 is in, the latter both ways.'
*And S13 must name it:* its LINE 1 turns this pin red. Add there: 'S11's pin J1 is re-recorded (1500 goes)'.

**7. S11 LINES 9 and 10: 'A join of two scalars that are equal stays a scalar', 'of equal constants: a scalar' CANNOT BE PINNED AS WRITTEN. CONFIRMED.** A part with no
knot has no ChainProfile to hand in, so the kernel never sees its constant; a constant it sees is a single KNOT, and that knot stays. `hand9.mts`, p8:
400 at the far end of each → [400, 400]; 400 at the join on each → [400]. Never the number 400.
Linked and unsaid: knots [300, 500] joined to a chain whose profile is a scalar come back [300, 500], the other side's constant replaced without a word.
*Change to:* 'two equal constants bring no knot to the join: [400, 400] with the knots at the far ends, [400] with both at the join', in both lines.
*Add to LINE 9:* 'A side whose profile is a scalar is not seen by the kernel: the caller gives it a knot first. Stated in `retypeEdges`' doc.'

**8. S13 LINE 3 (c): THE MUTANT 'reading outer rings only' SURVIVES THE PINS LISTED. CONFIRMED.** In the four steps the two records have the SAME outer ring, so the
mutant reports them as the row does. With `faceWalk(...).slice(0, 1)`: four steps `holds: false`, as it should be; H1 `CI []`, though it does not load. Only a
state whose two records share a HOLE's ring kills it.
*Change:* the failing fixture is two: 'one whose second record repeats the outer ring, and one whose second record claims another record's hole (H1's arena)'.

**9. S13 LINE 3: 'the levels read coarsest first (or stated equivalent with its proof)': IT IS NOT EQUIVALENT. CONFIRMED.** `g4.mts`, 450 sequences: 92 bad commits and 21 or more
throws. Strike the bracket. Two more mutants worth naming, both red there: only the level next above read (4 bad), the records made in this pass left out of the candidates (37 bad).

**10. S13's session: 'the two share no source file and NO ORDER' IS NOW FALSE. REASONED.** S11 LINE 11 must be on the head before M0-a-05 S21, and S13 needs S21: the order is
S11, S21, S13. *Change to:* 'they share no source file; S11 comes first (its LINE 11 before M0-a-05 S21, which this round needs)'.
README's order line already says it.

**11. S13 LINE 3 (c): WHAT ELSE A NEW ROW TOUCHES IS NOT SAID. REASONED (read), tests CONFIRMED.** (i) docs/ARCHITECTURE.md §3.10 has no such row, while rows.ts calls the table '§3.10's rows' and fixtures.test.ts
'every §3.10 row is declared': the design sentence is owed, for the session. (ii) site/src/water/stage.ts refuses S1 on ANY failing hard row,
not on its declared one alone, and its comment counts on `references-resolve` coming first: put the new row after it.
*Add both.* No standing test outside fixtures.test.ts moved in the files run (list below).

**12. S11's header, a small one. REASONED.** 'WHAT THEY MOVE … (ii) profiles … (LINES 6 to 9)': LINE 10 (a) gives profiles too. LINES 1 to 4 are not contradicted by the added header.

## Queue row 7: no second caller found

- Every writer call under site, layout and model was listed. Beside the README's: layout/enceinte/trace.ts and site/water/faces.ts, both add-only `retypeEdges`. **Name them**, so that the list is whole.
- The prune skips its own far-end junction when it asks who meets the street (`j.id !== to`), so a street snapped to that tip would not be seen. It cannot
  happen within a stage: proposals.ts offers no `end` junction for snapping, and the prune reads only the stage's own streets. REASONED.
- 'A vertex the removal itself makes' does not cover an edge that springs BACK (up to 0.71 cm) toward something laid later. `lean.mts`: 350 placings
  with a stranger's end 25 to 26.2 cm behind a bent street, 0 refused on the head and on p9; 1 437 nearer placings were attracted. The argument holds.
- The trim's text was not re-run beyond its log.

## What I tried that held

- **LINE 3 by containment**, with finding 1's fix: `g3.mts` (rings, chains, several chains of one entity, touching and nested shapes, clearFiner, mergeFaces, rekeys, riders, owners):
  seeds 2 (before the fix) and 11, 13 858 commits, 384 demoting, 0 bad; the head 20 bad in 5 971. `allProblems`, `checkCI`, encode, decode, encode the same bytes after every commit. The rekey throws in it are the head's (S11's).
- **The row** agrees with `allProblems` on every commit of `g3.mts` (0 disagreements).
- **isl2 seeds 182 and 675** kill the two mutants the entry gives them. K05 moves to 217 and stays there with the fix.
- **The guard**: `q228v.mts` on p7 gives the entry's figures (924 placed; own level: 2 refused, 0 digests differ; every level: 0 refused, 2 differ, stations 12 and 13).
- **The re-records** on p7, hardening and removals: red are X09, X11, K05, N-19 and the level pin that is S21's loan; X10 green. No other.
- **LINE 10 (b)**: J3 and J4 refused with the pinned text, bits as before. The two profiled cases of (a) give 100, 233⅓, 800, 900 and 100, 300, 800, 900.
- **LINES 8 and 9 on open, one-knot-a-vertex chains**: p8 0 changed in cut, fresh rekey (both forms) and linear joins, shares and closings.
- **design-rule-3.md, last paragraph**: agrees with p7 in what was run.
- **Tests**: rev4 (the prototype with finding 1's fix) kernel tx and invariants 585 of 586 (K05) at 100 runs; references-row, repins, rows-base, stubs 51 of 51.

## Not checked

LINE 11 beyond reading. site's stage.test.ts, testkit's judges and kernel's faces folder (the run was cut at its time limit). The CITY counts. `g3.mts` on p9 met one idle
`shape` row in 5 753 commits (seed 3, sequence 242): I take it for the known gap of the emulated write (review-part3, change 10) but did not trace it. g4 counted 15 created records whose owner is not
their parent's. The one I read (seed 1, sequence 389) comes of two removals in one batch: the first makes the record under an owned face, the second merges that face away. I did not
trace the others, nor compare with the head.
