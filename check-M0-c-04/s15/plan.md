# check/M0-c-04-close-s15 — probe plan (written before the author's notes, logs and self-check were opened)

Lane dir D = /home/user/maps-scratch/waves/check-M0-c-04/s15. Sources read whole first: growth/boundary.ts, wallside.ts, clusters.ts,
mainRoads.ts (outsideWall, heldBoundary, mainRoadsStep), the loans' touched parts (proposals.ts growthArea/layGiven/acrossWays,
capacity.ts standInDemand/top-up, prune.ts exitOf, pipeline/base.ts loose).

## What decides each line
* LINE 1..4 "fixed": the required change is in the SOURCE (read), its pins exist and are green at full strength (NEAR), and my own
  mutant of every promise the brief lists dies on those pins (table below). A listed pin with no test = note with the test's full
  text (the addendum: a missing test alone fails no round); a line fails only where the SOURCE differs from the text.
* Gates: install --frozen-lockfile, lint (probe-red quoted), build, NEAR full (tools/session/near.sh over test/growth, test/districts,
  test/pipeline/base), the J812 scan tests at 1000, corepack pnpm scan (0 unreviewed), landed:verify -- flow-7 --item M0-c-04.
  RELATED@1000 is NOT run (addendum (8)).
* Census (J264): my own script, 40 CITY (flat/river/relief-60... the entry's families), 20 at the test size (900 ha frame, 30 ha
  walled, relief-60), 8 a frame at 240/300/400 ha; base and tree on the same seeds; refusals must not rise.
* Addendum (4): what the clusters become in S6/S8 on ten towns (districts a ring, size, blocks) — measured by the census script.
* Addendum (5): the three never-tried rules each need a made case: mutants M5a1/M5a2/M5b/M5c below.

## Mutants (targeted; each = one exact replacement, own mirror, --maxWorkers=1, --bail=1)
FAST set = s5ab/{shares,wallside,clusters,given-lanes,top-up}.test.ts ; TOWN set = FAST + towns-named + towns-flat (+ pipeline/base/table).
L1 (boundary.ts, mainRoads.ts)
 M1a the weight in place of its root (stretch without sqrt)                         FAST
 M1b the weights on the sources' start values (no stretch; start = by weight)        FAST
 M1c the later roads ranked among the old ones (roadOrder ignores `old`)             FAST
 M1c2 the same at the wiring (old = 0 handed by outsideWall)                         TOWN
 M1d the number read by rank and not by place                                        FAST (the made list) + TOWN
 M1e the part of the bare roads not handed on (sum fixed over all ranks)             FAST
 M1f the floor read against the whole town's land                                    TOWN
 M1g the draw taken from the picks' stream                                           TOWN
L2
 M2a the reach read from the road's first node (the plaza end)                       FAST
 M2b the weight in place of its root (suburbReach)                                   FAST
 M2c one reach for all (wiring)                                                      TOWN
 M2d the reach measured along the cost                                               FAST
 M2e the values of the enclosure lost (when reaches are given)                       FAST  (equivalent downstream? judge)
 M2f the cut made after the threshold (wiring: threshold of the uncut field)         TOWN
L3 (wallside.ts, mainRoads.ts, proposals.ts)
 M3a land begun at the patch's start, not the lane's                                 FAST
 M3b the patches' land on top of the share                                           TOWN
 M3c the lane at 20 m                                                                TOWN
 M3d the lane laid after the queue                                                   FAST
 M3e streets seeded on the lane                                                      FAST
 M3f p drawn anew for each stretch                                                   FAST
 M3g the block cut short where a stretch falls out                                   FAST
 M3h the cap dropping from the first                                                 FAST
 M3i the cap read against the whole town (wiring)                                    TOWN
 M3j the patch begun before its gate (10 m, not 30)                                  FAST
 M3k the 60 m asked of the drawn length                                              FAST
L4 (clusters.ts, mainRoads.ts, proposals.ts, prune.ts, capacity.ts, pipeline/base.ts)
 M4a one depth for both sides            M4b second depth over the whole range       FAST
 M4c the cut at the middle always        M4d the shorter side always at the start    FAST
 M4e the lane straight                   M4g rows' numbers by the count that stand   FAST
 M4f the clusters' land on top of the share (no lessCm2 at the re-take)              TOWN
 M4h the gap measured from the gate (onLane: begin = gap, the flank not read)        FAST
 M4i the bounding box of the outline alone                                           FAST
 M4j the ring joined to the outline by a strip along its lane                        TOWN
 M4k1 the seam between a side's two parts left out (landOf without the overlap)      FAST
 M4o  the seam to S6 left out (base.ts hands no `loose`)                             TOWN
 M4l the sides all alike (every side weight 1)                                       FAST
 own: M4n standInDemand without the clusters' land; M4m prune's exit over the outline alone; M4p the top-up without lessCm2   FAST
