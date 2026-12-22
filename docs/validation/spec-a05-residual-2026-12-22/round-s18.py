import json
D = 'docs/validation/spec-a05-residual-2026-12-22'
rows = ("on the RESIDUAL of notBuilt #2 that round S16 left OPEN IN M0 (J796 R-1; C-0519 (3)) and on the inputs the session queued beside it: the 197 counted refusals of "
        "plat/docs/build/checks/M0-a-05-s16-evidence/residual-cases.tsv, the trio's class-C case (the notes' 'Hardening round S16'), the router set's fourteen inputs (register/s15-routerset.json), the buffer chain of Q211 "
        "(docs/M0-FIX-QUEUE.md: grep '^| Q211 ') and the seven mutants the S15 verdict's table left alive — as the spec seat's exhaustive band search answered them, case by case (" + D + "/README.md, read it WHOLE; "
        "measured/census-table.tsv and measured/set-table.tsv name every case's verdict and evidence; probes/ holds the search).")
this = ("THIS ROUND IS THE RESIDUAL ROUND. WHAT THE SEARCH FOUND, the base of every line: of the 196 kernel refusals 105 are ROUTABLE (46 mandatory, 59 optional: each BUILT with the kernel's raw writers and judged — "
        "fidelityProblems against the original input [], allProblems [], dissolvableProblems [] — 104 of them through the band's own GATES with no relay point), 65 are PROVABLY NOT (17 leave every L0 face by more than the "
        "bound; 48 meet a run of level ≤ n that spans the band and holds no gate: 40 an unsplittable arm of a wedge narrower than minEdge, 8 a conflict pair), 26 are OPEN (neither proven nor built); of the router set 7 are "
        "routable (integrated 310, 751; flat 3, 8, 10, 11, 16), 3 provably not (integrated 999; relief-60 183 default and coarse), 4 open (integrated 73, 243; relief-3000 77; flat 9); Q211's chain and the trio's class-C case "
        "are routable. FIVE rows: LINE 1 is the one router change (a DECLARED shift: refused → committed); LINE 2 is one refusal's ORDER (E_LEVEL first), built only as the session ruled at the binding; LINE 3 is the "
        "certificate, test-side; LINE 4 the measures and the declared shift; LINE 5 the seven surviving mutants. The owns are the item's eight entries (plat/docs/build/M0-work.json: insert/{stretch,crossings,snapRound,wedge,"
        "rewalk,insertChain,index}.ts and test/insert/step3-5/); placement.ts, decimate.ts, attractVertex.ts and splitThrough.ts are M0-a-04's — read, never edited: a change one of them needs is a seam REPORTED. THE SPEC "
        "SEAT'S PROBES (" + D + "/probes/: zzengine.ts `certify`, `route`, `pathProblem`; zzverify.test.ts `buildChain`; zzlib.ts; zzdump.test.ts; insertChain-hooks.diff) are a PROTOTYPE written test-side against §3.6 / "
        "§3.10: read them, copy them into your mirror to replay a case (README §2's commands), write the round's own code — nothing of probes/ is copied into src/ unread, and the logging hooks never enter the tree. "
        "NOT THIS ROUND'S: the 26 + 4 OPEN cases (listed by LINE 3, the round's stated residual — not failing lines); the trio's other refusals (re-measured by LINE 4, not analysed); the optional class's own precision "
        "rules (§3.6 *Chain classes*: unchanged); RQ2's third leg (docs/validation/rq2-spec-2026-11-11/spec-a05-s15.json — the `shape` rows in `run`'s tail, the knot check, the two oracles in support.ts, gen.ts's new kind): "
        "if it has landed on your base, every commit your pins judge is judged by its two oracles as well and its write runs on your routes as on any commit; if it has not, say so in the notes and touch none of its lines. "
        "In flight on neighbouring files, never yours: kernel/src/arena and tx (M0-a-06), kernel/src/arr (M0-a-08, M0-a-09), kernel/src/index (M0-a-03).")
