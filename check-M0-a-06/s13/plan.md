# Plan — closing check of M0-a-06's hardening round S13 (lane check/M0-a-06-close-s13)

S = /home/user/maps-scratch/waves/check-M0-a-06/s13. Written from the brief, relevel.ts (read whole) and its diff against the
round's base, BEFORE the author's notes, choices row and ledger row were opened (they were read after the probes and the
mutants were written and started).

## Mirrors
* S/m0/plat — the tree as copied 2026-12-25 18:38 (46 files of the landed record: same SHA-256 in tree, mirror, record). Gates,
  NEAR, scans, RELATED, towns (tree). No probe file in it.
* S/mb — the base: m0 with the round's seven files from S/basefiles (taken from the builder's base copy, which `diff -rq`
  shows to differ from the tree in the round's files and choices.md alone); runs.test.ts absent. Probe file inside.
* S/mu1, S/mu2 — mutants (restored after each; mut/*/restored.log). S/mu3 — the tree's sources with the probe file (probes on the tree).

## What decides each line
* LINE 1 (Q181, N-s11-5): the tree's pins on the BASE's relevel.ts (mut/pins/BASE: which are red without the fix); own mutants
  A1 – A8; own probe `cuts` (chains of three levels riding one L1 line, cut by rekey or stretch removal, then removed: refusals by
  text, invalid arenas, equal to A alone) on base and tree.
* LINE 2 (Q228, Q195): own mutants B1 – B22; own probe `recipe` (own arrangements: T-junctions, crossings with and without an own
  point; drawn orders and every order of 250 arrangements) base and tree; `moved` (how far a removal moves a surviving chain: the
  1.42 cm bound) base and tree; `finer` (a coarse digest with and without L3 chains at the splits; refusals by clearance counted).
* LINE 3: mutant C1 against demotion.test.ts.
* The census (J264): `census` — the three families of test/tx/fuzz.test.ts, the wide runs of the same generator, a heavy mix
  on this lane's seeds; base and tree; refused never rising; throws, invalid commits, dirty refusals 0.
* The shift: probe/town.mts on integrated 1, 4, fusion 1, 4, relief-60 1, 2, 3 at CITY, base and tree; probe/cmp-towns.py (masked
  equality, flags gained and lost by vertex, shape rows, the band of the bound).
* Gates: install, lint (probe-red), build in m0 (S/gates); NEAR full (chain/near-1..3, tools/session/near.sh); the scan tests
  @1000 tree and base; RELATED@1000 in 48 chunks at seed 7702513; every red file alone on tree and base (chain/reds.py);
  landed:verify; `corepack pnpm scan` after the last text is written.

## Mutants (S/mut/mk.py writes them; table.tsv; run.sh = the seven changed test files @1000; run2.sh = survivors against the
whole tx folder at FULL strength and the warp, invariants, faces and insert/step3-5 folders @1000)

## After the chain (the exact steps)
1. `python3 S/probe/cmp-census.py`, `python3 S/probe/cmp-towns.py`; read probe/out/{recipe,cuts,moved,finer}-{tree,base}-*.json.
2. Sum RELATED: chain/jobs/r??.json (files, passed, failed, skipped); chain/reds.json and jobs/red-{tree,base}-*.json: each red
   on the tree alone and on the base, same message or not; class each against the brief's declared list.
3. Fill every PENDING row of plat/docs/build/checks/M0-a-06-s13.md; append the notes rows (section 'Hardening round S13 — the
   closing check's notes') to checks/M0-a-06-notes.md; CLEAN-ROOM row L-1261 (next free of L-1260..1269: check first).
4. `corepack pnpm scan` (0 unreviewed); `corepack pnpm landed -- check-M0-a-06-s13 --lane check/M0-a-06-close-s13 --wave flow-7
   --owns plat/docs/build/checks/M0-a-06-s13.md`; check-M0-a-06-notes re-landed with EVERY path its record already owns
   (read `owns` of docs/build/landed/check-M0-a-06-notes.json first); landed:verify for M0-a-06 and both records.
5. Remove node_modules of the mirrors (literal paths); LANDED line; structured result.

## State at the hand-off (sitting 1, 2026-12-25 19:35Z)
* FINAL, in the verdict draft `plat/docs/build/checks/M0-a-06-s13.md`: the three lines, the fast gates, NEAR full (1 209 / 0), the
  scan tests (7 reds = the base's 7), the census (11 323 = 11 323), the mutant table (34 + BASE; `S/mut/table.md`), the four
  survivors judged (A7b, B21 equivalent; A8, B11 not: notes), the refusals classed, the checklist.
* PENDING in that file (12 marks): RELATED@1000's sum and its reds classed; the reds alone on tree and base; the towns (the masked
  comparison and the band); landed:verify again; the content scan; the ledger row; sitting (2)'s line; the first paragraph.
* Drafts to append, then fill N-s13c-7: `S/notes-draft.md` (the notes section, appended at the END of checks/M0-a-06-notes.md),
  `S/clean-room-draft.md` (L-1261 — check that the id is still free among L-1260..L-1269 before writing).
* Mirrors: mu1, mu2, mu3 carry the tree's relevel.ts (cmp'd at 19:32Z); mu3 and mb hold this lane's probe files zz-chk-*.test.ts
  (never m0, never the tree). m0 = the tree of 18:38Z: compare the 46 hashes of landed/M0-a-06.json with the tree again before
  the verdict (another round may have moved other items' files: not a finding).
* What to expect in RELATED (seen in r00 – r08): the author's table of reds (kernel arr/bands ×13, buffer.test.ts Q211; bench
  summary canary; layout trim ×2) AND `insert/step3-5/ownPoint.fuzz.test.ts`, red on the tree and GREEN on the base at seed 7702513
  (draw 755): N-s13c-4 — addendum (6)'s declared red, traced; class it there, not as the round's. `bench/test/ladder-coverage/
  entry.test.ts`'s summary path is a known artefact of a mirror (green in the tree).
* A red file that is red alone on the tree and green alone on the base, other than ownPoint.fuzz: run it once more alone, then
  trace it before it is charged to the round (the brief's rule); a tx file among them would be a failing line.
