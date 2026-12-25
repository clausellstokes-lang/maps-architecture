S='/home/user/maps-scratch/waves/build-M0-c-02-fix-s8/'; P='/home/user/maps-architecture/plat/'
n=open(S+'notes-draft.md').read()
def r(s,a,b):
    assert s.count(a)==1,(a,s.count(a)); return s.replace(a,b)
n=r(n,'2026-12-23) — the builder\'s rows','2026-12-23 – 25) — the builder\'s rows')
n=r(n,'@REDUCED_TIME@','691 s of test time at one worker (11 passed, 137 skipped)')
n=r(n,'SLACK_USE','No town of the site\n    family uses the slack. On small river frames two do: 30 ha seed 139 and 120 ha seed 203, both refused before with\n    "band: the inserted trace departs from its boundary …" and laid now.')
n=r(n,'@S7N@','the first wall\'s strips move in all 22 towns of relief-3000 (each had chords) and in no\n      other town compared (242, refused before, has no strips to compare). Chords not at the frame: CITY, 10 towns, 130 → 1;\n      test size, 12 towns, 60 → 0. Loose line of the first wall, read after S5: CITY 12.5 km → 66 m; test size 4.2 km → 13 m.\n      The chord left is row 95\'s.')
n=r(n,'@S8N@','the later wall\'s strips move in every town compared, flat ones too; its trace in none but\n      239 and 42 (lines 2 and 3; 242 had no first wall before).')
n=r(n,'@TIPN@','on 96 towns, both walls, the longest tip is 3.8 m at CITY and 9.9 m at the test size; on the 1 200\n      small frames below 12.4 m (river 30 ha, seed 135). Two runs are longer, row 95.')
n=r(n,'@WARNN@','W_SETBACK_LOOSE is counted in two towns, once each, in S3:\n      **relief-3000 `default` at CITY, seeds 3 and 4** (row 95); in none of the other 94.')
n=r(n,'CENSUS','''Before = the tree with M0-c-01 S7 in it, after = this round's; S1 – S5, one process a town, the whole run
    compared by hash (traces, strips, refusals, the setback edges read through the façade).
    | fixture | seeds | refused before → after | first wall's strips moved | chords before → after |
    |---|---|---|---|---|
    | flat, CITY / test | 1 – 8 / 1 – 12 | 0 → 0 | 0 | 0 → 0 |
    | river, CITY / test | 1 – 8 / 1 – 12 | 0 → 0 | 0 | 0 → 0 |
    | relief-60 `default`, CITY | 1 – 8, 42, 203 | 1 (42) → 0 | 0 | 0 → 0 |
    | relief-60 `default`, test | 1 – 12 | 0 → 0 | 0 | 0 → 0 |
    | relief-60 `coarse`, CITY | 1 – 8, 91, 239, 242, 290 | 2 (239, 242) → 0 | 0 | 0 → 0 |
    | relief-3000 `default`, CITY | 1 – 8, 81, 188 | 0 → 0 | 10 | 130 → 1 |
    | relief-3000 `default`, test | 1 – 12 | 0 → 0 | 12 | 60 → 0 |
    * 96 towns: 3 refused before, 0 after; no town refused that was laid. S6 – S8 as well on relief-3000 CITY seeds 1 and 3:
      no refusal before or after, W_CUT_SLID 177 → 22 and 316 → 7.
    * **`crossWater` of the two trees on 447 stored inputs** (`cw.ts`; 248 different ones from 148 towns, S3-only runs of
      relief-60 seeds 9 – 32 in both configs among them; 132 crossings, 19 routed): two inputs move, 239 `enceinte:2` (4 points
      leave the ring) and 242 `enceinte:1`; every other ring, crossing list and keep set is equal, byte for byte. 239's is
      the one ring that held a vertex twice. The third base is made in one town, 42. Committed traces: equal in every town
      but these three.
    * **Small frames**, 300 seeds each, S1 – S5: flat 30 ha 0 → 0, flat 120 ha 0 → 0, river 30 ha 12 → 11 (139 lays now), river
      120 ha 4 → 2 (203 and 279 lay now; 279 was refused on `water`: a side over the water at no gate). Row 94 has the rest.''')
