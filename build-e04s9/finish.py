import json,glob,re
S='/home/user/maps-scratch/waves/build-e04s9/'; P='/home/user/maps-architecture/plat/'
strip=lambda s: re.sub(r'\x1b\[[0-9;]*m','',s)
def reds(w):
    o={}
    for f in sorted(glob.glob(S+w+'/chunk-*.json')):
        for t in json.load(open(f))['testResults']:
            fn=t['name'].split('/packages/')[1].replace('layout/test/','').replace('testkit/test/','testkit ')
            for a in t['assertionResults']:
                if a['status']=='failed':
                    m=strip((a['failureMessages'] or ['?'])[0]).split('\n')[0].replace('AssertionError: ','').replace(' // Object.is equality','').replace('`',"'").replace('|','/')
                    ti=a['title'].replace('`',"'").replace('|','/')
                    o.setdefault(fn,[]).append((ti if len(ti)<=90 else ti[:88].rstrip()+' …', m if len(m)<=120 else m[:118].rstrip()+' …'))
    return o
def listing(w):
    L=[]
    for fn,rs in reds(w).items():
        L.append(f'* `{fn}`:'); L+= [f'  * {t} — *{m}*' for t,m in rs]
    return '\n'.join(L)
row=open(S+'choices.row').read().rstrip('\n')
shift=('groups of houses of two or three districts 641 → 0 (of 1 502, 243 towns); districts outside above top + floor 83 on 77 towns → 12 on 12, each one coarse face, the largest 39.4 → 32.9 ha; '
 'rows of plots at the wall without a district 2 → 0; remainders inside the last wall under 1 000 m² 6 → 1 (its neighbours water and open ground alone; a river bank’s seed on 33 m² stands beside it); districts outside 5 219 → 4 610, inside 5 954 → 5 950, '
 'even with N_d / one below / one above 175 / 155 / 95 → 175 / 157 / 93. Moved, by a digest of S6’s output and one of L0 to L2: 243, 72, 2 and 5 towns by (1) to (4) alone, 275 by all, none without its fault; 150 keep every byte.')
for a,b in (('@N@','425'),('@SHIFT@',shift),('@REF@','0 → 0, none by S6 or before it')):
    assert row.count(a)==1; row=row.replace(a,b)
