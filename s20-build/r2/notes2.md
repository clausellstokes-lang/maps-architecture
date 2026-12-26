189. **N-189 the gates and the long runs** (after a hand-over to a waiter; the same machine and tree). install, lint, build 0; `corepack pnpm scan` 0 unreviewed.
    * **The six folders at 10 draws**, seed 779804154: 162 files, 1 842 tests passed, 176 red, before the restatements of N-188 and N-190. 160 of the 176 stand on reds-j3d.txt. Of the other sixteen:
      four are N-188's and two N-190's; **ten are red on the base too, run there alone at that seed, though no list names them**: `s5cd/capacity` three and `s5cd/edge` two (ruling (vii)'s kind: the last stage read without its loose clusters),
      `siting/selection` two (N-190), `towns-relief-60` 6, 10 and 'together' (N-191). Eleven rows of the list are green now: `bend`, nine of `later-bank`, `later-towns`' river 9.
      Nine rows of the list are red with other figures, for their towns' last stage has other roads: `s5cd/` `prune` seed 2, `rim` two, `seeds` three, `trim` three (M0-c-05's; not touched).
    * **NEAR at full strength**, seed 2026122620: 57 files, 509 passed, 23 red. Two were restated (N-190). The other 21 are the base's own: `held` four, `held-coarse` four, `later-course`, `later-towns`' flat town of 240 ha, `run.test` six (on the
      list), `towns-relief-60` three (N-191), and `repins`' bridge × frame at 22 and 3418200249 (no span built: run on the base, red there with the same words).
    * **The census on the final source** is the one of N-180 to N-185 town by town (125 towns: refused, warnings, roads, last stages by digest). After the last edit of `outsideWall` (N-190) the last stages of 124 towns were made once more: the same digests.
190. **N-190 four more tests restated, two mutants each way.** Mutants in a second scratch copy, all red: S5d's top-up over the stage's own field; over that field with T's numbers alone; LINE 5's rule (c) left out; the edge handed to S6 as it stands.
    * `s5ab/growth` 'a wall across every course' (LINE 5 (c)): its picks lie on closed ground in a stage that has places to fork at, so each fails by `way`. The rules' own word, the obstacle, is asked of the same wall in a stage without such
      places: a new case of `later-roads`.
    * `pipeline/base/run` 'flat: S6's input' (LINE 3): the boundary is the outline (`outlineFaults`), and the edge itself where the stage says it is no ribbon.
    * `s5cd/ribbon` 'any other unwalled stage' (LINE 1; on loan by ruling (vi)): the top-up reads T, its road set and its a, on the lattice the stage was laid on.
    * `siting/selection`'s two source scans found a write to `Field.T` in `outsideWall` (S15's, on the base too): it wrote the field's own copy after making it a field. The copy is written first now, to the same digests. **REPORTED:** both stay red for
      S15's growth/clusters.ts alone (`centre.x += …`, `centre.y += …`: a sum made in an object of a point's shape, no lattice point moved), which is not this round's.
    * What the three `later-roads` tests of ruling (ii) still prove, all in a stage without places to fork at: a road of a shut ring leaves outside the edge and never enters the town; one with one passage to its place is unserved
      (`inner`), not laid over itself; a re-draw is measured against the picks still to be laid.
191. **N-191 `towns-relief-60` 6 and 10 (ruling (x)): NO FAULT OF THIS ROUND; the bar is not widened, the test not touched; REPORTED.** The rows and their lanes are the base's, to the centimetre, and so are the figures: 15.16 and 4.83 cm on the base
    too. The outline has no part in it: the test reads S5's lanes, and S5's records keep the edge. The cause is the bar's own measure. A lane runs on the FACE LINE (wallside.ts `faceLine`), the wall's ring with its sides moved out by 16.6 m, whose corners lie on
    the bisector and so farther than 16.6 m from the wall (up to 17.1). These two lanes end within a metre or two of such a corner: way:24's at 16.75 m, 0.7 m from the face's corner over the wall's vertex 77; way:5's at 16.65 m. The bar asks the end's
    distance from the WALL. A test that asks the lane's own place would read: the end within 3 cm of `faceLine(wall, 1_660)`, and no nearer to the wall than 1 657 cm. It is the managing seat's to lay or not. 'together' falls with the two.
192. **N-192 what the managing seat asked the notes to hold.**
    * (i) Far-bank land beyond a river of 270 to 300 m stays apart: N-184; siting's, queued. (iv) River 23's road at 48 m stands: N-185.
    * (iii) How far from its pick's bearing a road of the last stage ends on the frame, seen from its pick; more than 25 degrees in eight of 124 towns, one road each of 503: river 19 (29.6), relief-60 6 (31.9), 9 (44.9), 11 (26.9), 16 (31.0), 19 (33.1), coarse 6 (31.9), 11 (38.7).
    * (v) River 31: 36 districts before, 33 with the round, 71 and 65 quarters: a declared shift.
    * (viii) **What each changed function now promises.** growth/mainRoads.ts, `attempt` not among them:
      `forkStarts` — the 500 m from the frame are asked road by road: a road with a start so far off keeps those alone, one without keeps all it has.
      `nearestReached` (new) — of the nodes given, the one nearest a node that the open steps lead to from the starts; ties to the lower node; −1 where none is.
      `forked` — leads to `nearestReached` of the frame's nodes beside no road, and the bearing's own node even beside one; null where there is none.
      `take` — a pick on closed ground in a stage with starts is never handed to `attempt`: the try has failed, `invalid`, `way`.
      `nodesOver` (new) — a road's nodes between its last one in the enclosure and the first land on another bank; null where it comes to none.
      `unwalledLattice` — closes the quay and marks bounding rivers as rim as before, but for the nodes `nodesOver` gives of each standing road.
      `outsideWall` — the first road of the order that leads over a bounding river stands second at the latest; the rows' field is a copy written before it is one.
      growth/boundary.ts: `townOutline` (new, with `onChord` and `passesChord`) — one simple ring that holds the edge and the wall's land; the edge itself where it leaves none out; no vertex on a water gate's chord.
      pipeline/base.ts: `growthOutlines` — hands on the last boundary whole, not its outline. `outlineOfTown` (new) — `townOutline` for a ribbon behind a wall, else the edge.
      `baseS6Input` — its `boundary` is that outline, a refusal of it is S6's by name; `stageBoundaries` stay the edges.
      districts/perimeter.ts: `regionRing` — of lobes that meet at points alone the largest, the first of equal ones; all else as before.
    * **A slip, told:** the seat ran `git -C / status` once, against the round's rule. It asks outside the repository, its output was not used, and nothing was written.