lines = []
lines.append({
 'line': ("LINE 1 — THE GATE ROUTE (J264, N-58 (a): make it succeed). insertChain refuses for the bound chains that have a lawful in-bound route through the band's own gates: 46 mandatory and 59 optional census cases, seven "
          "CITY overlays, Q211's chain, the trio's class-C case. Three shapes the readings r0 – r8 and pass 5's landings lack: (a) THE LADDER — runs standing nearer than minEdge to one another must be crossed by seats "
          "placed TOGETHER, each at least minEdge from the next and each the other's route neighbour (§3.10's one-ring); `placeAcross` places the first crossing alone, nearest its exact position within attractCm, and the "
          "second then has no point minEdge from it; three or more rungs (a fan), and an end standing on a rung (class C), have no reading; (b) THE LANDING — an end must land on a free spot, a seat or a vertex within "
          "the bound that pass 5's list (the RELAND_MAX nearest, each tried with the other gates fixed) does not reach, among them a two-point segment whose end stops SHORT of a run it barely crosses and a point up to "
          "the bound outside L0 landing on the frame; (c) SEATS AND VERTICES — a crossing placed elsewhere on its run within the bound, a route through a vertex of the band."),
 'evidence': (D + "/README.md §1 (B), §3, §4 and measured/census-table.tsv (column 'group': 'R ladder' 35 + 40, 'R landing' 6 + 10, 'R seats / vertices' 4 + 2; column 'evidence' the built route of each, `s(x,y)*` a "
          "rung), measured/set-table.tsv; the prototype probes/zzengine.ts `route` (its `needs` bookkeeping, run with ZZ_NORELAY=1) and `pathProblem`, probes/zzverify.test.ts `buildChain`. On the seed tree: "
          "insert/insertChain.ts `readings` (:1206; r8 :1298), the fifth pass (:1937 – :1955), `turns` (:1628), `stepTwoStrip`'s fifth-pass list (:584 – :610), RELAND_MAX (:763), `wholeProblem` (:881), `inFidelity` / "
          "`exactlyCovered` (:914, :1024); insert/crossings.ts `placeAcross` (:238), `placeOnRun` (:273: `partner`, `reach`, `admit`, `passOver`), `stripPartner` (:206); insert/snapRound.ts `checkEdge` (:305), `share`, "
          "`stripLanding` (:899); insert/stretch.ts `applyLanding`, `inInputBound`; M0-a-04's placement.ts `splitEndsBreachClearance` (:84, read only). Worked cases: census 5501 random 3980 way:x (L0; the chain's own "
          "sliver crossed by its later segment: rungs (1600, 3529), (1610, 3506)); 7507 fidelity 837 arr:s4 (kernel and kernel-tiny); the register's flat-11 (three rungs (−49515, −70833), (−49539, −70852), (−49515, "
          "−70859)), integrated-310 (two rungs, then a vertex), integrated-751 and flat-16 and flat-3 (the end on a free spot), flat-8, flat-10 (two vertices, a seat); Q211 (measured/q211-capture.jsonl: both ends on free "
          "spots); the trio's class-C case (measured/trio-classC-capture.jsonl: the end on a two-rung ladder)."),
 'required_change': ("BUILD ONE READING, the gate route, in the fifth pass and nowhere else (passes 1 – 4 and every chain the base commits stay byte for byte; only its CLEAN COMMIT replaces the base's refusal, as pass 5's own; "
          "it runs after r8 has kept nothing, on the segment pass 5 is refusing). ITS GATES, all within the fidelity bound of the input segment (`inInputBound`): (g1) every vertex of level ≤ n and every finer vertex "
          "on a route of level ≤ n; (g2) every SEAT — a lattice point of a run of level ≤ n keeping the placement rule's (i) and (ii), on no sub-edge `splitEndsBreachClearance` refuses, and keeping (iii) with the "
          "hosts of its (at most two) ROUTE NEIGHBOURS left out of the new-vertex-to-edge test (`placeOnRun`'s `partner`, for two): a seat nearer than minEdge to another run of level ≤ n is entered or left only "
          "through a gate on that run; (g3) for an end the walk has not yet joined to an edge: its in-bound landings — pass 5's list, and the free lattice points within the bound of its input point that keep "
          "clearance (`freeSpot`'s test), nearest first, under a cap you measure (the prototype's set: every point within 14 cm, then 24 directions every 6 cm out to 72 cm); an end already joined is fixed. ITS ARCS: "
          "a level-≤ n piece two gates of one run share (`share`), or a new edge `checkEdge` passes. THE SEARCH: breadth-first by edge count from the start's gates, ties nearest the input segment, then y, then x "
          "(deterministic; no clock, no Map order in an output); each complete path WRITTEN by the op's own writers and JUDGED as every reading is — `wholeProblem` with both ends, `inFidelity` with the exact half — "
          "before it is kept; a path refused is undone and searched past, under a cap on paths; every arc test charged to `insert.attractQueries` under a cap on arcs; over a cap, or E_WORK_LIMIT, the reading keeps "
          "nothing and pass 5's refusal stands. A retrace of the chain's own path is never committed (pass 5's rule). API frozen: no export added; `ChainCtx` gains optional fields only; no refusal text changes. "
          "PINS (a new register/s18-gates.json, each case judged by fidelityProblems, allProblems and dissolvableProblems = [], its warnings and placed points pinned, each refused on the base with the detail the "
          "spec's tables give): one census case per shape — the ladder (5501 random 3980; 7507 fidelity 837 in both projects), a fan of three rungs (flat-11), an end on a rung (the trio's class-C case, captured as "
          "a segments-form case), the landing (Q211's chain; integrated-751; flat-16), seats and vertices (flat-10), a point outside L0 within the bound landing on the frame (20261013 mandatory 7785 way:b1, point "
          "(3583, −71)); router.test.ts's 'S15: the router's set' moves the seven routable inputs from 'refused as on the base' to committed-and-judged and keeps the seven others refused verbatim. MUTANTS, each "
          "red on a named pin: G-OFF (the reading never runs); G-ALONE (a seat placed without its neighbours' hosts left out — the ladder pins red); G-ONE (one neighbour's host only — flat-11 red); G-NEAR (seats "
          "searched within attractCm of the exact crossing only — a ladder pin red); G-NOFREE (g3's free points off — Q211, 751, flat-16 red); G-NOVERT (g1 off — flat-10 red); G-UNJUDGED (a path kept without "
          "`wholeProblem` — a pin whose first path breaks clearance commits an invalid arena: allProblems red; find the pin with a probe that logs refused paths); G-EARLY (the reading run in passes 1 – 4 — LINE 4's "
          "per-case diff shows a committed case moved). CENSUS: no cell rises; every case that leaves is named with its shape. SHIFT: DECLARED — a refused chain now commits, and a later chain of the same "
          "sequence may then move (S14's LINE 12 (a) form); no committed → differently-committed case.")})
