import sys
R='/home/user/maps-architecture/'; OUT={}
def rd(p): return OUT.get(p) or open(R+p,encoding='utf-8').read()
def sub(p,a,b):
    t=rd(p); assert t.count(a)==1,(p,t.count(a),a[:90]); OUT[p]=t.replace(a,b)
sub('tools/session/roundcount.py',"'M0-c-01 S25': 'steep ground',","'M0-c-01 S25': 'steep ground', 'M0-c-04 S25': \"the shared line's second pass\",")
sub('tools/session/roundcount.py',"'named towns 1': 'recorded towns', ","")
sub('tools/session/roundcount.py',"BATCHES = {'batch 3': '7ccbfacd9'}","BATCHES = {'batch 3': '7ccbfacd9', 'named towns 1': '7e56dc1b9'}")
H='tools/session/seat/HANDBOOK.md'
sub(H,"23 (25, child HS), 8 = the contracts round, 21 was S14's; free 12, 18, from 26.","23 and 25 (26, 27; child HS), 8 = the contracts round (28, child HV), 21 was S14's; free 12, 18, from 29.")
P='docs/PROGRESS.md'; L=rd(P).split('\n')
row=("| J914 | **M0-c-04 S16 (WALLS THAT COME NEAR SHARE ONE LINE): THE CLOSING CHECK SAYS FAIL ON ONE LINE OF SOURCE; IT RIDES WITH S23 AS A SECOND LEG, M0-c-04 S25 (child HS).** "
"Child GY's last hand-back, wip/child-c04s16-check-done @ e037b09e1 (verdict plat/docs/build/checks/M0-c-04-s16.md, L-1353). The core of the round is confirmed (growth/shared.ts: 3 900 made pairs, no fault; 37 of 42 mutants killed). **(A)** Four of the check's 227 towns share a line on their first edge and lose it on the second, which stands all the same (river CITY 25 with the centre moved to 25 and 45 m, river 114 at 30 ha, relief-60 CITY 8): the second edge may stand only where the wall laid on it still has the shared line. **(B)** One missing test (river CITY 8: the later wall's eight gates). Both are bound word for word as S25 on S23's landed tree, one closing check over both legs, further rounds 26 and 27. "
"Counted beside it: roads the later stages leave out over 222 towns are 88 before S16, 110 with it, 81 without its second pass; M0-c-04 S17 brings such roads from 27 to 1 on 168 towns, so it is read again on the tree that holds S17. Two lines kept: 4 of 105 near towns of city size. The study's folder stands on this line in its last state (docs/validation/walls-at-rivers-2026-12-25/: probe/, after-s16/, for-m1.md). "
"| the fault lies in the functions S23 is changing now; two seats in one file would cost a merge, and one check can judge both | S25 as a round of its own after S23 |")
i=max(j for j,l in enumerate(L) if l.startswith('| J913 ')); assert row.count(' | ')==3,row.count(' | ')
L.insert(i+1,row); OUT[P]='\n'.join(L)
Q='docs/M0-FIX-QUEUE.md'; q=rd(Q).split('\n')
def state(k,s):
    n=[i for i,l in enumerate(q) if l.startswith('| %s |'%k)]; assert len(n)==1; l=q[n[0]].rstrip(); q[n[0]]=l[:-1].rstrip()+' STATE 2026-12-26 (J914): '+s+' |'
state('Q339',"M0-c-04 S16's closing check: one line of source left (the second pass loses the shared line in 4 of 227 towns), bound as M0-c-04 S25 behind S23 (child HS).")
OUT[Q]='\n'.join(q)
if 'write' in sys.argv:
    for p,t in OUT.items(): open(R+p,'w',encoding='utf-8').write(t)
    print('written',len(OUT))
else: print('dry',{p.split('/')[-1]:len(t) for p,t in OUT.items()})
