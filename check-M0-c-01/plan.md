# check/M0-c-01-close-s11 — probe plan (written from the brief and the source, before the author's account was opened)

Base: tree as handed back (wip/child-c01s11 d5571d43 + S11 uncommitted). Gates in the tree: D/gates/*.log (all rc 0).
NEAR: D/near (near.sh, 3 processes, full strength, seed 1226172501). Scan tests @1000: D/scan1000.log.
Mirrors: D/m1, m2, m3 (one mutant each at a time, --maxWorkers=1, --bail=1, seed 1226172501).

## Source read (whole): land.ts, lattice.ts, wide.ts, course.ts, join.ts, rounded.ts, routes.ts, slice.ts, gates.ts
Reading notes against the five lines: no departure found in land.ts (draw order furlongs x,y,u row by row from SW; corners of n over the
furlongs' box; corners of m over frame + 1 furlong shifted 400 m; dmath sin/cos/exp; stream site.land), lattice.ts (factor on every short
edge and on the long step's own segment; minCostPerCm after it), wide.ts (four open dry edges; middle by bare weights, tie to lower
direction; mean factor; straighten's five exceptions; lengths and both bounds renewed), course.ts (0/half/price/never at 60/90/120/more;
exact cost to go, BEYOND 1.15), join.ts (inside / outside / land rules), rounded.ts (the loop), slice.ts (one lattice in every field).

## Mutants (targeted; each aims at a sentence of a line; K = named in the line, O = my own)
L1: a K stream shared with 'route'; b K direction read at the edge midpoint; c K factor below 1 along the grain; d K grain on routes not on T
    (field reads weights ÷ factor); e K RADIUS_DEARER 1.5; f O ground's 400 m shift left out; g O draw order y,x,u; h O |sin| for sin²;
    j O minCostPerCm read before the factor; m O furlong looked up over ±1 squares only.
L2: a K lengths left; b K bound left (short); c K long step beside a closed edge; d K long step over a deck; e K middle moved where another
    course bends; f K node beside the edge moved; g K six directions in turnCourse; h O long step without the land factor; i O factor of a
    long step not the mean (sum); j O 90 degrees free; k O triangle guard dropped; m O long bound left; n O field keeps the old lattice;
    o O leastPerCm ignores the long steps; p O dearer middle taken.
L3: a K land join left out; b K LAND_FROM 0; c K inside walked from the plaza; d K attach point left; e K outside rule inside;
    f O beside rule without its six nodes from the gate; g O beside rule without six from the plaza; h O land join over water;
    i O highest ordinal wins; j O path check dropped in the land; k O order condition dropped outside; l O joined middles not taken;
    n O neighbour farthest from the plaza.
L4: a K clearPoint's bound; b K order [-s, s] turned; c K `filled = r.filled` left out; d K spanReachCm read beside round.
L5: a K spannedWater on chosen again; b K added water keeps the lesser share; c K one pass; d K land of selected for chosen.
Beside: a O straightOn off; b O picks inside the plaza allowed; c O BESIDE all 1 and nothing amiss.

## Probes of my own (D/probe/)
P1 land: my own second implementation of the draw (kernel Stream 'site.land') against lattice weights on one flat and one river town.
P2 towns of my own (40: flat CITY 41-52, river CITY 21-30, relief-60 CITY 11-20, relief-3000 CITY 3-6, small sizes 4): S3 refusals;
   routes simple paths of lattice neighbours; one boundary crossing at the gate; lengths = distances; no weight under bound x length (short
   and long); one lattice object; no folded triangle; no two routes cross but at a node; meetAgain inside 0; spannedWater(selected) inside
   selected; two runs give the same bytes.
P3 census: a third of the builder's towns (every third of its store's list) re-derived and compared with its record; refusals not risen.
P4 relief-60 CITY 95 through S3 (LINE 5's town), 96 and 97 build.
P5 S3 times on flat 1 and river 16: informative only (not the timing reference machine; no base tree here).

## State at the hand-off (first seat, 2026-12-25 17:10 UTC) — what stands, what is open
DONE (read, never run again): gates/ (install, lint, build, verify, scan: all rc 0); near/ + near.out (rc 0: 38 of 38 files, 653 passed,
seed 1226172501, full strength); mut/<id>.rc for 40 mutants: 38 red in their line's pins, L3i and L3m alive through join.test.ts
(their rest-runs over the other 28 files of test/siting are in the chain: mut/L3i.all.rc, mut/L3m.all.rc). L4d also red in LINE 4's own test
alone (mut/L4d.named.rc 1). Every mutant restored and compared (mut/<id>.restored 'ok'; m1 restored by hand after the two drafts, cmp ok).
P1 (my own second implementation of the draw) was NOT written: land.test.ts's `oracle` is such a second reading, read against the line
sentence by sentence (it is the line), and L1g (draw order), L1a, L1b, L1c, L1h are red in it.
THE TWO SURVIVORS are not equivalent (shown in m1, source right in both): probe/join.test.with-checker-case.ts = the tree's join.test.ts
+ two describes ('checker: beside two earlier streets at one node', 'checker: in the land the node between stands outside the edge'),
each green on the tree's source and red with its mutant (L3i: attachIndex 1 for 0; L3m: the course crosses the edge three times).
If both rest-runs are green (rc 0): the verdict is FAIL, its report's first sentence 'WHAT FAILS IS A MISSING TEST ALONE' (addendum (D)),
two failing lines (F1 = L3i, F2 = L3m), no 'SOURCE:' in their text; required change = the two cases laid into join.test.ts.
A rest-run that is red: read which test kills it; if it is an assertion on what the line promises, that mutant is killed and is no line.
OPEN QUESTION for the census (inv.openOverWater in every record, summary.py prints it): `straighten` (wide.ts) moves a middle node onto
its step's line without asking whether the OTHER edges at the node (to the three neighbours on the far side) still clear water and
reservations; weights stay as priced. A bank that bulges 4 to 9 m into the triangle beside the moved node through its far side would
leave an edge that is open by its weight and wet by its line. 0 of the first 16 own towns. If the census finds none: a notes row
(N-s11c-…, hardening, M4 or with M0-c-03 S7 if S4 reads such an edge). If it finds one: look whether a ROUTE or S4 uses the edge
(inv.routeOnIt) — a street over water without a deck on an ordinary town would be a wrong result on an honest input (a failing line,
'SOURCE: wide.ts straighten …', and a 'SEAM FINDING:' CHECKPOINT line at once, addendum (K)).
NEXT (second seat): python3 summary.py mut > mutant-table.md; python3 summary.py census; compare the refusals with the builder's
table (notes 'Hardening round S11': named are relief-60 CITY 84 (S3), small river 242 (S3), river 239 (S3), relief-3000 10 and flat
240 ha 15 (S5)); any other refusal of a CITY or relief-60 town is a failing line (addendum (C)); then the checklist, the notes rows
(checks/M0-c-01-notes.md, a section 'Closing check of hardening round S11'), the verdict (checks/M0-c-01-s11.md, draft there with
PENDING rows), the CLEAN-ROOM row L-1290, `corepack pnpm scan` (0 unreviewed), the two landed records (check-M0-c-01-s11 with --owns
plat/docs/build/checks/M0-c-01-s11.md; check-M0-c-01-notes re-landed with EVERY path its record already owns — read its `owns` first),
landed:verify, delete m1/m2/m3 node_modules (or the mirrors), the LANDED line, the structured result.
