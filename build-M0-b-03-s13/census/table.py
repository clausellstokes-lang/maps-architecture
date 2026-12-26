import json,sys
R=[json.loads(l) for l in open('/home/user/maps-scratch/waves/build-M0-b-03-s13/census/city.jsonl')]
R=[r for r in R if 's8' in r]
order={'flat':0,'river':1,'relief-60':2,'relief-60c':3,'relief-3000':4,'relief-3000c':5,'fusion':6}
R.sort(key=lambda r:(order[r['kind']],r['seed']))
def why(r,k): return sum(v for q,v in r['why'].items() if k in q)
fam={}
for r in R: fam.setdefault(r['kind'],[]).append(r)
print('| town | S8 s | quarters | blocks | block land ha | a hectare | middle m2 | over 7 000 m2 | their land | courts, ha | uncut, ha | no edge | far from a road | refused | commit | lost | off-rings, across-tip | most tries | S9 beyond, drift |')
print('|'+'---|'*19)
for k,rs in fam.items():
    for r in rs:
        un=r['byHow'].get('unresolved',[0,0]); wc=r['byHow'].get('work_cut',[0,0])
        print(f"| {k} {r['seed']} | {r['s8']} | {r['districts']} | {r['blocks']} | {r['ha']} | {r['perHa']} | {r['median']} | {r['big']} ({100*r['big']/r['blocks']:.2f} %) | {r['bigHa']} ({100*r['bigHa']/r['ha']:.2f} %) | {r['byHow'].get('court',[0,0])[0]}, {r['byHow'].get('court',[0,0])[1]} | {un[0]}, {un[1]}{'; work '+str(wc) if wc[0] else ''} | {r['noEdge']} | {len(r['farRoad'])} | {len(r['refused'])} | {len(r['commits'])} | {r['lost']} | {why(r,'off-rings')}, {why(r,'across-tip')} | {r['tries']} | {r['s9']['beyond']}, {r['s9']['driftBeyond']} |")
def tot(rs,n): 
    ha=sum(r['ha'] for r in rs); b=sum(r['blocks'] for r in rs)
    print(n,len(rs),'blocks',b,'ha',round(ha,1),'perHa',round(b/ha,3),'big',sum(r['big'] for r in rs),round(100*sum(r['big'] for r in rs)/b,2),'land',round(sum(r['bigHa'] for r in rs),2),round(100*sum(r['bigHa'] for r in rs)/ha,2),'lanes',sum(r['lanes'] for r in rs),'km',round(sum(r['laneKm'] for r in rs),1),'courts',sum(r['byHow'].get('court',[0,0])[0] for r in rs),round(sum(r['byHow'].get('court',[0,0])[1] for r in rs),2),'unres',[(r['kind'],r['seed'],r['unresolved']) for r in rs if r['unresolved']])
for k,rs in fam.items(): tot(rs,k)
tot([r for r in R if r['kind'] not in ('fusion','relief-3000c')],'THIRTY'); tot(R,'ALL')
