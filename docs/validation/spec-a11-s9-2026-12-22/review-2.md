# M0-a-11 S9 — the refuter's second review: the rebuilt LINE 2 (2026-12-22)

**Verdict.** The new step is right in kind and far better than the first. All 24 fixtures validate, every face of my first review
is cured, and I found no wrong skeleton. One claim is false and must change: lawful arena-class faces are still lost, on a family
not tried before (near-regular stars). Two changes to the step's rules cure nearly all of them. Then five should-changes, three notes.

Run in `/home/user/maps-scratch/spec-wt/plat`, commands `node --import tsx --conditions=plat-source <probe> …`; my probes are in
`probe-rf/`, my variants in `packages/kernel/src/skeleton-rf-*`. "Prototype" is `packages/kernel/src/skeleton`.

## Must change

### 1. "The only faces left are rings whose own parts pass within 1.5 mm" is false

New family `regstar` (`probe-rf/fam.mjs regstar <seed> <secs> <out>`): a star polygon of 4 to 30 points, inner radius 0.1 to 0.9 of
the outer, each vertex off its place by up to 0 – 20 cm. The head loses about one in eleven. The prototype loses 6 of 45 490
(seeds 1 and 2), and a seventh turned up on seed 9. Vertex clearance runs from 99 cm to 21 m, never millimetres. All seven are lawful
for `spine` (corners over 1°), and **two also meet the arena's bounds** (corners at least 5°, clearance at least 26 cm):

| face | sharpest corner | clearance | why the prototype loses it |
|---|---|---|---|
| regstar-2#39013 | 5.5° | 1.6 m | 8 sweeps end with a crossing left |
| regstar-9#25323 | 6.1° | 20.9 m | the coalesced graph fails heights after the step (1.2 cm), the engine's still crosses |

I know no M0 stage that makes such a face, and have no proof that none can. In all seven the reading ends `ok`; only the step fails.
Two rules cause it: the 8 sweeps are too few, and the step undoes "touches" the validator allows. The validator exempts a touch, though not a
proper crossing or a collinear overlap, when two of the four ends round to the SAME grid point. The step exempts only a shared node index, so it moves
nodes needlessly.

| step | lost of the 7 `regstar` | lost of the 271 `conv` |
|---|---|---|
| prototype | 7 | 0 |
| 64 sweeps (`skeleton-rf-r64`) | 3 | 0 |
| the validator's own exemption, 8 sweeps (`skeleton-rf-same`) | 3 | 1 |
| both (`skeleton-rf-same64`) | **1** | 1 (#19642) |

`r64` and `same64` fail on different faces. Trying both would leave one face of the 278: regstar-1#2456, whose sharpest corner is 3.2°,
below the arena's bound. All ten graphs these two variants rescue among the seven agree with my 60-digit skeleton. A larger clearing distance (2 or
3 mm, or growing by sweep) did not do better.

**Required.** Raise the sweeps to 64 at least; either try both touch rules or show a better one; add `regstar` to LINE 3 (5); pin the two faces above
(rings: `probe-rf/regstar.lost.jsonl`). Correct README §5's bullet and §7's LIMIT, and LINE 3 (5)'s exemption, which would otherwise let a
builder misfile such a face. One is still lost with 64 sweeps on about 27 000 faces of seed 9, so the text must not promise zero.

## Should change

2. **"Share no end" does not say what an end is.** The prototype compares node indices; the validator compares grid points. A builder who
   reads the validator, as the text tells him to, writes the other rule and gets other outcomes (conv-2#19642 is lost under it, and that is
   a pin). State the rule chosen, and the exemption.
3. **Ties are not specified.** The prototype takes the first of least travel in the order: the later segment's two ends, then the earlier
   segment's two (`[c, d, a, b]`). Say so, since the pins are digests.
4. **The grid's orientation must be exact.** The step uses plain doubles; the validator falls to BigInt above 2^26 grid units (67 km). The
   lattice allows about 168 km, so on such a face the step can read a touch the validator does not, or miss one. I did not
   build such a face. Say "the validator's exact orientation". This also removes "+ − × ÷ √ only" as an ambiguity there.
5. **Validated graphs can still cross in plain doubles.** The checker's `independent()` fails on 1 of 662 rescued `conv20` faces and 8 of 3 822 rescued
   `regstar` faces, crossings 0.5 to 1.07 cm from the arcs' ends. In the five I opened the engine's own graph is clean; in four the coalesced graph
   crosses before the step. This is Q197 (d)'s class, already ruled the validator's millimetre, but the round now returns new cases of it.
   Say so in the README, and keep LINE 2 pin (i)'s independent reading to the twenty fixtures, where it holds.
6. **The proposed §3.8 sentence is sound but over-states.** "The crossing is undone" is a try, not a promise, and "8" is a number finding 1 changes.
   Suggested: "… the crossing is undone where it can be, by moving the nearest interior node back across, to 1.5 mm, in a bounded number of sweeps;
   no arc or face changes, and the validator, unchanged, judges the result, so no node ends more than 1 cm from the offset lines of its
   faces." What it admits is a right skeleton in everything I compared.

## Notes

7. **The furthest move is 0.95 cm** (`mv.mjs`, a `regstar` face), not README §4's 0.88 cm. None of about 8 000 stepped faces moved a node over 1 cm.
8. **The prototype's comment** on `EPS_FINE` still says "some fifty units"; the spec's 27 is right. evidence/prototype.diff is a reading aid, so correct it.
9. **conv20 reaches 0.60 of the work law**, under the author's 0.65.

## Tried, and not refuted

- **The pins and mutants** (`probe-rf/pins2.mjs`, 24 faces). The head loses all 24, the prototype none. `eps` loses the three rivers and 285~1.29;
  `near` 285~1.29 and conv-2#4008; `noclear` the twenty small faces; `half` the three named and conv-2#16876; `far` 18; `ownside` three `conv`
  faces; `rawonly` conv-2#16876; `mergedonly` conv-2#19642. `rounds.mjs` confirms #17880 for one sweep and #12776 for the unscaled division. The step in an
  earlier reading turns golden.test.ts's corpus 1144 and 1840 red. `fold` dies only when the reading is run directly, as the spec says (author's log).
- **The hand graphs of pin (ii)** (`probe-rf/hand.mjs`) behave as written, the 0.8 cm arc and the input vertex included; `ownside` and `unscaled` give other results.
- **Shared-end overlaps.** The step skips two arcs from one node that lie on one grid line. In about 8 000 stepped faces no try failed on such a pair.
- **Wrong skeletons.** None in some 4 100 newly rescued faces (`regstar`, `convisl`, `conv20`, `conv2`) against my 60-digit skeleton; worst difference 1.83 cm.
- **Other new families, 0 lost:** near-regular polygons, rings with a concentric or shifted hole, islands inside converging notches, 8 to 20 converging
  notches. `conv2` (two such shapes joined by a channel) loses one ring that passes 0.5 mm from itself, the true millimetre limit.
- **The two faces README names as left.** I measured multi2-42#3479: its vertex passes 0.99 mm from its own edge. The log gives 0.8 mm for the `conv` one.
- **Nothing the head validates moved** in any of these runs.
- **Section 6 (c) holds.** No file of `packages/{site,layout,model,tables}/src` calls the skeleton or the medial axis; the kernel exposes it
  on its façade only; testkit and the bench call it.
- **Numbers checked:** 9 + 6 + 43 + 44 = 102 rivers, the seed lists, the mutant counts against the logs, one `conv` face in 18. I did not re-run the river
  census, §6 (a) and (b), or the other test trees.
