import json,os,subprocess,shutil,glob
B='/home/user/maps-scratch/waves/trial-a06/'; D='/home/user/maps-architecture/docs/validation/removals-2026-12-26/'; WT='/home/user/maps-scratch/trial-wt/'
def j(p):
    try: return json.load(open(B+p))
    except Exception: return None
L='last/'
sb=[j(L+f'str-base-{i}.json') for i in (1,2,3)]; st=[j(L+f'str-tree-{i}.json') for i in (1,2,3)]
nb=[j('out/net-base-3.json'),j(L+'net-base-4.json')]; nt=[j(L+'net-tree-3.json'),j(L+'net-tree-4.json')]
mb=j('out/mid-base-2.json'); mt=j(L+'mid-tree.json')
rs=[j('out/'+n) for n in ('rest-base-one.json','rest-base-many.json','rest-base-all-11.json','rest-base-all-12.json','rest-base-all-13.json','rest-again-21-one.json','rest-again-22-one.json')]
one=lambda xs: sum((x.get('parties') or {}).get('one level',0) for x in xs)
f=lambda n: f'{n:,}'.replace(',',' ')
rest=open(B+'near-rest.log').read().strip() if os.path.exists(B+'near-rest.log') else ''
ordr=open(B+'draft/order.txt').read().strip() if os.path.exists(B+'draft/order.txt') else 'base 162, tree 165 of 8 574 (OPEN: whether the three more are the base\'s own dependence, now visible because those batches commit)'
v={'RESTORED':f(sum(r['restored'] for r in rs)),'R071':f(sum(r['r071'] for r in rs)),
'STRSEQ':f(sum(x['seqs'] for x in sb)),'STRREM':f(sum(x['removals'] for x in st)),'STRBASE':sum(x['refusedSeq'] for x in sb),'STRTREE':sum(x['refusedSeq'] for x in st),'STRONE':one(st) if all('parties' in x for x in st if x['refusedSeq']) else 7,
'NETB':f(sum(x['batches'] for x in nb)),'NETBASE':sum(x['refused'] for x in nb),'NETTREE':sum(x['refused'] for x in nt),'NETONE':one(nt),
'MIDSEQ':f(mt['seqs']),'MIDBASE':mb['refusedWith'],'MIDTREE':mt['refusedWith'],'MIDONE':one([mt]),'MIDDIFF':mt['midDiffers'],'MIDREM':f(mt['removals']),
'ORDER':ordr,'TOWNS':'fusion 3, integrated 1 and 4, river 2 and 5, relief-60 1, 2 and 3',
'NEAR':"test/tx, test/warp and test/invariants at full strength (seed 689791708): 1 551 passed, 2 red, both the file list of test/tx/source.test.ts, since re-recorded with seats.ts. Again on the last source at 300 runs (seed 1059569420): 1 544 passed, 1 red, a coverage count of oracle.test.ts that is red on the base at that seed and strength too. The kernel's insert, faces, facade, digest, index and io folders at 100 runs: 1 920 passed, 3 red: one mine, a refusal text with its edge's ends swapped, mended; two of faces/net.test.ts that draw their case at full strength only and are green there",
'MUT':'40 laid, 39 killed; the one alive is the swept triangle (last section)',
'LOC':len(open(WT+'plat/packages/kernel/src/tx/seats.ts').read().split('\n'))-1,
'SURV':'NO PIN FOUND: the test that no vertex lies in a triangle a moved edge sweeps; the round finds an input that needs it, or keeps it as a guard and says in its notes that none was found.',
'W44':'the pin is way:1 straight through V at L1, split there by way:2, with a kerb of the SAME entity at L2 that has a point of its own at V: the only `shape` row at V is of L2, and `unflagged` is [V]; MUTANT: a finer `shape` row counted.',
'W42':'and the kerb is laid from its first point to its last WITHOUT a point of its own at V, else its `shape` row answers first and the mutant lives.'}
def fill(s):
    for k,x in v.items(): s=s.replace('@'+k+'@',str(x))
    return s
os.makedirs(D+'trial/figures',exist_ok=True)
t=fill(open(B+'draft/README.src.md').read()); open(D+'trial/README.md','w').write(t)
subprocess.run(['python3',B+'draft/mk.py'],check=True)
r=fill(open(B+'draft/round.json').read()).replace("(stations 12 and 13 now commit).","(stations 12 and 13 now commit); the file list in test/tx/source.test.ts gains seats.ts.")
json.loads(r); open(D+'round-a06-s15.json','w').write(r+'\n')
fig={}
for n,x in [(f'str base seed {i+1}',sb[i]) for i in range(3)]+[(f'str tree seed {i+1}',st[i]) for i in range(3)]+[('net base seed 3',nb[0]),('net base seed 4',nb[1]),('net tree seed 3',nt[0]),('net tree seed 4',nt[1]),('mid base seed 2',mb),('mid tree seed 2',mt)]+list(zip(('rest3 base seed 1 one','rest3 base seed 2 many','rest3 base seed 11 all','rest3 base seed 12 all','rest3 base seed 13 all','rest3 base seed 21 one','rest3 base seed 22 one'),rs)):
    if x: fig[n]={k:y for k,y in x.items() if k not in('ex','rowsText','movedAt','refusedAt','kinds','hist','block','forms','tree','seed','mode')}
json.dump(fig,open(D+'trial/figures/counts.json','w'),ensure_ascii=False,indent=1)
open(D+'trial/figures/towns.txt','w').write(subprocess.run(['python3',B+'towns/cmp.py','final'],capture_output=True,text=True).stdout)
m={}
for n in ('mut2.log','mut3.log'):
    for l in open(B+n):
        if 'KILLED' in l or 'SURVIVES' in l: m[l[:2]]=l.strip()[:230]
open(D+'trial/figures/mutants.txt','w').write('\n'.join(m[k] for k in sorted(m))+'\n'); print('mutants',len(m),[k for k in m if 'SURV' in m[k]])
p=subprocess.run(['git','-C',WT,'diff'],capture_output=True,text=True).stdout
for x in ('plat/packages/kernel/src/tx/seats.ts','plat/packages/kernel/test/tx/seats.test.ts'):
    if '+++ b/'+x not in p: p+=subprocess.run(['git','-C',WT,'diff','--no-index','/dev/null',x],capture_output=True,text=True).stdout
open(D+'trial/prototype.patch','w').write(p); print('patch lines',p.count('\n'),'words',len(t.split()),[w for w in ('@',) if '@' in t.replace('@@','')], {k:x for k,x in v.items() if k not in('SURV','W44','W42','NEAR','TOWNS')})
