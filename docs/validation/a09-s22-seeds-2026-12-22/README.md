# M0-a-09 S22: `derived.test.ts`, bent lanes and slits, seeds 2 and 4 (2026-12-22)

Diagnosis by child EW at the managing seat's request, on private mirrors of the round's tree and of its base
(`base-build-M0-a-09-fix-s22`). `plat/` was not edited. Property: 'bent lanes and slits on the widened family's networks'.

## Result

- **(a) Seeds 2 and 4, full size: the read is right, the test's truth is wrong. No lawful input is read wrongly.** Both reds
  come from one network each, in which a way's return leg was laid onto its outgoing leg. The oracle was given the two legs
  as placed, not the route the arena stores.
- **(b) Seed 4, 1 000 runs: a power bar of one run.** The draw makes no plant at all, so `planted.beyond > 0` cannot hold.
- **Neither is new in S22.** The base shows the same reds (see "The base" for what was run there).

## (a) The complete lists

The test prints at most 10 failures; each draw has 6, so the lists below are complete.

| draw | network | failing reads | samples missed | vertex faults |
|---|---|---|---|---|
| seed 4 | one way (`network-seed4.json`) | root 0 | 7 | 5 |
| | | lane:0 child 0 | 2 | 3 |
| | | lane:2 child 0 | 0 | 1 |
| | | lane:2 child 2 | 2 | 2 |
| | | lane:6 child 3 | 2 | 2 |
| | | lane:6 untouched face 0 | 0 | 1 |
| seed 2 | two ways (`network-seed2.json`) | root 0; lane:1, lane:2, lane:10, lane:11 landing face 0; lane:9 child 0 | 7 each | 5 each |

### The smallest network (seed 4): one way, half-width 70, square ends

- Asked and recorded as placed: (0,3749) – (547,1378) – (0,3804), a hairpin whose two ends are 55 cm apart on the frame.
- Stored in the arena: (547,1378) – (0,3749) – (0,3804). The return leg passes 12.1 cm from (0,3749), inside `attractCm`
  (26), so it was routed through that vertex and laid on the outgoing leg. `insertChain` says so: `W_ATTRACTED` at (0,3749),
  `W_STRETCH_SHARED` at (547,1378).
- The stored route is therefore one run with a FREE END at the bend (547,1378), and section 3.7 gives a free end its declared
  end, here square.

Where the two regions part:

- **At the bend (an end).** X's corners (631,1326) and (495,1294) are 98.8 cm from the bend, 70 x sqrt 2: the square end. The
  oracle still sees a turn there and expects a round join of radius 70, so it calls (510,1310) and (610,1330) kerb.
- **Beside the second leg (a strip that is not there).** The oracle buffers the straight line (547,1378) – (0,3804); the arena
  has no such edge. It calls (210,3170), (170,3350), (150,3430), (110,3610) and (90,3690) band; X calls them kerb.
- **At the frame (an end).** X's square end at (0,3804) runs along the frame's direction, corner (70,3874), because the stored
  last edge is (0,3749) – (0,3804). The oracle caps along the unstored leg.

The served construction has the same end at the bend, corners (631,1326) and (495,1294): the two readers agree there.

### Seed 2

The same mechanism in way 1 (half-width 177, round ends): recorded (59,0) – (1083,405) – (0,0), stored (1083,405) – (59,0) –
(0,0). The return leg passes 20.7 cm from (59,0). The regions part beside the unstored leg, first at (0,177) and (24,177). With
round ends the bend itself looks the same either way.

### The proof

The same two networks replayed with one change, the way's truth set to its STORED route: 6 failing reads become 0 on each, with
the same cuts and faces judged (3 cuts, 9 faces; 5 cuts, 22 faces).

### Why the test's filter misses it

`runNetwork` discards 'a chain retracing its route' only when PLACED POINTS repeat. Here no point repeats. `routesTrue` does not
catch it either: it asks whether the stored vertices lie on the placed line (they do), never whether every placed leg is stored.

### Suggested cure (tests only, not applied; the managing seat takes it into a separate round after S22 lands)

Give the oracle the stored route when a chain's stored edges do not cover its placed legs, or discard such a chain under the
existing name. The first keeps the case judged and is the stronger one. Pin both networks as fixed cases. The oracle's arena
form (`walkChain` in `definition.ts`) walks the stored rows, and these two routes have no branch; it was not run here.

### A question this raises, not a red

Where a hairpin collapses onto itself, a BEND of the drawn way becomes an END of the stored one and takes the declared cap: with
square ends the band reaches 99 cm past the bend instead of 70. The read follows the stored route correctly. Whether the
insertion should leave such a way so is a question for the managing seat, not a fault of M0-a-09's read. RULED by the managing seat on 2026-12-22 (vetoable): as
designed, no change; the band is read off the stored run and the two warnings tell the caller.

## (b) Seed 4 at 1 000 runs

10 networks, 8 kept, 42 cuts, 180 faces judged. 19 reads are no-move, and all 19 have an empty comparand, so no plant is made:
`planted.reads` 0, `beyond` 0. `expect(fig.planted.beyond).toBeGreaterThan(0)` (`derived.test.ts:980`) is a fact of the draw, not
of the code. The cure is LINE 8's own: assert it on the fixed draws only (their planted counts are pinned already) and keep the
other planted assertions, which hold at zero reads.

## The base

- Seed 4 at 1 000 runs: red, same cause (`planted.reads` 0; the base's assertion is `planted.reads > 0`, line 948); same counts.
- The two networks of (a) replayed on the base: the same 6 and 6 failing reads, with identical regions and identical faults.
- Seeds 2 and 4 at full size: red with the same two networks and no other. The same 6 and 6 failing reads, regions and faults,
  and the same counts as the tree (seed 4: 91 kept, 434 cuts, 1 786 faces; seed 2: 92 kept, 455 cuts, 1 830 faces).

## Method

One test process at a time, `--maxWorkers=1`. The round's own chain kept running beside it, so no timing here is a measurement.
The seat's logs of the red runs: `s22/L8/q191-full-2`, `q191-full-4`, `q191-1k-4`. Working files, in this container only:
`/home/user/maps-scratch/child-ew`.
