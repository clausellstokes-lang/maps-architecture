# Parts 3 and 4

The refuter's findings on M0-a-05 S21, M0-a-06 S13, M0-a-13 S4 and design-rule-3.md (2026-12-22).

**Verdict.** S13 LINE 2 must not go out as written: it moves surviving chains (380 cm in six operations, 20 cm in four) and commits an
invalid arena. One added bound closes every case found and loses nothing the recipe asks for. S21's declared shift is false in
three places. S13 LINE 1 and M0-a-13 S4 (both lines) survive. S13 LINE 3 survives except for its profile clause and its J1 pin.
S21 needs a fix in tx/ first (change 17). No line has to be withdrawn whole.

**How it was run.** The mirror rev3, with `today` (all off) and `the draft` (all five on) run in lockstep on the same operations in one
process. Two switches were added to rev3: VIEW, the level view S21 LINE 1 asks for and the prototype does not build; CAP, the bound of
change 1. Scripts: /home/user/maps-scratch/rev3/probe (`hand.mts`, `hand2.mts`, `hand3.mts`, `fuzz.mts`, `fuzz2.mts`, `fuzzm.mts`,
`q2.mts`, `kerb.mts`, `j1.mts`, `jp.mts`, `two.mts`). CONFIRMED = run; REASONED = read or argued.

## Numbered changes

**1. S13 LINE 2: 'the vertex split e's run if and only if it carries no `(shape, e)` row' is FALSE, and geometry moves. CONFIRMED.**
Chains can come to pass through a flagged vertex, off their line, by ways that write no row. All at L2 unless said; `v` = (2000, 2000):

| case | the smallest sequence | today | the draft |
|---|---|---|---|
| J, a join | A (200, 2000) – (3800, 2000); C (2000, 1000) – v; K v – (2700, 2700); rekey C to K; remove A | corner kept | **corner gone, K moves 380.75 cm** |
| R, cut and rejoined | A; e (2000, 1000) – v – (2700, 2700), row written; rekey its upper part to K (M1 strips the row); rekey K back to e; remove A | kept | **380.75 cm** |
| S, one entity, two roles | A; e/`kerb` (1300, 2700) – v; e/`invisible` (2000, 1000) – v – (2700, 2700) (three edges, so no row); remove e/`kerb`; remove A | kept | **380.75 cm** |
| W3, a warp | A L1 (1000, 2000) – (3000, 2000); e L2 (2000, 1000) – (2000, 3000); an L1 warp of (20, 0) round v (v is re-seated and keeps its flag); remove A | bend kept | **20.00 cm**; two such warps: 40.00 cm |
| I, an INVALID ARENA | case J with K going on (2700, 2700), (2700, 1000), (2000, 1000), and a stranger (2050, 1850) – (2110, 1850) inside | valid | **committed with 2 problems**: 'L2 face 0's holes are not its view face's' |

The guard cannot see case I: the stranger is further than minEdge from the restored edge but on its other side. W3 needs no unusual
caller, and breaks §3.6 ('removing the lane that ended there never straightens the warped spine'). Random sequences: 6 surviving chains
moved by 2.6 – 23.6 cm in 2 118 with no entity used twice, 4 by 11.8 – 289.8 cm in 1 673 with it. With warps and rekeys onto an existing
entity switched off: none in 1 942. So the bends rule itself holds; these doors are the leak.
*Change.* Add to LINE 2: 'THE ROW ALONE ADMITS ONLY WITHIN TWICE THE HOT PIXEL: the vertex lies within 1.42 cm (exact: o² ≤ 4 ·
HOT_PIXEL_SQ · l², its projection on the segment) of the segment between its two neighbours before the batch, and again of the restored
edge when it is merged.' With it: all five cases as today; the recipe still 0 of 1 600 and 0 of 3 696; 500 sequences of 8 to 16
T-junctions, 0 left; the largest drift met is in the 1.2 – 1.4 cm bin; no surviving chain moved more than 1.4 cm by a removal in 9 531
sequences. Pins: J, R, S, W3 and I. Mutant: the bound dropped, red on each.
*And strike* 'a bound on the distance' from WHAT WAS TRIED AND FAILED, or say 'a bound ALONE': the bound beside the row works.

