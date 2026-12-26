import re
D='/home/user/maps-scratch/waves/check-M0-b-03/'
V='/home/user/maps-architecture/plat/docs/build/checks/M0-b-03-s12.md'
s=open(V).read()
def rep(old,new):
    global s
    assert s.count(old)==1,(s.count(old),old[:80])
    s=s.replace(old,new)
rep("""**DRAFT of the lane's first seat (J714): every row marked PENDING waits for a log of the chain
`/home/user/maps-scratch/waves/check-M0-b-03/chain.sh`; the lane's next seat fills them in and takes this line out.**
""","""The lane ran in two seats (J714's long-wait hand-off). The first planned its probes, read the round, ran the gates and the
mutants and started the chain `/home/user/maps-scratch/waves/check-M0-b-03/chain.sh` (the CITY probe, NEAR, the scan tests,
RELATED). The second, after the waiter, read every log of the chain with its exit code (all 0; none run again), read
`plan/{write,prove,groups,parts}.ts` whole and `ladder.ts` `record` again with the tests the failing line rests on, ran that
line's mutant once more (`re1/`), and wrote the rows that waited for the logs.
""")
rep("Gates: PENDING `near.log`, `scans.log`, `related/c.*.log` (install, lint, build, `landed:verify`, scan: exit 0).",
"Gates: every one exits 0 — install, lint with its probe-red, build, `landed:verify`, the content scan; NEAR at full strength\n54 files, 495 / 495; the six tests that read sources from disk at 1000, 34 / 34; RELATED at 1000, 21 files, 230 / 230. No red in\nany run, declared or not.")
rep("| PENDING `near/*.log` (the four `written-*` files) |",
"| CONFIRMED: the four `written-*` files green at full strength (48 towns: 513 districts, 7 330 lanes, 6 groups at most, 341 districts in a later group); on the checker's 12 CITY towns the loader and the oracle's writer in groups give one map and 0 differences of S8's output (332 districts, 16 875 lanes, 6 groups at most) |")
rep("| PENDING `near/*.log` (the eight `ladder-*` files); the checker's own CITY towns: PENDING `city/*.log` |",
"| CONFIRMED: the eight `ladder-*` files green at full strength — the towns: 513 districts, refused 0, 28 825 live entries compared; the stress faces: 4 × 3 000 districts, refused 0, 248 884 live entries; the checker's 12 CITY towns (fusion and integrated 21 to 24, and 31 and 32 with a river): 0 differences, 332 districts, refused 0, 61 887 live entries |")
rep("| CONFIRMED (read); figures PENDING `near/*.log` (the four `town-*` files) |",
"| CONFIRMED: read, and the four `town-*` files green: 94, 227, 96 and 96 districts replayed whole, `stopped []` in each |")
rep("| CONFIRMED (baseline green; PENDING `near/*.log` at full strength) |","| CONFIRMED (green in the mirrors' baseline and in NEAR at full strength) |")
rep("| PENDING `near/*.log`, `city/*.log` |",
"| CONFIRMED for the round's runs: 0 uses on the 48 towns of `written-*` and the 12 of `switched` (green: `firstPlans` throws on a use) and on the checker's 12 CITY towns (`rung uses []`, refused 0); the bar itself is S13's |")
rep("| CONFIRMED; figures PENDING `near/*.log`; one note (S12-c3: the count `since` is told, not held) |",
"| CONFIRMED: on the 48 towns 7 964 pieces, 15 read again and changed, 3 of them with another seed, none wrong; on the checker's 12 CITY towns 17 421 pieces, 46 changed, 14 with another seed, none wrong; `since` 0 in every run; one note (S12-c3: the count `since` is told, not held) |")
rep("| PENDING `near.log`, `near.rc` | PENDING |",
"| `near rc=0: 54 of 54 files, 495 tests passed, 0 failed, seed 918273645, strength full` (54 exit codes, all 0) | CONFIRMED |")
rep("| PENDING `scans.log`, `scans.rc` | PENDING |",
"| `Test Files  6 passed (6)` / `Tests  34 passed (34)` (exit 0): `bands/shipped`, `fabric/{batchDoor,cells,fwork,seedless,splitSeeds}.test.ts` | CONFIRMED |")
rep("| PENDING `related/c.*.log`, `c.*.rc`, `c.*.json` | PENDING |",
"| 21 files (the 14 of `bench/test/plan-first` that reach them, the 7 of `layout/test/infill/plan`); chunk 0: `Test Files  12 passed (12)` / `Tests  132 passed (132)`, chunk 1: `Test Files  9 passed (9)` / `Tests  98 passed (98)`; 230 passed, 0 failed, both exit 0 | CONFIRMED |")
rep("does not hold the count: PENDING `near/*.log` for the figure.",
"does not hold the count. It was 0 on the 48 towns of NEAR and on the checker's 12 CITY towns.")
table=open(D+'mutants-table.md').read().rstrip()+"\n- The second seat's own run of W3c (`re1/`, mirror m2, restored and compared after): the four hand files 45 / 45 green (rc 0); the hand probe red, 662 minted and 0 on the live list; the hand probe on the source as landed green.\n"
rep("PENDING: the table of `mutants-table.md` copied here.\n",table)
rep("The plan's writes: PENDING `near/*.log` (`refused`, `stopped`, the rung's uses on the 48 towns) and `city/*.log` (12 CITY towns).",
"""The plan's writes, as the check's own runs met them:

| runs | districts | refused | plans made again, today's form | stopped at a named cut |
|---|---|---|---|---|
| the 48 towns at each district's turn (`ladder-*`, 4 files) | 513 | 0 | — | 0 |
| the stress faces (`ladder-faces*`, 4 files) | 12 000 | 0 | — | 0 with the shipped limits; 1 122, 1 080 and 1 659 where a test sets one limit low (the work cut, by design) |
| the 48 towns replayed (`town-*`, 4 files) | 513 | — | — | 0 (`stopped []`) |
| the 48 towns in groups (`written-*`, 4 files) | 513 | 0 | 0 (`firstPlans` throws on one) | — |
| `switched`, 12 towns in groups | 12 towns | 0 | 0 | — |
| the checker's 12 CITY towns, at each district's turn and in groups | 332 | 0 | 0 (`rung uses []`) | 0 |

No refusal of a lawful input was met, so none is routed on; the refusals of a single cut inside a plan (`width`, `kerb-arrival`,
`landing` …) are the arena ladder's, equal on both sides of line 1's comparison. A refusal that reaches the rung would be of OUR
OWN INTERMEDIATE (a plan of ours) with the verdict MAKE-IT-SUCCEED, which the rung is; `barred` is met in the hand tests alone.
The count did not rise: 0 before (S11's rows of the notes) and 0 after.""")
rep("PENDING: the id of the row appended to `plat/CLEAN-ROOM.md` (draft in `waves/check-M0-b-03/clean-room-row.txt`).",
"L-1160 of `plat/CLEAN-ROOM.md`.")
rep("""* A natural slip of the same call, `handOn(r, job.ctx, sc)` (W3d),""","""* Run again by the lane's second seat (`re1/`): W3c against the four hand files, 45 / 45 green; the hand probe red on it (662
  minted, 0 on the live list) and green on the source as landed.
* A natural slip of the same call, `handOn(r, job.ctx, sc)` (W3d),""")
rep("""* Why nothing sees it: every grouped comparison""","""* Where the call stands: `townStage.write` is the source's one call of `handOn`; the pins at a district's turn reach `handOn`
  from the tests' own fabric (`bench/test/plan-first/fabric.ts` `planFabric`), and `townStage` is what the switch (S13) takes.
* Why nothing sees it: every grouped comparison""")
assert 'PENDING' not in s.replace('PENDING-MAC',''), [m.start() for m in re.finditer('PENDING',s)]
open(V,'w').write(s)
print('ok',len(s))
