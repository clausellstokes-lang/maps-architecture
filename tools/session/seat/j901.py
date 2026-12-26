import sys,json,re
R='/home/user/maps-architecture/'; J3='98459f59691fa6152bdf4eac5fcff233fec410ad'; OUT=[]
def one(t,a,b):
    assert t.count(a)==1,(t.count(a),a[:100]); return t.replace(a,b)
p=R+'docs/PROGRESS.md'; L=open(p,encoding='utf-8').read().split('\n')
row=("| J901 | **THE STRIPS OF THE WALLS ON STEEP GROUND ARE FINISHED (M0-c-01 S7 and M0-c-02 S8, child GD): BOTH PASS, AND BOTH STAND ON THE INTEGRATION TREE.** Three towns of 96 that got no wall get one, none is newly refused; along a road the strip beside a wall is cut once, along the road that stands; 48 of the checker's own 48 planted faults are caught. **(1)** The one red it leaves in another item's test (bench/test/fusion/drift.test.ts, river seed 4: a needle 1.9 m long on one block that the last union blunts) is no failing line: a pin of one named town, whose town has moved again on the integration tree, where that needle is gone and the same test's other pin of that town no longer finds its place. Named towns' pins are made anew once, on the last tree, by this seat. **(2)** The loaned files (growth/boundary.ts, pipeline/base.ts, four tests) are held on the integration tree by their owners' records. **(3)** N-143, N-149 (two relief-3000 CITY towns, 3 and 4, where two gates' roads share a stretch and the strip is cut once a gate: a loose run of 169 m on 4): Q360, class 2, one corridor over the union of the routes that share a road; read first on the last tree, for the twin gates' rules came later. **(4)** N-148: near.sh answers green when a job of its own table matches no case; class 3, with the next edit of that script. **(5)** The check of M0-c-03 S7 (roads that end at the map's edge) finds the source right and two tests missing; its session writes the two and stops there, no second check (J890 (1)) | Child GD's hand-back (wip/child-c02s8 @ 555181c60), `checks/M0-c-02-s8.md`, `checks/M0-c-03-s7.md` on wip/child-c03s7 | Say that the needle of river 4 is to be mended before the one change |")
k=max(i for i,l in enumerate(L) if l.startswith('| J900 |')); assert row.count(' | ')==L[k].rstrip().count(' | '),row.count(' | '); L.insert(k+1,row); OUT.append((p,'\n'.join(L)))
p=R+'docs/M0-FIX-QUEUE.md'; L=open(p,encoding='utf-8').read().split('\n')
q="| Q360 | CLASS 2: two towns. Where two gates' roads share a stretch each gate has a corridor of its own for the strips beside the wall, so a strip line can run on loose there: relief-3000 `default` CITY 4, 169 m and a straight side of 113.5 m; CITY 3, 21 m (a graze). Both towns are laid. | M0-c-02 S8 and its closing check (N-143, N-149 on the integration tree) | one corridor over the union of the routes that share a road | M0-c-02's next round, after the chain | OPEN; counted first on the chain's last tree, where roads that meet are one road |"
assert q.count(' | ')==5; k=max(i for i,l in enumerate(L) if l.startswith('| Q359 |')); L.insert(k+1,q); OUT.append((p,'\n'.join(L)))
p=R+'docs/HANDOFF.md'; t=open(p,encoding='utf-8').read(); t=one(t,'2026-12-25 20:35Z (J900)','2026-12-25 20:58Z (J901)')
m=set(re.findall(r'wip/wall-joined-3` @ [0-9a-f]{7,40}',t)); assert len(m)==1
for x in m: t=t.replace(x,'wip/wall-joined-3` @ '+J3[:9])
OUT.append((p,t))
p=R+'workflows/lane-prompts/session-seats/children/live.json'; d=json.load(open(p,encoding='utf-8')); n=0
for c in d['children']:
    if c['letter']=='GD': c['state']="done: M0-c-01 S7 and M0-c-02 S8 both PASS; wip/child-c02s8 @ 555181c60, joined on J3"; n+=1
assert n==1; OUT.append((p,json.dumps(d,ensure_ascii=False,indent=1)))
print('dry ok')
if 'write' in sys.argv:
    for p,t in OUT: open(p,'w',encoding='utf-8').write(t)
    print('written')
