
## Hardening round S8 (lane `build/M0-e-04-fix-s8`, 2026-12-25 and 26): the land outside the last wall (LINES 1 and 2; Q217's wards, J879 (3)); Q305 counted

The session's hardening round S8 of the item, a leg of the merged round on M0-c-04 S10's tree, with a loan from M0-x-04 of
`pipeline/base.ts` and `test/pipeline/base/run.test.ts`. Choices row **C-0791**, CLEAN-ROOM row L-1331. Scratch:
`/home/user/maps-scratch/waves/build-e04s8/` (`probe/six.mts`, S1 to S6 of one town and what S6 made of it, read from the arena;
`probe/mut.py`; `census-final`, `census-base`; `near/`, `six/`). The reader's build (`reader-build.diff`, `edits.md`) stayed shut.

| line | outcome | the change | the pins (`ribbon.test.ts` unless named) | mutants, each red |
|---|---|---|---|---|
| 1: the perimeter | fixed | `S6Input.ribbon`: the offset is 0, the ring is the boundary itself | 'the boundary itself …' (no overlay, no buffer), 'the same boundary round no ribbon …'; `ribbon-towns.test.ts` seed 1 (area, open strip, no scrap), the grown ribbon; `q133.test.ts` (eight cities) | 0 for every town; the 50 m kept (made ground, real town); the mark lost in the top-up; the mark not read, or always set (`run.test.ts`); collinear vertices kept |
| 1: a ring that is none | fixed (not in the entry, N-s8-1) | `regionRing`: with no offset an unlawful boundary gives its region's outline or is refused | 'with no offset a boundary that is no simple ring …'; `collinear-chain.test.ts` (testkit) | returned as it is; no region read; one lobe kept; crossing lobes passed |
| 1: loose groups | built | `S6Input.loose`: each ring a closed chain of the hinterland's role; `grow`'s `alone`: no merge across a street there; `landLeftUnder` reads the rings | 'two loose rings …', 'in a loose ring …'; `loose-check.test.ts` | one hull; the rings left out; a street in a ring crossed; `alone` not handed; a ring in the count step; the soft check blind, or asking every ring |
| 1: slivers | fixed | `s6.json` `open.leastM2` 1 000; the parts by `compartments`; their faces the hinterland's in the one `setOwner`, `sideOf`, the tree; `S6Report.leftOpen` | 'a part under 1 000 m² …', 'two districts that meet across such a part …', 'a small part inside the wall …' | no rule; face by face; parts inside too; unowned; no side; the tree across one; claimable still |
| 2: the law inside the last wall | fixed | A, N_d, the band, the floor, the wards' limit and every seed read off the claimable faces inside the last of `walls`; `grow`'s `apart`; `S6Report.apart` | 'LINE 2' (8 cases), 'the districts beside N_d …' (4); `ribbon-towns.test.ts` seeds 1 and 3; `q217.test.ts`'s three towns | seeds over all; A over all; the stop held outside; the strips in the stop; in the count; moved by the count; a district into one; the wards of the whole; the first wall; apart with no wall; apart round no ribbon |
| 2: a feature outside | fixed | a point feature more than 1 m outside the last wall is not handed to the seeder and is named in `seedsDropped`, in the features' order | 'a bridgehead outside …'; the loan's two cases | taken over the wall; one on the line dropped; not named |
| 2: the scrap outside | fixed | `scrap.apartWidthM` 10; 20 at the wall's line; its own outline (`spurCm`) | 'the scraps outside the last wall' (2), 'a row of plots …' (the stage) | 20 m for a row (grower, stage); 10 m at the wall; a setback read as the wall; the lane counted, or counted once; the outline inside too |
| the loan | fixed | `baseS6Input` sets `ribbon` from the last boundary's own word | `run.test.ts` 'flat: S6's input …' | above |

46 mutants, 46 red. A first pass of 41 left four alive (parts inside the wall, a district into an apart one, the lane counted once; the
fourth, one hull, had died of a fault in the mutant), each closed by a pin of its own before the second.

**Decided where the text was silent, or against its letter.**
* *A loose ring's main road.* The text says the two sides of it end as two districts 'for it has no neighbour to go to'. The grower's floor merge does
  cross a street (S7 LINE 1), so they had one: each other. The rule is laid as the pin asks (`alone`). A ribbon's two sides still go together when
  small, as in the trial (three strips, three districts).
* *A bridgehead beside the wall.* 'Finds no face' holds only for one farther than 100 m from the walled land: the seeder takes the nearest face,
  and with the inside faces alone that lies across the wall. So a point outside the wall is not handed over. On the line it is.
* *A scrap in a loose ring* is one like any other: 'no apart district is under 1 000 m²' rules over 'every face in one is claimable'.
* *`ribbon` with no line in `walls`:* LINE 1 holds, LINE 2 and the scraps' rule do not (there is no last wall).
* The soft check's rings are pinned through S6's stage wrapped, for the base hands none over yet and its exports are frozen.

**N-s8-1 With no offset nothing checked the ring.** The offset's rungs refuse a ring that is no sum; an offset of 0 returned whatever S5 gave. M0-x-06's planted
rings (`collinear-chain.test.ts`, red on the base for its seeds' numbers) showed it: the ring given twice came back twice, a spike as a spike, where the base
committed the first and refused the second. Now the outcomes are the base's, kind by kind, on seeds 1165799859, 2191303060, 2708765650 and
3009257304: collinear, self-touching and coincident committed, zero-area refused `E_INVARIANT` (UNLAWFUL; REFUSE, as before: no user's door gives S6 a boundary). No lawful boundary
meets it.

**Every other town is byte-identical.** `town` 1 to 60, `cityRun` 1, 2, 4 and `growthRun` 1 to 3 told of no ribbon: every record, the turn log and the
digests of L0 to L2 equal on base and tree, 66 of 66 (`ab-base.txt`, `ab-tree.txt`).

@@CENSUS@@

**What the seam of M0-e-06 meets** (its receipts and report, the session's): `apart` for the two bars; for the containment the faces of `leftOpen` are the
hinterland's inside the perimeter; and N-s8-2's land is the hinterland's outside it.

| id | observation | suggested handling | milestone |
|---|---|---|---|
@@ROWS@@

**Restated tests.** `q217`: N_d inside the last wall, the wards against the median there. `q133`: the apart ones off; the perimeter is the
last stage's own edge on all eight, so no buffer rung stands (253 and 476 before; the captured inputs keep the rungs). Red on the base and mended here: `walls` (a ward's
stage is the first whose edge holds its seat's centroid, and the wall runs up to 38 m beside that edge), `integration`
(river 2 with two walls: it builds a bridge again; over 50 shore edges for 100, for no strip of town runs along the river), `collinear-chain` (the numbers of its
seeds; seed 322 for 103). The loan: `south` seed 5 with today's way ids, `bridge:19/end:0` its ward; river 11's `bridge:16` stands 250 m outside the last wall, so both ends are
named and the town is the same without the bridge; that withholding moves S6 is read on `south` 5.

@@GATES@@