**2. S13 LINE 2, what the bound leaves. CONFIRMED (the residue), REASONED (the cure).** W3 with a warp of 1 cm: today keeps e's bend, the draft with
the bound straightens it by 1.00 cm. The same holds at the other doors for a bend between 0.71 and 1.42 cm.
*Change.* Say so in the entry and in the design text, or close it: a rekey that joins at a flagged vertex, and a warp step that slides or
re-seats one, write `(shape, e)` for an entity on exactly two of its edges that lies more than 0.71 cm off its neighbours' segment.
That changes 'insertChain, and nothing else', so it is the parent's ruling.

**3. S13: THREE STANDING PINS GO RED AND THE ENTRY NAMES NONE. CONFIRMED.** test/tx/hardening.test.ts, N-16: X09 (the flag at (561, 1428)), X10 (a
spike's tip dissolves) and X11 (a vertex 1 cm off its piece dissolves). LINE 2 alone does it; LINE 1 alone leaves all 15 green. With change 1,
X10 is green again (its tip projects outside the segment); X09 and X11 stay red, because they pin the reading LINE 2 replaces.
*Change.* Name X09 and X11 beside N-19 as re-recorded in place, each with its reason. X10 must stay as it is; make it a pin of change 1.

**4. S13 LINE 2: two of the listed mutants survive the listed pins. CONFIRMED.** 'The row ignored (S4a and the bends red)' and 'another entity's row
accepted': under both, S4a – c are equal, `bend.mts` is identical (2 500) and the recipe is 0 of 600. A vertex with a row cannot dissolve
whoever reads the row, so little hangs on it. 'The row ignored' differs from the draft in 1 or 4 prints of about 1 570 sequences, and so does the other.
*Change.* For 'another entity's row accepted', add the recipe with roads that CROSS A with an own point at the crossing (`q2.mts`, seed 3:
A not restored in 1 of 325 arrangements, 0 for the draft). For 'the row ignored', find a pin or state it equivalent but for the flag; strike '(S4a and the bends red)'.

**5. S13 LINE 2 and S21 LINE 1: S4a – S4c are S21's, not S13's. CONFIRMED.** S4a and S4c are wrong on the head; S4b is right there (only the amended
rule (b) breaks it). All three are right with S21's write alone, rule (b) and the on-run test as on the head.
*Change.* S21's evidence: 'S4a and S4c, wrong on the head, right with this write'. In S13 they are regression pins, green on its base.

**6. S13 LINE 2, the guard: 'reads the index before the batch's first write' cannot be built as said. REASONED.** The restored edge's ends are
known only while the merges run (a neighbour may dissolve first), and before the first write the removed chain's own vertices still
stand and would count as strangers. The prototype scans the live arena at the merge.
*Change.* 'The candidates are gathered from the index before the first write, over the box of the whole stretch grown by minEdge; each is
judged at the merge, if still live, against the edge as it then is.' The guard does work: `q228g.mts` seed 5, sequence 1176 is refused
without it and commits with it. It fired in no fuzz sequence, so the pin must be that fixed case.

**7. S21, THE DECLARED SHIFT ('rows, and nothing else … no vertex, edge, flag … does') IS FALSE. CONFIRMED.** It holds for an insertion, not for a
later removal: with the write alone, S4a and S4c keep a vertex that the head dissolves and M3 clears its flag; the loan's own case moves a vertex's LEVEL, the L2 route and so the L2 digest.
*Change.* 'An insertion moves rows alone. A later removal may keep a vertex the head dissolved, clear its flag, or leave it at the level of the
chain that owns it: each a chain's own point that now stays.' Keep the print comparison for the seeds, as a count and not as a proof.

**8. S21, the loan in removals.test.ts: 2 IS RIGHT, but TWO expectations move, not one. CONFIRMED.** The kerb is drawn (0, 2000), (2000, 2000),
(4000, 2000), so the vertex is the kerb's own at L2. Inserted without the lane, the vertex is at L2 today already; after the lane's removal
the head says 3 and differs from that form, and the write makes the two arenas equal. With a kerb drawn without the point, both say 3.
But the case's last assertion also moves: the kerb's route is [0, 2000, 4000] and no longer [0, 4000].
*Change.* Loan both: the level 3 to 2, and the route with '2000,2000' in it. The title's ': L3' and its comment go with them.

