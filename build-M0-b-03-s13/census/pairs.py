import json,random
random.seed(1)
R={}
for l in open('/home/user/maps-scratch/waves/build-M0-b-03-s13/census/pairs.jsonl'):
    r=json.loads(l)
    if 's8' in r: R[(r['form'],r['kind'],r['seed'])]=r
    else: print('none',r['form'],r['kind'],r['seed'],r.get('none') or r.get('thrown','')[:100])
T=[k[1:] for k in R if k[0]=='new' and ('arena',)+k[1:] in R]; print(len(T))
same=sum(R[('new',)+t]['rootS6']==R[('arena',)+t]['rootS6'] for t in T); print('same input',same)
f={'blocks':lambda r:r['blocks'],'ha':lambda r:r['ha'],'lanes':lambda r:r['lanes'],'laneKm':lambda r:r['laneKm'],'big':lambda r:r['big'],'bigHa':lambda r:r['bigHa'],'junctions':lambda r:r['nodes'],'four':lambda r:r['four'],'five+':lambda r:r['five'],'dead':lambda r:r['dead'],'court':lambda r:r['inner'].get('court',0),'rear':lambda r:r['inner'].get('rear_plots',0),'court+rear':lambda r:r['inner'].get('court',0)+r['inner'].get('rear_plots',0),'back_lane':lambda r:r['inner'].get('back_lane',0),'alley':lambda r:r['inner'].get('through_alley',0),'back+alley':lambda r:r['inner'].get('through_alley',0)+r['inner'].get('back_lane',0),'uncut ha':lambda r:sum(v[1] for k,v in r['byHow'].items() if k!='stop'),'unresolved':lambda r:len(r['unresolved']),'thin<12':lambda r:r['thin'][3][1],'s8 s':lambda r:r['s8'],'refused':lambda r:len(r['refused']),'commit':lambda r:r['commit'],'s9beyond':lambda r:r['s9']['beyond'],'s9drift':lambda r:r['s9']['driftBeyond'],'small<600':lambda r:r['small6'],'sharp lanes':lambda r:r['form2']['sharp'],'curved lanes':lambda r:r['form2']['curved'],'straight lanes':lambda r:r['form2']['straight'],'noEdge':lambda r:r['noEdge'],'far':lambda r:len(r['farRoad']),'most calls':lambda r:r['most']}
for n,g in f.items():
    a=sum(g(R[('arena',)+t]) for t in T); b=sum(g(R[('new',)+t]) for t in T)
    d=[]
    if a:
        for _ in range(2000):
            s=[random.choice(T) for _ in T]; x=sum(g(R[('arena',)+t]) for t in s); d.append((sum(g(R[('new',)+t]) for t in s)/x-1)*100 if x else 0)
        d.sort(); print(f"{n:11} {a:9.1f} {b:9.1f} {100*(b/a-1):+6.1f} %  [{d[50]:+.1f}, {d[1949]:+.1f}]")
    else: print(n,a,b)
print([ (t,R[('new',)+t]['s9']['misses']) for t in T if R[('new',)+t]['s9']['beyond']+R[('new',)+t]['s9']['driftBeyond']])
