import json,glob
W='/home/user/maps-scratch/waves/build-M0-a-05-fix-s21/'
p=f=0
files=0
for g in glob.glob(W+'run2/near/*.json'):
    j=json.load(open(g)); p+=j['numPassedTests']; f+=j['numFailedTests']; files+=len(j['testResults'])
assert open(W+'run2/near.rc').read().strip()=='0' and f==0
def sub(s,a,b,n=1):
    assert s.count(a)==n,(s.count(a),a); return s.replace(a,b)
N=open(W+'drafts/notes.md').read()
N=sub(N,'@@SEATS@@ in a','Two build seats, a waiter on the first one\'s chain between them, in a')
N=sub(N,"`shapeOracle.test.ts` (8). It also names an own point that is gone while its chain runs there. O-MISSING-OFF, O-IDLE-OFF, O-EXTRA-OFF, O-ANY-ENTITY, O-GONE-OFF **KILLED**.",
 "`shapeOracle.test.ts` (10). It also names an own point that is gone while its chain runs there. O-MISSING-OFF, O-IDLE-OFF, O-EXTRA-OFF, O-ANY-ENTITY, O-GONE-OFF, O-REKEY-KEEPS-ALL, O-REKEY-DROPS-ALL, O-REKEY-STANDING-DROPPED, O-REKEY-OTHERS **KILLED**. The rekey: see 'The oracle after a rekey'.")
N=sub(N,'@@TOWN3@@',"71 rows, all of level 1 (`run/town-integrated-3-*`), everything but the rows equal; S6 0db90a252f60 → 6a0b70072a88, S8 05ec4f77b4c0 → b060670420b2")
N=sub(N,"Free runs at seeds 11, 12 and 13: 0 failures but the refusals\nnamed here.","Free runs at seeds 11, 12 and 13: 0 failures but the refusals\nnamed here; at 664714501 one report of the oracle, which was the oracle's own error (below).")
N=sub(N,"- Nothing is left out for Q230","""- The 31 refusals for a coarser level's index (23 removals, 2 stretches, 6 rekeys) read 'an L3 batch wrote the L2 index … outside its promotions and
  demotions' or the same for another pair of levels: the text that round S22 (LINE 4) takes up in `rollback`. Counted and named here, not built. No insertion of
  the family is refused with it on the tree (E_INVARIANT 0).
- Nothing is left out for Q230""")
N=sub(N,"### Refusals BEFORE → AFTER\n\n@@CENSUS@@\n","""### The oracle after a rekey (seed 664714501, sequence 108940852)

NEAR at full strength went red in both projects on 'a missing shape row: own:2 at (3206, 2000) L2'. The entity passes the point with `kerb` on one side and
`invisible` on the other; the family rekeys role by role; each step leaves either entity on one of the vertex's edges, so M1 ends the row, lawfully. The vertex
stays: its two edges carry different roles, and rule 3 dissolves no such vertex. The source stands as it is; the oracle asked for too much. `renamed` now takes
a point of the renamed entity off the ledger where its row is gone AND no role of the entity is on two of the vertex's edges. It is narrower than the trial form
the managing session gave (`s21-oracle-rekey.diff`): a row that still stands stays on the ledger, and the points of other entities are untouched. Pins, two
cases of shapeOracle.test.ts: a row lost by a rekey is still reported where ONE role passes; where the roles only meet, none is asked for, and the point outlives
the other chains. What is left is one row, so a digest, that depends on how a map was made: queue row Q331 (M0-a-05 S24, with Q304); nothing is repaired here.

### Refusals BEFORE → AFTER

B-FUZZ and the fidelity family, 32 seeds (S18's list) at 10⁴ a property, the counted refusals; S18's table is this round's BEFORE:

| property | before | after |
|---|---|---|
| random | 66 | 66 |
| constructive | 18 | 18 |
| mandatory | 28 | 28 |
| fidelity | 0 | 0 |

Equal seed by seed. At 5101, −6607 and 8101 every case was logged on the base and on the tree: 451 398 lines, the outcome and the print without the
`shape` rows equal line by line; 47 046 of the tree's hold rows.
""")
N=sub(N,"(32 trials; the lane mirror, isolation proven; `dev/mutants.py`, each file restored from the tree and compared after its run; `mutants/table.txt`)","(36 trials; the lane mirror, isolation proven; `dev/mutants.py` and `dev/mut2.py`, each file restored from the tree and compared after its run; `mutants/table.txt`, `table2.txt`)")
N=sub(N,"SETTLE-OFF 24 — all KILLED (the number of red tests at 1 000 runs, seed 7, the two rings left out for their time).","SETTLE-OFF 24, O-REKEY-KEEPS-ALL 1, O-REKEY-DROPS-ALL 1, O-REKEY-STANDING-DROPPED 1, O-REKEY-OTHERS 1 — all KILLED (the number of red tests at\n1 000 runs, seed 7, the two rings left out for their time; the four O-REKEY on shapeOracle.test.ts alone).")
N=sub(N,"@@GATES@@",f"""- NEAR at full strength, PLAT_FUZZ_SEED=664714501, on a copy of the tree (`run/near`: this folder, shape.test.ts, removals.test.ts, netRecord.test.ts and the
  two loadSubdivision files): 1 178 passed, 2 red, both the family's one case (one a project), the oracle's error above. After the cure the whole folder again in
  the tree, same seed, full strength (`run2/near`): {p} / {p}, the family green in both projects.
- THE UNDO ORACLE (PLAT_UNDO_ORACLE=1, seed 20261225, 1 000 runs) over the folder with the door's two tests: 524 / 524 (`n7/undo.log`; before the cure, which is test code).
- THE SCAN TESTS (38 files at 1 000, seed 20261225): 962 / 969. The 7 red: the six of derived, ladder and ladderfuzz.test.ts and vertexcontact.test.ts 'draw 1525', below.
- RELATED@1000 (PLAT_FUZZ_SEED=20261225, 574 files): 9 229 passed, 19 red, none this round's:
  - THE LANDING OF M0-a-05 S18, six source-reading tests of arr/bands: derived.test.ts (Q191's fixed case) [100, 79, 343, 1394, 194, 195]; ladder.test.ts LINE 4 (i)
    main 222 bandUnion 'the second rung did not run', (iii) 1 for 2, (v) 3 for at least 4; ladderfuzz.test.ts LINE 6 (A) 0 for above 0, and [] for the five rows
    from [222, bandUnion, null].
  - S18's declared shift: hardening.test.ts 'Q58's partner', vertexcontact.test.ts 'draw 1525'. (layout's q133.test.ts, declared with them, is green on this base and on the tree.)
  - S18 on M0-a-08 S6's later pin: buffer.test.ts 'Q211: the chain the scratch overlay finds no route on …' — the router now finds the route, so the refusal the test asks
    for first is gone. On no declared list: FOR THE SESSION, N-s21-4.
  - Q152's six (closing ×2, dryrun, hardening-s15, restage ×2); Q296's two (trim.test.ts); bench/test/site/summary.test.ts's canary.
  - THE COPY'S: ladder-coverage/entry.test.ts asks for a path under plat/; in the tree 6 / 6 green.
  Run alone on the base at the same seed (`run2/base-reds.json`): the bands ones but S18's six, buffer and the canary, 10 red there with the same messages word for word; trim's two likewise (`run2/trim-base.log`).""")