**9. S21: A §13.1 PROPERTY OF THE ITEM ITSELF GOES RED AND IS NOT NAMED. CONFIRMED.** test/insert/step3-5/snapRound.test.ts, 're-inserting a chain's rounded
output … changes nothing (content, slots and index alike)': the re-inserted chain lists its crossings as points, so they become own
points and gain rows (first failure: (2427, 3071) and (2547, 3095), `shape way:x`). J776's narrow write does it too. The N-7 golden of bfuzz.test.ts moves as declared.
*Change.* Name the test and rule on it: compare with the `shape` rows taken out, and say that a chain re-inserted by its rounded points owns its crossings from then on.

**10. S21 LINE 1: THE FIGURES COME FROM A WRITE THAT IS NOT THE ENTRY'S. CONFIRMED.** The prototype reads every level at the vertex; the entry asks for the
level view. Without the view: 18 invalid arenas in 2 000 sequences with entities used twice, all idle rows. The smallest: c0 L1 (200, 2000) –
(3800, 1944); c1 L3 (1004, 2009) – (2370, 1988); c0 L1 again (385, 1996) – (1561, 1979). With the view: 0. So the entry is right; '21 114
commits, no idle row' never drew the case, and 62, 64 and 88 rows were counted without the view.
*Change.* Say that the counts are the all-level write's and are to be measured again. Keep the mutant 'the level view dropped'.

**11. S21 LINE 1: 'farthest from the LINE through them' should be the SEGMENT. REASONED.** A path vertex beyond an own point, on the line's
extension, is 0 from the line; a ring's two own points may coincide, and then there is no line. The prototype measures to the segment.
*Change.* 'farthest from the segment between them'.

**12. S13 LINE 3: the profile clause contradicts §2.2 rule 5, and nothing measured supports it. CONFIRMED (the run), REASONED (the ruling).** Rule 5 keeps two different values at
an end-to-end join as two ordinals; 'the shared vertices take `to`'s knots, and `from`'s only where `to` has none' would drop one. Where the
chains share a stretch, a `from` knot at a vertex where `to` has none still bends `to`'s profile. The join prototype in p4 saw-tooths: way:1 with
500:100, 2000:300, 3000:400 joined to way:2 with 1500:800, 3500:900 gives … 1500:233, 1500:800, 2000:300, 2000:825, 3000:400, 3000:875, 3500:900.
*Change.* 'On the shared stretch `to`'s profile holds and `from`'s knots strictly inside it, and at an end of it inside `to`, go; where `from` runs
on beyond, each side brings its sample at the end of the shared stretch and rule 5's join decides. An end-to-end join is rule 5's as it stands.' Pin both runs above.