f=P+'docs/build/choices.md'; t=open(f).read(); assert '| C-0792 |' not in t
L=t.split('\n'); i=[k for k,l in enumerate(L) if l.startswith('| C-0791 |')]; assert len(i)==1
L.insert(i[0]+1,row); open(f,'w').write('\n'.join(L))
notes=f'''
**Measured on 425 whole towns** (S1 to S6, the session's list; `fold.py`, `named.py` over `census/`; S6's batch six times on each town's arena). Every line alone has the trial's digests on all 425;
so have all four together on 423, and on the other two (relief-3000 14 with drawn rings, with and without `coarse`) the trial's all-four column holds an earlier form of LINE 3 (its README): here they keep the base's bytes.

| | base | LINE 1 | LINE 2 | LINE 3 | LINE 4 | all four |
|---|---|---|---|---|---|---|
| groups of two or three districts, of 1 502 | 641 | 0 | 641 | 641 | 641 | 0 |
| districts outside above top + floor (towns) | 83 (77) | 83 (77) | 12 (12) | 83 (77) | 83 (77) | 12 (12) |
| the largest outside, ha | 39.4 | 39.4 | 32.9 | 39.4 | 39.4 | 32.9 |
| districts inside under 1 000 m² | 7 | 7 | 7 | 7 | 2 | 2 |
| districts outside | 5 219 | 4 577 | 5 250 | 5 221 | 5 219 | 4 610 |
| districts inside | 5 954 | 5 954 | 5 954 | 5 954 | 5 950 | 5 950 |
| inside against N_d: even / one below / one above | 175/155/95 | 175/155/95 | 175/155/95 | 175/155/95 | 175/157/93 | 175/157/93 |
| towns moved (with the fault) | — | 243 (243) | 72 (77) | 2 (2) | 5 (7) | 275 |

No town moves without the fault of the line that moves it. Every district is one connected piece, no land is without an owner, on all.

**The named bars.**
* *LINE 1:* flat 9 outside 22 → 16 by this line alone (6 groups in parts → 0), flat 2 17 → 15 (2 → 0), relief-60 64 with drawn rings 22 → 19 (2 → 0).
* *LINE 2,* the largest outside in ha: river 5 at 400 ha 32.1 → 25.5 (bound 26.8), flat 2 27.8 → 23.8 (26.7), relief-60 70 with drawn rings 33.8 → 25.9 (26.6), relief-3000 13 with drawn rings 39.4 → 23.0 (25.8).
  Inside the wall not one figure moves by it.
* *LINE 3:* flat 9's row, 2 873 m² at (−416, 800) m, 19.2 m wide by its own outline, 7.2 m on the wall's line, is a district and S8 cuts it: one block of 2 461 m². Relief-60 78 with drawn rings, 3 104 m² at
  (−11, −856) m: two blocks of 1 575 and 531 m². On both towns S8 refuses nothing and leaves no face `unresolved` (`s8/`). Flat 2, 50 and 56 and relief-60 10 keep every byte by this line, relief-3000 14 too.
* *LINE 4,* the least district inside in m²: relief-60 64 with drawn rings 134 → 16 836 (17 districts → 16 for 16), river 22 at the test size 731 → 26 378 (7 → 6 for 6), relief-60 2 at the test size 23 → 25 302 (5 → 4 for 5),
  river 2 at 240 ha 165 → 9 082 (16 → 15 for 16), river 6 at 240 ha 226 → 21 326 (17 → 17 for 16).

**The same bytes twice.** 19 of these towns were run once more on the plain tree, in a process of their own: the census's digests on 19 of 19 (a twentieth, flat 1 with drawn rings, is not on the list). 66 made towns that are told of no
ribbon: the base's output on every one (`ab-base.txt` = `ab-tree.txt`).

**The refusal census (J264)** on the 425 towns, S1 to S6: 0 → 0, and no bug recorded; the six batches of each town commit too. No lawful class is left refused in S6.

**What stays, known to the round and no failing line.** The 12 single coarse faces outside above the bound (relief-3000 14 twice and 20, with drawn rings; river at the test size 1, 8, 12, 13, 20, 21, 25, 28, 29); inside, 22 m² on
relief-60 197 (`coarse`, drawn rings), with water and open ground alone round it, and 33 m² on relief-60 1 with drawn rings, a river bank's own seed.

**THE SEAM FOR THE SESSION** (LINE 3; not edited here). In `packages/layout/test/growth/s5ab/towns-case.ts` the three lines
```
        // Flat 9's third row, 65 m long: its ground touches the wall's line for a few metres beside the gate, so that S6 asks 20 m of
        // width of it and not 10, and at 19.5 m the wall's strip takes it (M0-e-04's rule; told in the item's notes).
        expect(open).toEqual(name === 'flat' && seed === 9 ? ['way:19'] : []);
```
become the one line
```
        expect(open).toEqual([]);
```
With it `towns-flat.test.ts` is green in the lane's mirror (11 of 11, `pin.log`); without it 'flat 9' is this round's one red.

**Gates, on the final files.** `install --frozen-lockfile`, build, lint (with its probe-red check) and scan (0 unreviewed) exit 0. **The scan tests** (every test file of `packages/layout/test` that reads sources; 1 000 runs, seed
779804154): 21 files, 260 of 260. RELATED@1000 is not run (the session's rule).

**NEAR at full strength** (`test/districts`, `test/pipeline`, testkit's `test/layout/districts`; seed 24978439): 33 files, 364 passed, 10 red, all the base's. The eight of layout stand in `reds-j3e.txt` with the same words; the list does not
cover testkit, so its two were run on the base's sources in the mirror at the same seed: red there with the same words (`collinear-base.log`).
{listing('near')}

**The neighbours** (`test/growth`, `test/infill`; 10 runs, seed 779804154): 100 files, 1 008 passed, 57 red. 55 stand in `reds-j3e.txt` with the same words, and none of that list's reds of these folders is missing. The other two:
`towns-flat.test.ts` 'flat 9' is LINE 3's, the seam above; `infill/plan/judge.test.ts` (that folder is not in the list) is red on the base too at this seed with the same words, for its counter wants more than ten splits and ten draws give
one, and green on the tree at full strength (`judge-10-base.log`, `judge-full.log`).
{listing('nb')}

| id | observation | suggested handling | milestone |
|---|---|---|---|
| N-s9-1 | **`collinear-chain.test.ts` has two cases red on the base** (testkit, this item's own folder): the boundary S5 hands on is another one now (seed 1165799859: 116 points and 163 planted for 34 and 46; seed 322: no collinear vertex for two), and each case stops at that count. In the mirror, with the counts written anew, all three cases are green (`collinear-read-anew.log`): S6 takes the planted ring as before, but seed 322 then tests nothing. | The first case's counts read anew on the joined tree; for the second another seed, or an outline laid by hand that does not follow the growth. | M0 |
'''
f=P+'docs/build/checks/M0-e-04-notes.md'; t=open(f).read(); assert 'Measured on 425 whole towns' not in t
open(f,'w').write(t.rstrip('\n')+'\n'+notes)
print(row[:200]); print(notes)
