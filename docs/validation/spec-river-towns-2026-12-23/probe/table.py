"""Figures of the towns town.mts writes. usage: table.py <jsonl>... [-v]"""
import json,sys,math,statistics as st
sys.path.insert(0,'/home/user/maps-architecture/docs/validation/wall-shape-2026-12-23')
from measure import measure
EDGE='-e' in sys.argv
def near80(r):
    # length of ring (m) that has another part of the ring, over 200 m away along it, within 80 m
    n=len(r); cum=[0]
    for i in range(n): cum.append(cum[-1]+math.dist(r[i],r[(i+1)%n]))
    L=cum[-1]; m=max(8,round(L/20)); pts=[]; i=0
    for k in range(m):
        s=k*L/m
        while cum[i+1]<=s: i+=1
        f=(s-cum[i])/(cum[i+1]-cum[i]); a,b=r[i],r[(i+1)%n]; pts.append((a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1])))
    c=0
    for a in range(m):
        for b in range(m):
            d=abs(a-b); d=min(d,m-d)
            if d*L/m>200 and math.dist(pts[a],pts[b])<80: c+=1; break
    return round(c*L/m)
def figs(ring,gates):
    P=[(x/100,y/100) for x,y in ring]; G=[(x/100,y/100) for x,y in gates]
    f=measure(P,G); f['tongue']=near80(P); return f
def rows(files):
    for fn in files:
        for l in open(fn):
            d=json.loads(l)
            if 'walls' not in d: yield d,None,None; continue
            if EDGE:
                for q in d['stages']:
                    if q['walled'] and q['outline']:
                        w=next((x for x in d['walls'] if x['stage']==q['k']),None)
                        if w: yield d,w,figs(q['outline'],w['main']+[p for g in w['water'] for p in g])
                continue
            for w in d['walls']: yield d,w,figs(w['ring'],w['main']+[p for g in w['water'] for p in g])
if __name__=='__main__':
    files=[a for a in sys.argv[1:] if a[0]!='-']; v='-v' in sys.argv
    agg={}
    bad={}
    for d,w,f in rows(files):
        key=(d['kind'],d['r'],d.get('tag',''))
        if w is None or d['log']: bad.setdefault(key,[]).append((d['seed'],(d.get('thrown') or '')[:90],[x[:160] for x in d.get('log',[])]))
        if w is None: continue
        agg.setdefault(key+(w['stage'],),[]).append((d['seed'],f,w))
        if v: print(d['kind'],d['seed'],'r',d['r'],d.get('tag',''),'wall',w['stage'],{k:f[k] for k in ('m','o60','o80','i60','tip','notch','turn25','hull','tongue')},'gates',len(w['main']),'+',len(w['water']),'off',w['off'])
    med=lambda x: round(st.median(x),3)
    for k in sorted(agg):
        a=[x[1] for x in agg[k]]; ws=[x[2] for x in agg[k]]; km=sum(x['m'] for x in a)/1000
        print(*k,'| n',len(a),'| m',med([x['m'] for x in a]),'| o60 sum',sum(x['o60'] for x in a),'per km',round(sum(x['o60'] for x in a)/km,2),'o80',sum(x['o80'] for x in a),'| tip med',med([x['tip'] for x in a]),'worst',min(x['tip'] for x in a),'| notch worst',min(x['notch'] for x in a),'| turn med',med([x['turn25'] for x in a]),'max',max(x['turn25'] for x in a),'| hull med',med([x['hull'] for x in a]),'max',max(x['hull'] for x in a),'| tongue',sum(x['tongue'] for x in a),'| off',sum(w['off'] for w in ws),'| gates',sum(len(w['main']) for w in ws),'+',sum(len(w['water']) for w in ws))
    for k in sorted(bad):
        print('REFUSED',k)
        for b in bad[k]: print('   ',b)