**13. S13 LINE 3, pin J1: 'equal to the joined chain inserted fresh' needs its polyline. CONFIRMED.** The joined chain equals (500), (3000), (3500) inserted
fresh, in both directions, with LINE 1 in (with p4's join files on the draft). It never equals (500) – (3500): (3000) is the first chain's own end and never carried a flag. Without LINE 1, 1500 stays too.
*Change.* Write the polyline into the pin.

**14. S13 LINE 1: 'the join vertex dissolves in that batch' holds only where the joined chain runs STRAIGHT through a flagged vertex. CONFIRMED.** At a corner it
stays in that batch (case J), and must stay afterwards. J2 (end to end, no third chain, so no flag) keeps its vertex.
*Change.* Add 'where the vertex carries the flag and lies on the joined run'; pin the corner.

**15. design-rule-3.md: false sentences. CONFIRMED unless marked.**
(a) The flag says that the vertex 'was made by splitting that edge, or a chain's point landed on it': only a split sets it
(insert/splitThrough.ts, the one `allocVertex` with VERTEX_SPLIT). Strike the second half. (b) 'A flagged vertex on a chain that carries no `shape`
row of that chain has split the chain's edge, and its dissolution restores the edge. No distance is needed': false by change 1. Write
'… within 1.42 cm of the line it restores; farther off, the chain was bent there by a join, a warp or a second chain of its entity, and
the vertex stays'. (c) The last paragraph of the rule needs the same bound beside the free strip. (d) 'leaves the line': the segment (change 11).
(e) 'What this does not give' lacks a class: a chain's own point on a run of its OWN entity (e L1; e/`kerb` L2 with a point at 1500; a third chain ending there and removed: the point goes, today as well).

**16. Claims without a log. CONFIRMED by grep.** Not in evidence/: 100 of 1 600, 80 of 3 696, the 24 and 76 split, 0 of 1 600 and 0 of 3 696, 222 refusals today of 9 000
(bend-today.log holds 193 of 8 000), 119 of 7 058 and 0 of 14 181. part3-city-sentence.txt is the sentence itself, not a measurement. part3-r1.txt has S4a and S4c DIFF in all its
summaries: it predates the wide write. I reproduced the two zeros. *Change.* Add the logs, or drop the figures.

**17. S21: A REKEY OF ONE ROLE TAKES THE ROW OF THE WHOLE ENTITY, and a rekey that commits today is refused. CONFIRMED.** tx/writers.ts
`retypeEdgesIn` moves every vertex row of `from` on the moved part to `to`, though another role of `from` still passes there.
*The refusal*: A L1 (200, 2000) – (3800, 2000); e/`invisible` L2 through 1000, 2000, 3000; x L2 (2000, 2000) – (2000, 3000); e/`kerb` L3 along the same
three points; rekey e/`kerb` to K at L3. Today it commits; with the write alone already: `E_LEVEL an L3 batch strips no L2 row`.
*The lost guard*: with e/`kerb` at L2 through 1000 and 3000, the rekey leaves `(shape, K)` at (2000, 2000) and none for e, whose own point it is; remove K, and the point is gone (the head, with no row at all, loses it in the rekey itself).
*Change.* In tx/writers.ts (M0-a-06's): where `from` keeps a row on two or more of the vertex's edges, its `shape` row stays; `to` gets one of its own, at the
batch's level, if it passes there and holds none; else the row moves as now. It must be on the head BEFORE S21 lands (S12, or a loan to S21): J264 forbids the new refusal between the two. Pin both runs.

## Line by line

| line | verdict |
|---|---|
| S21 LINE 1 | survives with changes 5, 10, 11 |
| S21 LINES 2 – 4 | survive as read; not built or run |
| S21 shift, loan and needs | changes 7, 8, 9, 17 |
| S13 LINE 1 | survives; change 14; EVERY is right |
| S13 LINE 2 | MUST CHANGE: 1, 3, 4, 6 |
| S13 LINE 3 | survives; changes 12, 13 |
| M0-a-13 S4 LINE 1 | survives; S2 kept in both orders at 1 and 30 cm, and red without it at 1 cm, rider first |
| M0-a-13 S4 LINE 2 | survives as read (the note and its case exist); the pin was not run |

## What I tried to break and could not

'With the bound' = change 1 and the level view in; the level view is S21's own text.

- **Invalid arenas, new refusals, new throws**: with the bound, 9 531 random sequences, 67 710 commits (bends of 0 – 26 cm, T-junctions, riders, rings, strangers, L1 – L3,
  stretches, rekeys, warps, one entity twice, two entities on one chain), `allProblems` and `checkCI` after each: 0 invalid from the draft where
  today's is valid. 79 stretches or rekeys are refused as E_DEGENERATE: a vertex they name has dissolved (the three I read were rightly restored runs); one insertion is refused E_KEPT
  beside a vertex that stays longer; one rekey is change 17's;
  one stretch throws Q194's known text, which S12 mends. Nothing else is new.
- **Own points attracted onto a vertex, every removal order** (`q2.mts`): 68 arrangements in all orders and 320 in up to five, 5 206 orders for each kernel. A alone at the
  end equals A inserted fresh: draft 983 of 983, today 846 of 983. A survivor's own point lost: draft 0, today 1 052. The largest move is under 1.42 cm. The refusals are today's, 11 and 11.
- **Bends** (`bend.mts`, 4 000, a new seed): 106 refusals under both, 0 invalid, the largest move 0.707 cm under both.
- **Own points in the general fuzz**: with no entity used twice, 0 lost against 229 – 500 today per run. Used twice, 2 – 5 lost per run: change 15 (e)'s class.
- **EVERY against LOWEST** (1 646 sequences): 19 prints differ; LOWEST leaves a vertex more in 18 and never fewer; no own point is lost by EVERY.
- **The bound's price** (1 824 sequences, with it against without): the 6 false moves gone, one other print differs.
- **The kernel's tx folder** (60 runs): beyond the names above, only shape.test.ts's 24 planted cases, as the loan says. **insert**: change 9's two, no other.

**warp, invariants, io, facade**: green on the draft (352 tests).

**Not checked.** The city seeds; the arr and faces folders on the draft; S21's oracles and generator; the closed form of the drift (1.4 cm is the largest met, not a proof; a deeper nest of splits
only leaves a vertex standing, as today).
