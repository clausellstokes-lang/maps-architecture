import json,glob
S='/home/user/maps-scratch/waves/build-M0-s-02-s2/'
N='/home/user/maps-architecture/plat/docs/build/checks/M0-s-02-notes.md'
reds={}
for g in sorted(glob.glob(S+'others/*.json')):
    for r in json.load(open(g))['testResults']:
        for a in r['assertionResults']:
            if a['status']=='failed': reds.setdefault(r['name'].split('/plat/')[-1],[]).append(a['title'])
B='B'; C='C'; X='not in reds.md'
cls={'bentcut-ng/':'B','fusion-ng/':'B','bentcut/fcut':'C','bentcut/signature':'C','determinism/pair':X+': its case (an address handed on before the mint) is no longer met at seed 6, 0 where at least 1 is wanted',
'fusion/drift':'D there; here river seed 2 no longer meets its case','holedStars':'C','fabric/holes':'C','partSeeds':'C','splitSeeds':'C (reds.md names seed 2; seed 4 no longer splits either)','plan/ladder':'C','planner/corner':'B',
'edge/repins':'B','ladders/coverage':"B there; here a fixture no longer reaches its rung (`a@attempt>=1`), as in rungs-s8",'ladders/plain':'B',
'rungs-s8':"C; reds.md counts 5: 'cut/antenna' and 'plain/s8-convex' are not among those it describes",'abandon':'C','relocate':"C (#330, #464); the property is not in reds.md, see below",'squared':'C'}
base=('bentcut/planner-scalars','site/summary','s5cd/trim','plan/judge')
new=[f for f in reds if not any(b in f for b in base)]; old=[f for f in reds if f not in new]
n=sum(len(reds[f]) for f in new); m=sum(len(reds[f]) for f in old)
assert (n,m)==(47,5),(n,m)
t=lambda s:s.replace('|','\\|')
o=['','**The tests of other items that are red by the new numbers, for M0-b-03 S13** (addendum (B); not repaired). The 368',
'related test files of other items, once, at PLAT_FUZZ_RUNS=10 and seed 20261225: 4 546 passed, 52 red. Each red file was',
"run again alone at one worker, on this tree and on a copy of the round's base: all 52 are red alone; %d in %d files are green"%(n,len(new)),
'on the base, %d in %d files are red there too. The classes are those of docs/validation/s8-switch-2026-12-25/reds.md, which'%(m,len(old)),
'was taken with the new cutter in the stage; here the old ladder still cuts, so the counts of a file can differ.','',
'| file | red | class | tests |','|---|---|---|---|']
for f in new:
    k=[v for q,v in cls.items() if q in f]; assert len(k)==1,(f,k)
    o.append('| %s | %d | %s | %s |'%(f,len(reds[f]),k[0],'; '.join('"%s"'%t(x) for x in reds[f])))
o+=['',"The property of relocate.test.ts is no throw and no refusal: its 24 draws, run unshrunk on both trees, all return. At draw 21",
'one face (depth 3, outcome cut, 2 faces after) takes 7 kernel calls where the test allows 6; on the base no draw passes 6.',
'S13 reads this bound with the new cutter in the stage: it is a count to be held, not a drawn case to be replaced.','',
'Red on the base too, with the same message, and so not by the new numbers:','',
'| file | red | known as | tests |','|---|---|---|---|']
kn={'planner-scalars':'red at 10 runs (a count of cases met); reds.md: deleted by S13','site/summary':'the canary (J772 (7))','s5cd/trim':'Q296','plan/judge':'red at 10 runs (a count of cases met); reds.md says the same'}
for f in old:
    o.append('| %s | %d | %s | %s |'%(f,len(reds[f]),[v for q,v in kn.items() if q in f][0],'; '.join('"%s"'%t(x) for x in reds[f])))
s=open(N).read(); assert 'for M0-b-03 S13**' not in s
open(N,'w').write(s.rstrip('\n')+'\n'+'\n'.join(o)+'\n')
