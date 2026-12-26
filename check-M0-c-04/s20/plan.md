# check/M0-c-04-close-s20 — probe plan (written BEFORE the author's notes, mutant table or logs were read)

Read so far: the brief; M0.md s3; the diff of the five sources against /home/user/maps-scratch/s20-base/plat (the builder's
pristine copy of the base; no git here, so its pristineness rests on the diff being confined to the round's files).

## Gates (tree)
install --frozen-lockfile; lint (probe-red quoted); build; scan (0 unreviewed); landed:verify -- flow-7 --item for M0-c-04 and
the loan records (M0-x-04, M0-e-04, M0-x-06, M0-c-05), build-M0-c-04-notes; NEAR at full strength by tools/session/near.sh
(growth/s5ab, pipeline/base, districts/outline-towns.test.ts, testkit edge/ep01-s6-s8 + repins); the scan tests of
packages/layout/test/growth at PLAT_FUZZ_RUNS=1000 (J812). RELATED@1000 is not run (addendum (3)).

## Census (rule 4), my own script, base and tree
flat 1-12, river 1-45, relief-60 1-20, relief-60 coarse 1-12, relief-3000 1,3,11,16,79 at CITY by S1..S6, river 1-24 at 30 ha /
6 ha walled. Per town: refused (stage, code), later roads laid / left out, water gates of the last wall split, open land inside
the last wall, far-bank land, parts of the selection, roads at the wall's foot (<60 m from the last wall, >80 m from a gate),
walled stages' digest (no wall, no gate moves). One record per town, resumable.

## Mutants (each in my mirror; reason = the promise it attacks)
LINE 1  M1a field on the plain lattice (heldBoundary ground = state.field)
        M1b rows on the plain lattice alone (wallRows lattice = state.slice.lattice)
        M1c growing on over the plain lattice (capacityStep; capacity.ts is M0-c-05's: mutant only, never an edit)
        M1d pocket of quay and river filled (quay nodes no rim / wet nodes no rim)
LINE 2  M2a exchange after the roads have fallen out (swap after the weights are given)
        M2b moved to the first place
        M2c the roads between moved up by one (splice)
        M2d asked on the plain lattice
        M2e (mine) the LAST road that leads over asked, not the first
LINE 3  M3a union left out      M3b first wall's line for the last's      M3c ring made again where the edge holds the wall
        M3d water beside a crossed chord kept      M3e vertex on the chord kept      M3f regionRing: the ring as it stands
        M3g (mine) the dry nodes' guard dropped      M3h (mine) water gates always from S3's commit
        M3i (mine) a pocket between the two lines left out (holes of the union kept as land lost) — if the code can express it
LINE 4  M4a road's nodes closed (rim free)   M4b rim mark kept (not closed)   M4c every quay node opened
        M4d (mine) the long-bridge clause dropped from `over`
        (the far bank's own quay: the source has none — bank.own alone is closed; note, no mutant)
LINE 5  M5a rule (a) out   M5b rule (b) out   M5c rule (c) out   M5d nearest node though beside a road
        M5e ties to the higher node   M5f (mine) the bearing's node refused where beside a road
        M5g (mine) reach asked from every start, not the free ones
A survivor on a stated promise that I do not find equivalent is a blocker only if the SOURCE fails the line; a missing test alone
is written into the notes as the wanted test's text (addendum).

## Reading by hand
townOutline (a)-(e) against the line; landLeftUnder reads the same ring; EP-01/S6/zero-area: the line asked for a restated
REFUSED pin, to be checked against what the code does at 1 000 seeds; ruling (x) relief-60 6 and 10 lanes; rulings (i)-(ix)
present in the notes; functions' promises (viii); choices C-0920; CLEAN-ROOM L-1520; owns/loans of every touched file.

## HAND-OFF (04:25Z) — what stands, what the chain decides, what the fresh seat does

DONE AND CONFIRMED (logs in this folder): install.rc 0, lint.rc 0 (probe-red lines in lint.log 1-13), build.rc 0, scan.rc 0
("121 allowed, 0 unreviewed"), verify-M0-{c-04,x-04,e-04,x-06,c-05}.log "ok (1 record)" each. Source read whole against the five
lines (diff against the base copy): every required change is in the source as the line words it (verdict draft, table 1).
Trial of the census on river 31 and bend 2 (try-base/, try-tree/): order [1,2,3,0,4] -> [1,0,3,2,4], far bank 6.22 -> 36.86 ha,
wall land outside the perimeter 1.83 -> 0 ha, bend 2 water gates split 1 of 2 -> 0, walled digests equal.
A SLIP OF MINE, told: a here-document inside a here-document ended early at 04:09 and ran near.sh with empty arguments from the
repository root: it wrote three files there (seed, files, jobs.tsv; no test ran), which I removed at once by their literal paths.
Nothing else outside this folder and the lane log was written. No mutant was in a mirror at that time.

THE CHAIN (chain.sh, pid in chain.pid; re-entrant, every step has its .rc):
 1  near.rc / near.log / near/         NEAR full strength in the tree, seed in near/seed (443201013). 63 files.
 1b near-base.rc / near-base/          the red FILES of 1 on my base copy (base/), same seed: a red test that is red there with the
                                       same words is the base's, not the round's. A red file the base has not (the round's new
                                       tests) cannot be replayed: any red in one is the round's.
 2  scantests.rc/.json  2b scantests-base.rc/.json   J812's scan tests (growth, siting, pipeline, districts) at 1 000, tree and base.
 3  mutants.rc, mutants.tsv, mut/<id>.{rc,a.rc,b.rc,a.json,b.json,a.log,b.log}   31 mutants (mut.py list); 1 = killed.
 4  census-tree.rc, census-base.rc     125 records each; read them with: python3 csum.py
 5  districts.rc / districts/  5b districts-base   M0-e-04's folder whole at 1 000, and its red files on the base.
 6  ep-{tree-zero-area,tree-self-touching,base-zero-area}.{rc,log,json,runs}; mirrors-clean.txt must be EMPTY (else step 6 did not run).

AFTER THE CHAIN (the fresh seat, in this order):
 a. cat *.rc; tail near.log (the 'near rc=' line and every '  red:'); python3 mutsum.py (or mutants.tsv); python3 csum.py.
 b. NEAR reds: the builder's N-189 names 21 base reds (held 4, held-coarse 4, later-course, later-towns' flat 240 ha, run.test 6,
    towns-relief-60 3, repins bridge x frame at 22 and 3418200249). Judge each of MINE by near-base (same title red there?), then by
    the lists the round may open (docs/validation/ribbon-switch-2026-12-25/reds-j3d.txt, reds-j3c.txt), then the head's declared
    reds in the brief (Q229's 5 000 ms test growth.test 'on a bent arterial' is s5cd, not here). A red that is in a file of the
    round's own (far-bank*, wall-foot*, outline*, outline-towns) or that the base has green is run again ALONE at one worker and
    the same seed (PLAT_FUZZ_SEED=443201013) before it is judged; still red -> a failing line (gate).
 c. Mutants: every KILLED row: read its first red test (mutants.tsv, 4th column): it must be a test of the promise, not a file
    that did not load. A SURVIVOR: judge equivalence yourself. Known beforehand: M2e (the last road that leads over) needs a
    town with two roads over a bounding river: if no test has one, that is a wanted test (notes row), not a source fail — the
    source asks the first (`findIndex`), as the line words it. M4d, M5f, M5g, M5h, M3g, M3h, M3i are mine too: same rule; the
    ones the BRIEF names (M1a-d, M2a-d, M3a-f, M4a-c, M5a-e) must be killed, or the survivor is a blocker unless equivalent.
    Mirrors m0..m2: mutq.sh restores after each mutant; mirrors-clean.txt (step 6) is the proof; say so.
 d. Census (rule 4): refused in the tree and not on the base must be []; later roads left out not rising; walled stages moved
    must be []; water gates split tree 0; land inside the wall outside the perimeter tree 0 (line asks under 0.05 ha on river 31
    and relief-60 13); parts over 1 000 m2 tree none (ruling (i): far banks beyond 270-300 m rivers stay apart, reported);
    foot under 60 m: only FORKED roads may remain (ruling (iv): river 23's at 48 m, flag 'f'); chosen dry nodes outside the
    stage's edge: the builder names relief-60 1 (one node, 0.05 ha) — a notes row if I see it too.
 e. EP-01/S6: ep-tree-zero-area.rc 0 and ep-tree-self-touching.rc 0 at 1 000 seeds = no refusal (the cell allows none since the
    pin was retired); count the handlings in ep-*.runs; base-zero-area for the count before.
 f. towns-relief-60 6 and 10 (ruling (x)): compare the figures in near/ and near-base/ logs (15.16 and 4.83 cm on both = the
    base's, not the round's); cause read by me: wallside.ts faceLine is a mitred offset, a lane's end near a corner lies farther
    than 1 660 cm from the wall, the bar (towns-case.ts:60) asks the distance from the WALL: PLAUSIBLE, S15's bar, not widened.
 g. Finish the verdict file plat/docs/build/checks/M0-c-04-s20.md (every PENDING row), append my notes rows N-193.. to
    checks/M0-c-04-notes.md under a heading 'Closing check S20 (lane check/M0-c-04-close-s20)', CLEAN-ROOM row L-1521,
    then: corepack pnpm scan (0 unreviewed), and the records — read the `owns` of docs/build/landed/check-M0-c-04-notes.json
    FIRST and re-land with every path it owns (J826):
      corepack pnpm landed -- check-M0-c-04-s20 --lane check/M0-c-04-close-s20 --wave flow-7 --owns plat/docs/build/checks/M0-c-04-s20.md
      corepack pnpm landed -- check-M0-c-04-notes --lane check/M0-c-04-close-s20 --wave flow-7 --owns <all its paths>
    then delete the mirrors' node_modules (literal paths m0, m1, m2, base), LANDED line, structured result.
NOTES ROWS ALREADY OWED (mine, whatever the chain says):
 N-193 the builder's CLEAN-ROOM row L-1520 says the names of the sub-folder `reading-s20` of docs/validation/ribbon-switch-2026-12-25/
       were listed: J871 allows the folder's names; a sub-folder's is a question for the managing seat (no file opened; no failing line).
 N-194 the builder's slip `git -C / status` (N-192, told by itself): against the round's rule, no output used: for the session.
 N-195 LINE 3 (f) as worded expected EP-01/S6/zero-area to stay a refusal with new words; the source absorbs it (the union drops the
       antenna) and the pin is retired: the code shows the line's reading wrong there, said in N-183 and C-0920 (3); by N-58 an
       unlawful input, REPAIR, deterministic. Where the edge holds the whole wall no union is made and an antenna would pass to
       settlementPerimeter, which refuses it by name as before (M0-e-04's ribbon.test.ts): fail-safe. Confirm with step e.
 N-196 townOutline's (a) 'byte for byte' and (c) meet where an edge that holds the whole wall has a vertex on a chord: `bare`
       takes it out also then (c wins); contrived; M4.
 N-197 a kernel refusal of townOutline's booleans other than 'empty' is handed on as S6's refusal by name: a typed, visible
       outcome on our own intermediate; none in 125 towns (confirm with the census); MAKE-IT-SUCCEED if one is ever met.