lines.append({
 'line': ("LINE 2 — E_LEVEL FIRST (built only if the binding says 'A: yes'; otherwise REPORTED with the measure). A chain of a batch above L0 a point of which stands more than the fidelity bound outside every L0 face has "
          "no lawful commit (every route passes within the bound of that point, so an edge of it lies outside every L0 face: §2.2 rule 2), yet it is refused for the bound — E_INVARIANT, or an optional chain's "
          "E_BELOW_MIN_EDGE naming N-43 — and counted, or E_LEVEL, as the passes happen to end: 17 census rows (16 mandatory, 1 optional), 10 of whose fifth passes already end E_LEVEL."),
 'evidence': (D + "/measured/census-table.tsv (group 'U1 outside L0': 17 rows, each with its cut segment and how far outside; column 'pass-5 end'); README §3; insert/rewalk.ts :478 (the refusal and its pinned text 'a new "
          "edge of an L${n} batch lies outside every L0 face: no parent holds its faces (§2.2 rule 2)'); insert/insertChain.ts `insertChain` (after `decimate`, before the passes) and snapRound.ts `recordHolding`; the "
          "families' coordinates (bfuzz.test.ts `coord`: −80 … 4 080 on a 4 000 cm frame). Worked cases: −6421 mandatory 5222 way:m (L2, refused E_INVARIANT class S today; segment (508, 125) → (1472, 4080)); −5203 random "
          "3439 way:x; the control 20261013 mandatory 7785 way:b1 (a point 71 cm outside: within the bound, it must NOT be refused here — LINE 1 lands it on the frame)."),
 'required_change': ("BUILD: in `insertChain`, before the first pass, for n ≥ 1: a step-1 point that no L0 face record holds and that stands farther than the fidelity bound from every L0 edge (one index query per "
          "point outside the records; charged) → the op refuses E_LEVEL with rewalk's text verbatim, nothing written. PINS: the two worked cases refuse E_LEVEL (register); the control commits or refuses as LINE 1 "
          "leaves it, never by this test. MUTANTS: LVL-OFF (the test removed: the pins return the bound's refusal); LVL-NEAR (the distance test dropped, 'outside every record' alone: the control red). SHIFT: "
          "DECLARED — a refusal's code and detail change on these inputs (bound → E_LEVEL), every one listed from the per-case diff; no commit moves. CENSUS: the 17 rows leave the counted tally (E_LEVEL is not a "
          "counted code): say so in the table, apart from LINE 1's.")})