N=sub(N,"\n### Gates (the tree","""| N-s21-4 | buffer.test.ts (M0-a-08), 'Q211: the chain the scratch overlay finds no route on gives one ring …': red since M0-a-05 S18, on the base as on the tree; the overlay rung now returns ok where the test expects `insert: no route from …`. | M0-a-08's test, or S18's list of re-pins |
| N-s21-5 | The records of the four loaned test files (M0-a-06's and M0-a-07's) are not written by this lane. | the managing session |

### Gates (the tree""")
N=N.rstrip('\n')+"\n\nA process note: the second seat ran one `git status --short` and one `git log --oneline` before it had read the brief's rule against git; nothing was written by it.\n"
C=open(W+'drafts/choice.md').read()
C=sub(C,'@@SEATS2@@','two seats of one lane'); C=sub(C,'@@CENSUS2@@','B-FUZZ over 32 seeds at 10⁴ a property: random 66 → 66, constructive 18 → 18, mandatory 28 → 28, fidelity 0 → 0, equal seed by seed')
C=sub(C,"`ownPoint.fuzz.test.ts` with gen.ts `genOwnPoint`","`ownPoint.fuzz.test.ts` with gen.ts `genOwnPoint` (a rekey role by role ends the row where the entity's roles only meet at the point: lawful by M1, queue row Q331)")
C=sub(C,'mutants: 30, all red','mutants: 34, all red')
R=open(W+'drafts/cleanroom.md').read()
R=sub(R,'@@SEATS2@@','two seats of one lane')
R=sub(R,"`docs/validation/read-a05-rounds-2026-12-23/{README.md,s21.diff,s21-golden.diff}`","`docs/validation/read-a05-rounds-2026-12-23/{README.md,s21.diff,s21-golden.diff,s21-oracle-rekey.diff}`")
R=sub(R,"The lane applied `s21.diff`'s","The second seat read the README's last sections and `s21-oracle-rekey.diff`, wrote `renamed` of `shapeOracle.ts` anew after it, read `packages/kernel/src/tx/relevel.ts` in part, `tools/landed/landed.mjs` and the landed records of M0-a-05, -06 and -07, ran `git status --short` and `git log --oneline` once each before it had read the rule against git, and deleted the stray `packages/kernel/test/faces/netRecord.test.ts.orig`. The lane applied `s21.diff`'s")
for n,s in (('notes',N),('choice',C),('cleanroom',R)):
    assert '@@' not in s,n
    open(W+f'drafts/{n}.final.md','w').write(s)
print(p,files)