n=r(n,'GATES','''`install --frozen-lockfile`, `lint`, `build`: exit 0. Tests at seed 20261223, one worker a chunk.
    * NEAR, full strength, 29 files: 339 passed, 2 failed, 1 skipped (the frozen town, run below). The two are
      `test/pipeline/base/run.test.ts` (M0-x-04's; river at seed 5, twice), red on the tree before the round with the same
      messages.
    * The whole lists under PLAT_SITE_SEEDS=full, cell by cell, all green: `s3seeds` 123, `s5seeds` 17, `q173sites` 8, the
      frozen town of `corner.test.ts` 1.
    * The tests that read sources (J812), 1 000 runs: 70 passed, 0 failed.
    * RELATED@1000, 303 files in 26 chunks: 3 816 passed, 11 failed, 138 skipped. Ten are not the round's: on the head's
      declared list the canary of `bench/test/site/summary.test.ts`, `growth/s5ab/held.test.ts` seed 13 and
      `growth/s5ab/q173.test.ts` twice; `growth/s5cd/trim.test.ts` twice, `pipeline/base/run.test.ts` twice and testkit's
      `ladders/coverage.test.ts` and `ladders/rungs-s8.test.ts` (`cut/antenna`), each red before the round too (replayed
      there) and in `M0-c-01-s7.md`'s own RELATED row. The eleventh is row 96's.
    * `scan`: 1 unreviewed hit, not this round's: `packages/layout/src/districts/s6.json` line 7, list check 154, which
      stands in the tree before the round too (M0-c-03's file).
94. **N-94 session (OUR OWN INTERMEDIATE; MAKE-IT-SUCCEED): on small river frames F-WALL still refuses 13 towns, before and
    after alike, with the same texts.** River 30 ha / 6 ha walled: seeds 6, 49, 70, 103, 177, 208, 252 (the trace crosses the
    core), 22, 64, 188 (touches itself), 160 (`(wall, enceinte:2) branches`); river 120 ha / 14 ha walled: 22 (the core), 27
    (touches itself). The towns are lawful; the boundary S5a hands the trace is ours. So C-0474's 'later rungs' class is empty
    over the site family measured and not over every frame. Not looked into here; the wall laid anew (M0-c-02 S9, S10) is
    their natural place. Nor does this census hold the site family's other seeds.
95. **N-95 session: the two towns W_SETBACK_LOOSE names, and why.** Both relief-3000 `default` at CITY, first wall; both towns
    are laid, and both were far worse before (922 m and 2 010 m).
    * Seed 3, one run of 21.1 m near (56400, −29500), by gate:5's road: the corridor's edge runs within 9 cm of the glacis line
      for that length. A graze, the tip line 9 describes, but longer than the 15 m bound: a count that names no defect.
    * Seed 4, one run of 169.5 m when the strips are laid (31.1 m of it still has one face on both sides after S5), near
      (52500, 37000): gate:0's and gate:6's routes share one road there, each has its whole route as a corridor, and along the
      shared stretch the two have one edge. The inner strip closes by a straight chord of 113.5 m. This is the limit C-0567
      states (the repair is per gate) met on a town, the first one seen. A repair would be one corridor over the UNION of
      the routes that share a road, the same rounding fault cured for every pair; it changes what a corridor is, so it is
      reported and not built. Class: OUR OWN INTERMEDIATE; no refusal.
96. **N-96 session (M0-c-06's test): `bench/test/fusion/drift.test.ts` 'base river seeds 2 and 4 …' is red with this round and
    green before it.** River seed 4 at the test size, `block:4cnwe2c26rwxd`: S8's working block ends in a needle 1.9 m long at
    (1685, −25096) that S9's union blunts, 186 cm for a bound of 73.5. Line 8 moved that block: the later wall's setback line
    now meets the standing road at a sharp angle there (its one tip, 3.3 m, ends 7.5 m from the needle). S8 and S9 are
    untouched. Seeds 1 – 12 of the same frame: no block beyond the bound before, this one alone after. Not edited here: the
    statement (a needle on a lawful block, or the bound) is M0-c-06's.''')
n=n.replace('93. **N-93 The gates, NEAR, RELATED@1000, the whole seed lists.** ','93. **N-93 The gates, NEAR, RELATED@1000, the whole seed lists.** ')
open(S+'notes-final.md','w').write(n)
c=open(S+'choices-draft.txt').read()
c=r(c,'@TIP@','3.8 m and 9.9 m')
c=r(c,'@CW@','relief-60 `coarse` 239 (second wall) and 242 (first), `default` 42 (second); over 447 stored inputs of `crossWater` from 148 towns no other ring, crossing or keep set moves')
c=r(c,'@S7@','every relief-3000 town compared (22) and no other town; chords 190 → 1, loose line 16.7 km → 79 m')
c=r(c,'@S8@','every town compared, flat ones too')
c=r(c,'@GOLD@','No golden of this item is re-recorded; one test of another item turns red by (8), `bench/test/fusion/drift.test.ts` at river seed 4 (M0-c-06\'s; note N-96). **Known limit, met on one town:** relief-3000 seed 4 at CITY, where two gates\' routes share a road, keeps one chord of 113.5 m and 169.5 m of loose line, and W_SETBACK_LOOSE names it; seed 3 is named for a graze of 21.1 m (note N-95).')
c=r(c,'@CENSUS@','96 towns of the site family, S1 – S5: 3 refused before, 0 after; 1 200 small frames: 16 before, 13 after, none new (note N-94: the 13 are OUR OWN INTERMEDIATE, MAKE-IT-SUCCEED).')
c=r(c,'| 2026-12-23 | build','| 2026-12-25 | build')
open(S+'choices-final.txt','w').write(c)
l=r(open(S+'ledger-draft.txt').read(),'@DATE@','2026-12-23 – 25')
open(S+'ledger-final.txt','w').write(l)
import re
for x in (n,c,l): print(len(x),re.findall('@[A-Z0-9]+@',x), max(map(len,x.split('\n'))))