lines.append({
 'line': ("LINE 3 — THE CERTIFICATE (N-58: a refusal stays only with the proof that no in-bound route exists). The residual's only certificates, noseat.ts's `noSeat` / `noSeatS`, prove too little and too much: "
          "`noSeatS` is TRUE on integrated-751 and flat-16, both of which have a lawful route (the end lands within the bound on the near side of the run 'every in-bound route must cross'), and neither reads "
          "the row that makes 40 census cases and three CITY inputs unroutable — a run that spans the band and cannot be split because a split would leave one of its ends within minEdge of the other arm of a "
          "wedge."),
 'evidence': (D + "/README.md §1 (A) — the statement and the proof of finiteness and completeness, read it whole; probes/zzengine.ts `certify` (the flood over every lattice point of the band grown by 3 cm; gates; the leak "
          "vertices; seats with a partner; `unsplittable`; the conflict pairs; the replay with one host of each pair closed); measured/certificate-totals.json (11 716 segments, 568 508 846 band points, 65 cut); "
          "measured/census-table.tsv (groups 'U2 wall: no seat' 40, 'U2 wall: conflict' 8, 'X open' 26) and set-table.tsv (integrated-999: (−80450, 37397)–(−80658, 37491) no seat; relief-60 183: (85442, 18765)–"
          "(85637, 18699) no seat); test/insert/step3-5/noseat.ts and router.test.ts's NOSEAT_S; the notes' 'Hardening round S16' (the one carried case −6803 random 1707)."),
 'required_change': ("BUILD (test-side, test/insert/step3-5/, importing nothing from src/insert): the band certificate, from §3.6 / §3.10 / §3.3 as README §1 (A) states it, and a property that runs it — (1) on every "
          "counted refusal of the census left after LINES 1 – 2, on every segment of the chain: each refusal is CERTIFIED (a cut, its walls named) or OPEN; the list is one file beside residual-cases.tsv "
          "(claimed by the notes record), one line per refusal; (2) SOUNDNESS, the pin that matters: on every chain LINE 1's register commits, and on every commit of a 1 000-case slice of each census family, "
          "the certificate of every segment reads CONNECTED — a cut on a committed chain is a red; (3) pins: cut on −8009 mandatory 9892 (the arm (1673, 1343)–(3144, 2538)), on 5309 random 564 way:b1 (a conflict "
          "pair), on integrated-999 and relief-60 183; connected on integrated-751 and flat-16. caps.ts: the counted refusals tallied 'certified' and 'open' apart (the cap and the ratchet read their sum, as today). "
          "noseat.ts: `noSeatS`'s TRUE on 751 and flat-16 is withdrawn in the notes (append-only) with this line's reason; −6803 random 1707 is OPEN, its carry (C-0519 (2)) withdrawn. MUTANTS: C-SPLIT "
          "(`unsplittable` off: the no-seat pins read connected); C-CONF (conflict pairs off: 5309 / 564 reads connected); C-LEAK (the leak join off) and C-PAIR (the partner seats off): each must turn a "
          "COMMITTED pin's certificate to a cut — the soundness pin red; C-RIM (the flood on the band alone, no 3 cm rim): killed, or stated equivalent with the reason. The 26 + 4 OPEN cases are LISTED "
          "with their class — the round's stated residual, REPORTED to the session, not a failing line; a case this round's reading commits or the certificate cuts leaves the list.")})
