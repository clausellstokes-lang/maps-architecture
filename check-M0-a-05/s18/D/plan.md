# check/M0-a-05-close-s18 — probe plan (written 2026-12-23 05:3x, BEFORE reading the author's S18 notes / CHECKPOINT detail / self-check)

Lane scratch: /home/user/maps-scratch/waves/check-M0-a-05/s18 (W). Mirrors: W/tree (copy of plat/ as LANDED 05:07),
W/base (the same with kernel/src/insert + test/insert/step3-5 from the spec seat's worktree spec-wt, the probe hooks of
insertChain.ts and fidelity.ts reversed with docs/validation/.../probes/*.diff; byte-identical to the builder's base copy
— two witnesses — up to choices-id tokens in 4 test files, copied). No git run.

Read so far by me: the brief; M0.md s3; the item's entry; W/wit/src.diff (base -> tree of src/insert, whole).

## What the source diff does (my reading)
- insertChain.ts: portRoute/byPorts/portBehind (fifth pass only: gated by ctx.fifth at 3 call sites + the closing segment),
  a SECOND fifth attempt with ports first (ctx.fifth.ports), twisted/viaPorts -> REENTRY refusal inside the pass,
  outsideL0 in kept() (fifth only), r8's anchored reading removed, tryCuts re-reads columns, beyondL0 -> E_LEVEL before pass 5,
  freeSpot split into raysFrom/freeSpots, placeFree moved to stretch.ts.
- snapRound.ts: edgeVerdict (checkEdge non-throwing), clearanceBreach, portSearch, writePorts, subEdgeAt.
- rewalk.ts: outsideDetail (text shared). stretch.ts: placeFree, ChainCtx.fifth optional fields.
- New module-level exports inside insert/ (not index.ts): to check that index.ts / the barrel / API.md are unchanged.

## Mutants (mine; each in its own scratch mirror, 1 worker, its own .rc), the pin expected red
LINE 1 (src): G-OFF (portRoute returns null; no second attempt) -> gates.test.ts / router S15 set;
 G-ALONE (a seat with any need refused) -> ladder pins; G-ONE (needs.length > 1 refused) -> flat-11;
 G-NEAR (seats only within attractCm of the input segment's exact crossing of the host) -> a ladder pin;
 G-NOFREE (aFree/bFree empty) -> Q211, 751, flat-16; G-NOVERT (vertex ports off but the joined ends) -> flat-10;
 G-UNJUDGED (wholeBreach skipped in portRoute) -> a pin's allProblems; also G-UNJ-FID (inFidelity skipped) and
 G-UNJ-L0 (outsideL0 skipped in portRoute) as my own extras; G-EARLY (ctx.fifth gates of byPorts removed) -> per-case diff
 of census seeds vs the tree's logs (a committed case moved) or a pin; G-NOSECOND (my own: the ports-first second attempt off);
 G-TWIST (my own: the twisted refusal off) -> a walk pin red?
LINE 2 (src): LVL-OFF (beyondL0 false) -> the two E_LEVEL pins; LVL-NEAR (distance test dropped) -> the control 20261013/7785.
LINE 3 (test-side certificate.ts): C-SPLIT, C-CONF, C-SHARE, C-ALONE, C-LEAK, C-PAIR, C-RIM — after reading certificate.ts.
LINE 5: S-ANCH/S-PLAIN: the anchored r8 is REMOVED -> my mutant R8-RESTORE (the base's two-reading loop put back) must leave
 the per-case census logs of the tree unchanged (seeds sample) = the declared 'no effect'; I re-read the argument (beyondFifth).
 P5-INSIDE, P5-ENDRULES, P5-NOEXT, DEPTH, FAR2: re-plant each (S14/S15 verdict texts) -> which test goes red; judge
 scan-pin vs behaviour myself.
LINE 6 (test-side fidelity.ts): F-FIRST, F-WIDE; pin (3) counts re-measured on base and tree.
LINE 7: E-TIES-Y; TRYCUTS-CACHED (kernel-tiny pin); (c) read the fixture; MK-2 (rewalk reach 1 cm) or the argument re-read.

## Measures (LINE 4), mine, base -> tree
(a) census: caps.ts's 31 seeds + 20261013, kernel and kernel-tiny, PLAT_FUZZ_CASELOG per-case logs, base and tree;
    per-case diff classified (refused->committed | code changed to E_LEVEL | later chain of a rescued sequence | else FAIL);
    cells vs caps.ts table; no cell rises. (b) N-7 slice + GOLDEN. (c) trio 8611 x 1000 + Q211. (d) router set + six flat
    outlines rungs + CITY roots (probe tests in the mirrors, never in the tree). (e) bands folder + bfuzz six seeds.
(f) stage-fixture work (S16 LINE 12 (f) method) + cost.test.ts. (g) NEAR both projects full strength; RELATED@1000 in
    chunks of 12 over the four changed insert/ sources; undo oracle + door tests; scan tests (J812 grep list) @1000.
Gates: install --frozen-lockfile, lint (probe-red quoted), build, landed:verify -- flow-7 --item M0-a-05 (in the tree).
Checks by reading: API frozen (index.ts, barrel, API.md, api-surface test); no refusal text changed (grep err( texts base vs tree);
no path outside plat/; CLEAN-ROOM row L-0903; choices C-0530; notes section S18; record owns (J826).

## Order: gates quick -> mutants on pins (fast, most likely to fail) -> NEAR -> scan -> RELATED -> census tree -> census base -> rest.

## THE CHAIN (seat 1, 2026-12-23): D/chain.sh -> D/runner.py over D/jobs.tsv (re-entrant; a job with logs/<name>.rc is never re-run)
Order: build.{tree,base}; near.{kernel,tiny} (rc 1: MY mirror artefact, vendor dist missing — superseded by near2.*);
near2.{kernel,tiny}; scan; 36 mut.* (D/mut.py; results D/mut/<NAME>.failed.txt, .diff, .json, census seeds 5501 / -6203
for CONTROL, G-EARLY, S-PLAIN, R8-RESTORE, P5-INSIDE, P5-ENDRULES, P5-NOEXT, DEPTH); pbase.{kernel,tiny} (register/s18-gates.json
on the BASE: refused with refusedOnBase); undo; trio.{tree,base} (8611 x 1000, PLAT_REFUSALS_OUT); bands.{tree,base}
(-906380766 x 1000); bbf.{tree,base}.<6 seeds> (full strength); sound.{bfuzz,fidelity} (PLAT_CERTIFY_COMMITS, my seed
23122026 x 1000); rungs.{tree,base}; work.{q133,s3seeds,held}.{tree,base} (my counter, D/work/*.jsonl);
line6.seed.{tree,base} (1816164111 x 1000) and line6.{tree,base} (the seven reader files at their defaults; both judges);
cwork.{tree,base}.{5101,-6803,7507,5309} (pass-5 / port-route spend on census seeds); root.<run>.<seed>.{tree,base};
poison.tiny, poison.cached (kernel-tiny 5309, the refined poison; with tryCuts' cached form); repin.{bands,q133}
(the declared re-pins of M0-a-09's and M0-e-04's tests rehearsed in W/repin — written by me from the notes' table);
related (D/related.sh: list, chunks of 12, PLAT_FUZZ_SEED=1223181); census.{tree,base}.kernel.<32 seeds>;
walk.<32 seeds> (W/wprobe: walkProblems on every B-FUZZ commit of the tree); census.{tree,base}.kernel-tiny.<32 seeds>.

## WHAT DECIDES WHAT (for the successor seat; read with `python3 D/an.py <part>`)
- near: near2.kernel / near2.tiny rc 0 (466/466 each expected); scan: 32 files — the builder declares ONE red caused by the
  round (M0-a-09 vertexcontact.test.ts 'draw 1525', a behaviour pin of a refusal the declared shift removes; it stands in the
  J812 list only because the file reads a JSON fixture). MY READING (to confirm on the log): LINE 4 (d) governs (another
  item's test that moves is DECLARED, re-pin rehearsed, never edited; the builder cannot edit M0-a-09's file) — a note FOR THE
  SESSION, not a failing line, provided (i) scan's only red is that test, (ii) bands.base has it green, (iii) repin.bands green.
  Any OTHER red of scan the round causes or leaves IS a failing line.
- mut: every mutant KILLED (red beyond CONTROL) or judged equivalent BY ME. Expectations: G-OFF/G-ALONE/G-ONE/G-NEAR/G-NOFREE/
  G-NOVERT/G-UNJUDGED red in gates.test.ts (+ router S15 set); LVL-OFF/LVL-NEAR gates.test.ts LINE 2; C-* certificate.test.ts
  (C-RIM: the builder argues equivalence — judge the argument: convex band, lattice path within 1.5 cm of a lawful arc);
  F-* gates.test.ts LINE 6; E-TIES-Y router 'LINE 7 (a)'; TRYCUTS-CACHED fifthPass 'LINE 7 (b)' scan (a form pin, not the
  kernel-tiny behaviour pin the line asked: note; poison.cached vs poison.tiny shows whether the stale form is observable);
  MK-2 sliver.test.ts; FAR2 reentry 'FAR2 (round S18)'; P5-INSIDE / P5-ENDRULES / DEPTH fifthPass scan (form pins; census
  seeds vs CONTROL show whether behaviour moves at all); P5-NOEXT fifthPass (behaviour pin + scan); S-PLAIN and R8-RESTORE:
  the anchored r8 was REMOVED — both must leave every test green AND the two census seeds' per-case logs equal to CONTROL's
  (= 'the two readings were one'); a difference there is a finding against LINE 5's 'no outcome moves'.
  G-EARLY: killed by a test or by its census logs differing from CONTROL's (a committed case moved).
  My extras G-NOSECOND, G-TWIST, G-UNJ-FID, G-UNJ-L0, G-KEPT-L0, P5-NOEXT2: a survivor among them is a NOTE (hardening), not a fail,
  unless it shows a wrong commit.
- pbase: every register case refused on the base with its refusedOnBase (16 + 1 cut), both projects.
- census: UNEXPLAINED must be 0; no cell rises; unclassed 0; kernel counted 196 -> 112 (builder) and caps.ts's rows equal
  the 'tree row' lines; moved-cases.tsv / residual-cases.tsv equal my sets; n7 lines unchanged (inside the per-case diff).
- walk: a walk problem on a case the round MOVED (refused -> committed, or a later chain) is examined: a non-simple run
  committed through the gate route on a census case would be a wrong result on an honest input (blocker) unless it is the
  base's own declared residual form (notBuilt #3 (1')/(2)) on a later chain.
- trio: 83 -> 27 lines (builder), no new line; bands: Q152's six on both sides, hardening 'Q58's partner' and vertexcontact
  'draw 1525' green -> red (declared), nothing else; bbf: REFUSAL lines fall, seed 3 tree red 'expected 2 to be <= 1' (declared,
  M0-a-09's own refusal the base's hid — FOR THE SESSION); sound: 0 cuts on commits; work: no new E_WORK_LIMIT; rungs: 310,
  751, flat 3, 8, 10, 11, 16 buffer -> overlay, the rest unchanged, city-* equal; roots: fusion 1 / 3, integrated 1 / 4 equal,
  310 and 751 move; line6: no verdict changed at the defaults, exactly one at the seed; related: every red classified
  (declared head reds / this round's four declared / mirror artefacts), anything else re-run alone at the seed on tree and base.
- THEN: the verdict in plat/docs/build/checks/M0-a-05-s18.md (rows filled), notes rows 'Closing check of S18' appended to
  checks/M0-a-05-notes.md, CLEAN-ROOM row (next free L-), `corepack pnpm landed -- check-M0-a-05-s18 --lane check/M0-a-05-close-s18
  --wave flow-7 --owns plat/docs/build/checks/M0-a-05-s18.md` and `corepack pnpm landed -- check-M0-a-05-notes --lane
  check/M0-a-05-close-s18 --wave flow-7 --owns plat/docs/build/checks/M0-a-05-notes.md` (that record owns the notes file alone),
  lint once more, LANDED line, delete the mirrors' node_modules (W/{tree,base,m0,m1,m2,pbase,ptree,wprobe,poison,poison2,repin}).

## NOTES ALREADY FOUND BY READING (seat 1) — none a blocker as read
- N1 (M4): portSearch's `ports.sort` ties two seats at ONE lattice point on two hosts (runs < 1.42 cm apart) on the index
  query's order (a slot order, §3.3's 'never on a slot'): contrived; add the host's canonical key to the sort.
- N2 (session): two pins of s18-gates.json are not census-final 'YES' rows (-6803 constructive 1466, OPEN optional; 20261013
  mandatory 7785 way:b1, OPEN form (1') — LINE 2's own control, which the line expects LINE 1 to land); a form-(1') row commits
  through the gate route, judged whole and walk-simple: J838 (3) ruled the ten STAY OPEN / not certified, it did not forbid a commit.
- N3 (session): LINE 3's C-LEAK is pinned on an OPEN refusal it changes, not on a committed pin as the line asked: the
  builder found no commit that needs the leak join (the rule only widens: the safe side).
- N4 (session): P5-ENDRULES, DEPTH and LINE 7 (b)'s stale form are held by source scans (form pins), not by the behaviour
  fixtures the lines sketched; the builder's searches found no chain that separates them.
- N5 (session): the builder's third seat ran one read-only `git status --short` (its own process note): against the
  working rule, nothing written, no forbidden path opened by it as far as its row says.
- N6 (M0-a-09, session): bbf seed 3 red on the tree at full strength (its own corridorUnion refusals 1 -> 2 over a cap of 1).

## SEAT 1's RESULTS SO FAR (2026-12-23 05:5x) — also in the verdict draft plat/docs/build/checks/M0-a-05-s18.md
- gates in the tree: install 0, lint 0 (probe-red ok quoted), build 0, landed:verify M0-a-05 ok, build-M0-a-05-notes ok.
- near2.kernel 466/466 (seed -240215088), near2.tiny 466/466; scan 511/512 (the one red: M0-a-09 vertexcontact 'draw 1525', declared).
- mutants read: G-OFF 30, G-ALONE 12, G-ONE 3, G-NEAR 7, G-NOFREE 23, G-NOVERT 9, G-UNJUDGED 1, LVL-OFF 4, LVL-NEAR 7, C-SPLIT 6,
  C-CONF 1, C-SHARE 1, C-ALONE 1, C-PAIR 2 (T1 + 5501/mandatory/3455: committed pins), C-LEAK 1 (the 'leaves open' pin), F-FIRST 1,
  F-WIDE 1, E-TIES-Y 2+2, TRYCUTS-CACHED 2+2 (the scan), MK-2 1, FAR2 2, G-NOSECOND 9, G-TWIST 1 — all KILLED;
  C-RIM survives (judged sound-equivalent, the argument in the verdict draft §6);
  G-UNJ-FID (MINE: portRoute without its inFidelity judge) SURVIVES 466/466 — my reading: the judge is implied by the search's
  own geometry (every gate within the bound of the input segment, the ends within the bound of their input points, arcs
  straight inside a convex band => (A) and the coverage half hold by construction), a redundant safety judge with no pin of
  its own: a NOTE (M4: either a pin or a comment that the judge is belt and braces), not a fail.
- still to read: G-UNJ-L0, G-KEPT-L0, P5-NOEXT2, CONTROL, G-EARLY, S-PLAIN, R8-RESTORE, P5-INSIDE, P5-ENDRULES, P5-NOEXT, DEPTH and
  everything after the mutants.
- AFTER A CONTAINER RESTART: `bash D/relaunch.sh` (removes the mutant slots' stale locks, starts chain.sh again; finished jobs skipped).