Never-tried rules (addendum (5))
 M5a1 a lane's bare part not kept 30 m from the given lanes; M5a2 the plots not kept from them; M5b the sharp-corner test out;
 M5c a later road across the lane alone does not take the cluster                    FAST
A survivor on a stated promise that I do not find equivalent is a BLOCKER only if the SOURCE is wrong; if only the pin is missing it
is a note with the test's text (addendum of the managing session).

## Reading probes (no run): the draw is three whole blocks (65, 193, 632) whatever is needed; no table number in code; the three
blocks are drawn before `folded` is read; `from` on StageBoundary.source; `askedCm2` keeps the full figure under lessCm2; record
fields (r, place, rank, weight, land, reach, farthest; p, stretches, patches, dropped+reason, lanes; clusters, fell+reason).

## HAND-OFF (first seat, 2026-12-26): what the second seat does after chain.done
1. `cat summary.txt` (sum.py's text; run `python3 sum.py` again if it is missing: it only reads). Read every `.rc` it names.
2. MUTANTS: every verdict `killed …` = the pin holds. `ERROR` = my replacement broke (fix in mut.py, run that one again in a mirror
   with `python3 mut.py <mirror>/plat mut <id>` after deleting its .verdict). `SURVIVED` = judge it (below). `MIRROR NOT RESTORED` =
   restore that mirror's file from the tree before anything else. A kill whose first red is a load timeout (5 000 ms / a test timeout)
   is run again alone.
   Survivor guide (my reading of the source; a survivor fails the round ONLY if the SOURCE is wrong — a missing pin is a note with the
   test's full text, the addendum):
   * M1e (the sum not taken anew): differs from the rule only where the last road's part is under the floor with the bare parts lost
     and over it with them handed on — 8 roads, r 0.5, floor 3 ha: land between 21.0 and 23.9 ha keeps 3 roads by the rule, 2 by the
     mutant. Pin text if it lives: `expect(roadWeights(8, 0.5, 22 * HA_CM2, 3 * HA_CM2).filter((w) => w > 0).length).toBe(3)`.
   * M2e (the enclosure's values lost with reaches): equivalent in every reader that goes through `stageBoundary` (`unionField` holds
     the enclosure at 0, the top-up's too); only a direct read of the field sees it (shares.test.ts reads `source.T` on the town).
   * M2f, M3b, M3i, M4f, M1c2, M1f, M1g, M2c, M3c, M4o, M4j are WIRING mutants in mainRoads.ts / base.ts: only the towns can see them.
     M4j (the strip) is a design alternative, not a slip: a kill by the bookkeeping pin (rings' area = looseCm2) counts as "the edge stays
     one ring and the rings stand apart" being pinned; if it lives, a note.
   * M3e seeds a proposal on a given lane; M3d lays the lanes after the queue (given-lanes.test.ts).
   * M4k1 = the metre of overlap between a side's two parts; M4o = the rings not handed to S6 (both readings of "the seam left out").
3. CENSUS: `refused (bugs)`, `threw` and `given lanes refused` must be 0 on census-tree and census-s8 for a pass of the census (0 cannot
   have risen; the builder's before-census was 0 of 84). A town refused on the tree and not in census-plain is this round's: a failing
   line, listed with its reason and classed by J290. Warnings: read each. Figures go into section 3 of the verdict.
4. NEAR: for each red — `j3b: yes` = the base's; else `plain: failed` with the same words = not this round's shift (name it, hold it
   against the builder's N-117/N-118 and the brief's declared list); `plain: passed` = this round's shift: read the assertion and class
   it (a named town by its numbers / a test of M0-c-05's that reads the edge without the rings or the quota without `looseCm2` -> the
   session's to mend, named with its clause; a broken rule or a property over random towns -> a failing line). `alone: passed` = a
   load flake, a note. The four of pipeline/base/run.test.ts stay red on this base (the brief).
5. Fill the verdict file (replace the first paragraph; every PENDING row), append the notes section from notes-draft.md (N-120 on; drop
   or add rows as the chain says) to plat/docs/build/checks/M0-c-04-notes.md, append cleanroom-row.txt to plat/CLEAN-ROOM.md (check that
   L-1431 is still free; add what the second seat read), then in plat/:
   `corepack pnpm landed -- check-M0-c-04-s15 --lane check/M0-c-04-close-s15 --wave flow-7 --owns plat/docs/build/checks/M0-c-04-s15.md`
   `corepack pnpm landed -- check-M0-c-04-notes --lane check/M0-c-04-close-s15 --wave flow-7 --owns plat/docs/build/checks/M0-c-04-notes.md`
   (the record check-M0-c-04-notes owns that one file today), run `corepack pnpm scan` once more (0 unreviewed: reword own text),
   delete the mirrors' node_modules (m1, m2, m3, P), write the LANDED line, return the structured result.
6. Findings to say at once (none changes what the next round reads; the builder's line of 01:38 holds): N-123 (flat CITY 9's row),
   N-124 (two districts a ring with a road through it), N-125 (M0-c-05's s5cd tests), N-120 (free face).