lines.append({
 'line': ("LINE 4 — THE MEASURES AND THE DECLARED SHIFT. LINE 1 turns refusals into commits in this item's families and in others' (a-08's trio and Q211 / Q212's buffer properties; a-09's bands; e-04's perimeter "
          "ladder, which today stands on the buffer rung for the six flat outlines and the CITY seeds of the set), and it adds work to every chain pass 5 refuses."),
 'evidence': ("The notes' 'Hardening round S16': 'LINE 5: the census residual as ruled', 'Re-runs on the final sources', 'LINE 12 (f): the stage fixtures' work' (6 459 464 insertChain calls, pass 5 run 14 times, 1 commit, "
          "worst 26 645 a segment; the one pass-5 commit in layout/test/growth/s5ab/held.test.ts) — the methods to repeat; caps.ts (the table, MEASURED_*, the ratchet); bfuzz.test.ts's N-7 GOLDEN; "
          "layout/test/districts/q133.test.ts and enceinte/s3seeds.test.ts (the rungs); testkit/test/kernel/arr-booleans-buffers/ (the trio: 86 refused lines on this tree at 8611 × 1 000 — S 60, E 12, W 6, D 4, C 1); "
          "kernel/test/arr/bands/ (Q152's six, the bfuzz cells); docs/M0-FIX-QUEUE.md rows Q211, Q212; " + D + "/README.md §4 (the prototype's cost) and §6 (RQ2's third leg)."),
 'required_change': ("MEASURED, base → tree, each by the builder and again by the checker on its own base: (a) THE CENSUS — caps.ts's 31 seeds and 20261013, both projects, per-case logs (PLAT_FUZZ_CASELOG): every "
          "changed line is a refused → committed case (named, with its shape), a refusal whose code LINE 2 changed, or a later chain of a rescued sequence; anything else FAILS; no cell rises; unclassed 0; "
          "caps.ts's table, MEASURED_* and the ratchet lowered to the measure; (b) THE N-7 slice per case and its GOLDEN re-recorded with the count of changed cases (on RQ2's value if its leg landed first); "
          "(c) THE TRIO at 8611 × 1 000 and Q211's chain: every line that leaves named; the lines that stay listed by class — REPORTED for a-08's re-record (Q211, Q212 are a-08's rows: say what this round "
          "changed for each, close neither); (d) THE ROUTER SET and the six flat outlines at 180 m: the rung of each before and after (`settlementPerimeterRung`, `cityRun`), the CITY roots fusion 3 / "
          "integrated 4 / fusion 1 / integrated 1 and the roots of every seed of the set whose overlay now commits; every other item's test that moves DECLARED (owner, file, test, before, after, message) with "
          "the re-pin rehearsed in your mirror — never edited; (e) THE BANDS folder at its recorded seed and bfuzz's six seeds: Q152's six unchanged or each change declared; (f) WORK — the stage fixtures per "
          "fixture as S16's LINE 12 (f) (calls, refused, E_WORK_LIMIT, work), the gate route's runs, commits, spend and worst spend per segment; its caps set so that NO fixture gains an E_WORK_LIMIT and the "
          "census's pass-5 refusals cost at most a stated multiple of S16's (1 292 837 over 203 runs); cost.test.ts green; (g) the gates: NEAR in both projects at full strength, RELATED@1000 in chunks over "
          "every changed insert/ source, the undo oracle over the folder with the door's two tests, the scan tests.")})
