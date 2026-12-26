## Closing check of hardening round S15 (lane `check/M0-c-04-close-s15`, 2026-12-26)   [DRAFT of the first seat — the second seat fills PENDING, adds survivors, then appends this section to plat/docs/build/checks/M0-c-04-notes.md]

Verdict PENDING (`checks/M0-c-04-s15.md`). The rows after it are notes, none a blocker, each with its handling. The lane's evidence is
in the verdict file's tables; its scratch (`/home/user/maps-scratch/waves/check-M0-c-04/s15/`) is not under `plat/`.

120. **N-120 LINE 3's record has no `free face` of a patch.** The entry: "the stage's report names p, the stretches, each patch (gate, side,
    length, depth, land, free face), the dropped ones with the reason, and the lanes' lengths". `WallRow` (wallside.ts 72 – 85) has `stretch`,
    `gate`, `side`, `fromCm`, `lengthCm`, `depthCm`, `landCm2`, `laneCm`, `dropped`; `RowsReport.stretches` has each stretch's whole length. How much
    of the face was free and good where the row was laid (what the 60 m is asked of) is computed (`end − begin` against `limit`) and not kept.
    Nothing reads it: the towns' pin of the bare half of the free face measures the face itself. HANDLING: one more field of `WallRow`
    (`freeCm`, the free good face from the row's beginning to where it ended or met its limit) in the item's next round that opens wallside.ts
    (S20); additive, no shift. Not a blocker: no reader, no wrong result.
121. **N-121 LINE 2's reach is read from where the road leaves the ENCLOSURE, which is the rule; the ten towns' 1 225 m holds there.** The entry's
    pin says "from the nearest gate"; `towns-named.test.ts` reads it from the roads' first nodes outside the enclosure (`gateNodes`), and the builder
    (N-111) tells that from the wall's own gate it is up to 1 261 m, the enclosure's edge standing up to 60 m off the wall. The source follows
    the entry's own definition of the SOURCE. HANDLING: the design's sentence (design-sentences.json) should say "from where its road leaves the
    walled town's edge", or name the up to 60 m; the session's, when it lays the sentences. PLAUSIBLE (read, not re-measured).
122. **N-122 the made town's fourth road ends at 812 m at 320 ha asked, not at 200 (the builder's N-111): so it must be.** Uncapped, a road's reach
    goes with the root of its weight: the fourth's is 0.354 of the first's. At the land where the third just reaches its 900 m (the first's
    uncapped reach 1 800 m) the fourth stands at 637 m; it comes to 812 m only where the first would stand 2 297 m out. The entry's figure for
    the fourth at 200 ha was the session's reading and cannot hold with its own weights; the test asks each road at the land where it holds
    (`shares.test.ts`, 200 ha for three, 320 ha for the fourth). No change asked.
123. **N-123 SAID AT ONCE — one row of plots is no district's: flat CITY 9's third (65 m), the builder's N-112.** The entry's pin "every row of
    plots of flat CITY 4, 9 and 10 in a district" holds for every row but this one, and `towns-case.ts` pins it as it is (`['way:19']`). The cause
    is M0-e-04's (`meetsWall` asks 20 m of width of ground that touches the wall's line for a few metres beside the gate); rule (1) of a
    hardening round: reported, not built. The lane stands and fronts 2 900 m² of bare ground: seen on the map as a lane with nothing on it.
    HANDLING: M0-e-04's next round (`meetsWall` by a shared length), with this town as its pin; then the exception in `towns-case.ts` goes.
124. **N-124 what a ring is in S6 and S8 (the addendum's (4)).** PENDING census-tree / census-s8 (summary.txt: districts a ring, two-district rings
    under 2 ha, blocks a cluster district). The builder's N-114: a ring with a main road through it and plots on both hands is two districts
    (135 of 135), any other one. Seen on the map: no (a road through a hamlet). HANDLING: M0-e-04's, if one is wanted (a merge across a street
    within a ring); M0-e-06's samples do not reach the rings (named).
125. **N-125 NEAR's reds beyond the base's list.** PENDING summary.txt (NEAR REDS). To be classed one by one: on the base's list; a test of
    M0-c-05's `s5cd` that reads the edge without the rings or the quota without the clusters' land (the session's to mend on the chain's last
    tree: `capacity` ×4, `edge` ×2, `prune`, `rim` in the builder's run); or a broken rule (a failing line).
126. **N-126 no base tree on this machine.** PENDING — say what was read in its place (the tree's census count; the plain mirror `P`; reds-j3b.txt).
