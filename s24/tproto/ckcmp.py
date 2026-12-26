# ckcmp.py today.jsonl plain.jsonl : failures, and each row of detail pooled over the towns, plain against today's
import json,sys
def rd(f):
    d={}
    for l in open(f):
        if l[0]!='{': print('??',l[:200]); continue
        r=json.loads(l); d[r['town']]=r
    return d
a,b=rd(sys.argv[1]),rd(sys.argv[2])
for n,d in (('today',a),('plain',b)):
    print(n,len(d),'towns; refused',[t for t in d if 'refused' in d[t] or 'threw' in d[t]],'; with a failed check',[(t,d[t]['bad'][:2]) for t in d if d[t].get('bad')][:12])
both=[t for t in a if t in b and 'faces' in a[t] and 'faces' in b[t]]
for k in ['faces','wallV','gates','setV','stripM2','ways','sec','wayV','wayKm','junctions','districts','blocks','lanes','laneV','laneKm','sharp']:
    x=[a[t].get(k,0) for t in both]; y=[b[t].get(k,0) for t in both]
    if sum(x)==0: continue
    print(k.ljust(10),round(sum(x),2),round(sum(y),2),'%+.2f %%'%(100*(sum(y)/sum(x)-1)),'towns that differ',sum(p!=q for p,q in zip(x,y)),'of',len(both))
for n,d in (('today',a),('plain',b)): print('setback vertex, distance less stated width (cm):',n,'min',min(d[t]['offWidth'][0] for t in both),'| p1',sorted(d[t]['offWidth'][1] for t in both)[len(both)//2],'| median',sorted(d[t]['offWidth'][2] for t in both)[len(both)//2],'| p99',sorted(d[t]['offWidth'][3] for t in both)[len(both)//2],'| max',max(d[t]['offWidth'][4] for t in both))
