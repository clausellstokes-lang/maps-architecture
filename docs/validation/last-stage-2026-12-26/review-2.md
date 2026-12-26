# Second review of the draft order M0-c-04 S8 (five lines) — stopped early

Base bd6f6f76, the prototype as it lay in `cb1-wt`; my tree is `/home/user/maps-scratch/ref8-wt`. The work was paused before the test files of s5ab were run, so the list of reds you asked for does not exist yet.

## Confirmed by a run

**1. LINE 5: dropping the vertices from `cand` also unmarks the ground beside a standing road's end.** `forkStarts` takes `beside`, the nodes beside the standing main roads, from `outsideSourceOf`, and that is made from `cand`. Without the vertices of the last 60 m, frame nodes beside a road's own exit count as free, and a later fork may be led there. I laid 19 made flat towns, `growth/` with and without LINE 5 alone (S1, S3, S4, then S5a and S5b). In all 18 that had such nodes the number of rim nodes marked beside fell, for example 75 to 43 (900 ha, 220 walled, seed 1) and 38 to 19 (240 ha, 90 walled, seed 3).
Two effects: 240/90 seed 3 moves although no road of it starts within 60 m of the edge, and `way:12` now ends 99 m from another road's end; on 900/220 seed 2 `way:16` ends 85 m from another, 123 m before. The first is a failing line by the session's own text.
*Tried, on eight of the 19:* the vertices stay in `cand`; they are left out in `addSources` (both maps) and in `mayStop`, and `beside` is read from a map of all of them. The rim nodes beside are then as on the base, 240/90 seed 3 does not move, `way:16` is back at 123 m, and no road starts at the edge.
*Text:* "Such a vertex is no start and no end; it still marks the ground beside its road (`forkStarts`' `beside`), which is as on the base." *Pin:* 240 ha, 90 walled, two walls, seed 3: unmoved. *Mutant:* the vertices left out of `beside` too.

**2. LINE 5: a town that fills its frame loses roads.** At 240 ha with 220 walled, seed 2 goes from 2 later roads to 0 and seed 3 from 6 to 4 (the last stage's two); all roads they lose are of a stage whose standing roads have no vertex farther in outside its edge. Seed 1 loses none, but there and on seeds 2 and 3 the picks themselves change, for `spawnPrimaries` reads `innerReach` and `outsideReach`, which are made from the same sources. So "A pick that then finds no place is asked as today for its other places" is not what happens. The cure of change 1 does not bring these roads back. The other 15 towns keep their number.
*Text, one of two, for the session to choose:* (a) "A stage whose standing roads have no other vertex outside its edge lays no road there; it is told in `short`. Known: flat, 240 ha, 220 walled, seeds 2 and 3"; or (b) "a road with no candidate farther in keeps those it has", as `forkStarts` does for its 500 m. I have not run (b); a road may then run along the edge again. In both: "the picks may change, for they are drawn on the ground these places reach."

## Only read

**3. LINE 1, prototype: a town without water is searched twice.** `ledTo` is `dryRims` whenever that is not empty, and `filter` makes a new list, so `ledTo === rims` is false even where every rim node is dry. Where the way out fails, the same search is made again: its rungs stand twice in the report and its work is charged twice. The forks' last resort is asked again too.
*Text:* "Where every node of the frame is dry nothing is asked twice." In code: `dryRims.length > 0 && dryRims.length < rims.length ? dryRims : rims`. *Pin:* a pick on dry ground with no way out: rungs and work as on the base.

**4. No other place makes candidates.** `cand` is filled at two places, `routing` and `take`, and the prototype has both. S17's `starts`, `left`, `sources` and `doors` all read it.

**5. The names of LINES 1, 3 and 4 still stand on this base:** `forkedBy`, `forkTo`, `attemptBy`, `offRoads`, `TOWN_BEYOND_CM`, `planGates` and its three callers. The widths of 290, 300 and 310 m stand in far-bank.test.ts (cases at lines 70, 153 and 185) and later-bank.test.ts (266 and 284). Only span, growth, second-try and later-course.test.ts wrap `tx` or name the gate plan, as far as a search shows.

## Counted, not mine

`edge.py cb0 cb1` on the first 10 towns: runs beside the edge 1 to 0 (flat 22), roads by stage (104, 48, 39), gates (123) and ends at the edge (107) alike; five moved (flat 19, 22, 23, 28, 51).

## Test files run on the prototype

fork-ends.test.ts: 5 passed, 0 failed. fork-foot.test.ts: 1 passed, 0 failed. No other file ran to its end, and none on this base. That the six cases of LINE 4 go red was seen on the older tree (review.md), not here.

## Open for the next reader

- The other 56 test files of s5ab, on the prototype and then the red ones on the base. The script is `/home/user/maps-scratch/ref8-wt/run8.sh` (its output folder is under /tmp and must be set anew); it runs one file at a time with PLAT_FUZZ_RUNS=10 and seed 779804154.
- Whether flat 19, 23, 28 and 51 move by LINE 1, by LINE 5, or by change 1's fault.
- The pins of LINE 5 on relief-60 6 and river 6, and LINE 1's on relief-60 at the test size, seed 11.
- LINES 2 and 3 were not run on this base.
- `ref8-wt` is not the clean prototype: mainRoads.ts there has my switches (`__NOL5`, `__KEEP`, `__FULL`, `__BESIDE`) and a scratch test, `s5ab/zz5.test.ts`. Do not count from it; lay the patch anew.