lines.append({
 'line': ("LINE 5 — THE SEVEN SURVIVORS (the S15 verdict's table, §3; the S14 verdict's notes N-s14c-2, -8, -11, -13): S-ANCH and S-PLAIN (r8 without / with only its anchored reading), P5-INSIDE (the fifth pass "
          "run inside `passes` after `inBound(1)`), P5-ENDRULES (`ctx.endRules = false` in pass 5), P5-NOEXT (`attempt(false, null, true)`), DEPTH (the router's depth limit on `ctx.strip` alone), FAR2 (the cut "
          "back's far tier `.slice(0, 2)`) each survive the pins, bfuzz and fidelity at 10³ and, where run, the census per case."),
 'evidence': ("plat/docs/build/checks/M0-a-05-s14.md (:78 – :94, :124 – :125, :247, the table :338 – :388) and M0-a-05-s15.md §3 — each mutant's exact text; insert/insertChain.ts the fifth pass (:1937 – :1955), "
          "`passes` (:1894), r8 (:1298 – :1310), `cutBack`'s tiers (:1551 – :1557); snapRound.ts :544 (the depth check) and MAX_DEPTH_THIRD (:99); reentry.test.ts 'Q142 / FAR1 (round S15)' (family T's two cases); "
          "register/s12-forms.json; the notes' N-s14c-2 (the P5-INSIDE fixture's shape: a form (1′) / (2) chain whose 'back' refuses for the bound and whose `passes(null)` commits)."),
 'required_change': ("EACH KILLED BY A PIN, OR SHOWN EQUIVALENT WITH THE ARGUMENT WRITTEN IN THE NOTES AND RE-READ BY THE CHECKER — never left 'survives'. The search to make first, per mutant, in your mirror: the "
          "mutant against the tree over the census per-case logs (the cases pass 5 runs on), the trio, LINE 1's register, s12-forms.json and family T (the S12 check's recipe, as S15 regenerated it); a case "
          "that differs is the pin. Then: S-ANCH, S-PLAIN — a fixture each way (the plain reading alone leaves the bound along a run of contacts where the anchored one commits; the anchored alone fails "
          "where the plain commits), or, if the search over those families shows one of r8's two readings never decides, that reading REMOVED as a DECLARED change with the per-case diff empty; P5-INSIDE — "
          "N-s14c-2's constructed chain (it commits as `passes(null)` does, not as pass 5 would), or a type-checked scan test that the fifth `attempt` is reached from no path inside `passes` (J812: it reads "
          "code, comments and strings stripped, and a planted call inside `passes` turns it red); P5-ENDRULES — a chain whose END falls back beyond the bound and stays on the edge it meets only under the end "
          "rule, committed by pass 5 (Q104's shape, q104.test.ts) ; P5-NOEXT — a chain pass 5 commits only through the split route or r6 / r7 (LINE 1's ladder pins may already be it: say which); DEPTH — a "
          "strip the in-bound landings send a segment back and forth across until the tighter limit ends it as 'the router does not converge' in pass 5 (the third pass's fixture read with `ctx.fifth`), or "
          "the argument that pass 5's readings cannot recurse past 512; FAR2 — an arrangement with three far-tier vertices of the path (√2 · attractCm < d ≤ 2 · √2 · attractCm) the nearest two of which "
          "route nothing and the third routes (FAR1's two cases show the first two; add one vertex boxed by a neighbour within minEdge), committed a simple path under `invisible` and through tx under a "
          "`way` key. The round's mutant table lists all seven with the pin that kills each or the argument's place.")})
r = {'id': 'M0-a-05', 'tag': 's18', 'rows': rows, 'this': this, 'scan': 'packages/kernel/test', 'lines': lines}
json.dump(r, open('/home/user/maps-architecture/docs/validation/spec-a05-residual-2026-12-22/round-s18.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
