#!/usr/bin/env python3
# cmp_census.py [dir]: the census towns before (B) and after (T), family by family — check/M0-e-02-close-s6's own fold.
import json,math,sys,statistics,glob,os
D=sys.argv[1] if len(sys.argv)>1 else '/home/user/maps-scratch/waves/check-M0-e-02/s6/out/census'
def load(p): return {json.loads(l)['id']:json.loads(l) for l in open(p) if l.strip()}
def segs(c): return [math.dist(p,q) for p,q in zip(c,c[1:])]
def ease(w,seg):
    e=w[:]
    for v in range(len(e)-2,-1,-1): e[v]=max(e[v],math.floor(e[v+1]-seg[v]/4+0.5))
    return e
def step(w,seg):
    arc=[0]
    for s in seg: arc.append(arc[-1]+s)
    j=0; q=1.0
    for i in range(1,len(w)):
        while arc[i]-arc[j]>w[j]/2: j+=1
        q=max(q,w[i]/w[j])
    return q
def trap(w,seg): return sum(s*(a+b)/2 for s,a,b in zip(seg,w,w[1:]))
tot={}
def add(k,v=1): tot[k]=tot.get(k,0)+v
allmv=[]; alllen=[]; allarea=[]
fams=sorted({os.path.basename(p)[:-8] for p in glob.glob(D+'/*-B.jsonl')})
for fam in fams:
    B=load(f'{D}/{fam}-B.jsonl'); T=load(f'{D}/{fam}-T.jsonl')
    assert set(B)==set(T), fam
    r=dict(towns=len(B),moved=0,s1refB=0,s1refT=0,dropB=0,dropT=0,retB=0,retT=0,fbB=[],fbT=[],stageBad=0,riverRepDiff=[],courseDiff=[],ctrlDiff=[],easeMismatch=[],narrow=0,
           s13B=0,s13T=0,s16B=0,s16T=0,maxB=0,maxT=0,sitesB=0,sitesT=0,appear=0,go=0,typech=0,sitemoved=0,sitetowns=0,accumDiff=0,heightsSameMoved=0,heightsDiffUnmoved=0,bodyDiff=[],landDiff=0,warnDiff=[],msB=0,msT=0,notes=set())
    mv=[]; ln=[]; ar=[]; trp=[]
    for i in sorted(B,key=lambda s:int(s.split()[-1])):
        b,t=B[i],T[i]
        r['notes'].add(b.get('note','')[:20]); r['notes'].add(t.get('note','')[:20])
        for s,x in (('B',b),('T',t)):
            if not x['s1'] or not x['s1'].get('ok'): r['s1ref'+s]+=1; continue
            r['drop'+s]+=len(x['s1']['dropped']); r['ret'+s]+=1 if x['s1']['retried'] else 0
            if x['s1']['fallbacks']: r['fb'+s].append((i,[(f['id'],f['why'][:60]) for f in x['s1']['fallbacks']]))
            if x['s1']['stageEndBad']: r['stageBad']+=1
            r['ms'+s]+=x.get('s1ms') or 0
        if not (b['s1'] and b['s1'].get('ok') and t['s1'] and t['s1'].get('ok')): continue
        if b['s1']['warnings']!=t['s1']['warnings'] or b['s1']['runWarnings']!=t['s1']['runWarnings']: r['warnDiff'].append(i)
        if json.dumps(b['river'],sort_keys=True)!=json.dumps(t['river'],sort_keys=True): r['riverRepDiff'].append(i)
        if b['accum']!=t['accum']: r['accumDiff']+=1
        if b['land']!=t['land'] or b['bridges']!=t['bridges']: r['landDiff']+=1
        if [(x['id'],x['kind'],x['flowTo']) for x in b['bodies']]!=[(x['id'],x['kind'],x['flowTo']) for x in t['bodies']]: r['bodyDiff'].append(i); continue
        moved=False
        for x,y in zip(b['bodies'],t['bodies']):
            if x['course']!=y['course']: r['courseDiff'].append(i)
            if x['controls']!=y['controls'] or x['nextControl']!=y['nextControl']: r['ctrlDiff'].append(i)
            if not x['w']: continue
            sg=segs(x['course']); wb,wt=x['w'],y['w']
            if ease(wb,sg)!=wt: r['easeMismatch'].append((i,x['id'],sum(1 for p,q in zip(ease(wb,sg),wt) if p!=q)))
            if any(q<p for p,q in zip(wt,wt[1:])): r['narrow']+=1
            qb,qt=step(wb,sg),step(wt,sg)
            r['s13B']+=qb>1.3; r['s13T']+=qt>1.3; r['s16B']+=qb>1.6; r['s16T']+=qt>1.6; r['maxB']=max(r['maxB'],qb); r['maxT']=max(r['maxT'],qt)
            if wb!=wt:
                moved=True
                mv.append(max((q-p)/200 for p,q in zip(wb,wt)))
                ln.append(sum(s for s,p,q,p2,q2 in zip(sg,wb,wt,wb[1:],wt[1:]) if q-p>20 or q2-p2>20)/100)
                trp.append(100*(trap(wt,sg)/trap(wb,sg)-1))
                if isinstance(x['faceArea'],(int,float)) and isinstance(y['faceArea'],(int,float)) and x['faceArea']>0: ar.append(100*(y['faceArea']/x['faceArea']-1))
                else: r['notes'].add('faceArea '+str(x['faceArea'])[:30]+' / '+str(y['faceArea'])[:30])
        if moved: r['moved']+=1
        if b['heights']==t['heights'] and moved: r['heightsSameMoved']+=1
        if b['heights']!=t['heights'] and not moved: r['heightsDiffUnmoved']+=1
        sb,st=b['sites'],t['sites']; r['sitesB']+=len(sb); r['sitesT']+=len(st)
        if len(sb)!=len(st) or [s['water'] for s in sb]!=[s['water'] for s in st]:
            r['appear']+=max(0,len(st)-len(sb)); r['go']+=max(0,len(sb)-len(st)); r['notes'].add('site count differs '+i)
        else:
            m=0
            for p,q in zip(sb,st):
                if p['type']!=q['type']: r['typech']+=1
                if p['arcCm']!=q['arcCm'] or p['at']!=q['at']: m+=1
            r['sitemoved']+=m; r['sitetowns']+=1 if m else 0
    q=lambda v,p: sorted(v)[int(p*(len(v)-1))] if v else None
    print(f"== {fam}: towns {r['towns']}; notes {sorted(r['notes'])}")
    print(f"   S1 refused {r['s1refB']} -> {r['s1refT']}; dropped {r['dropB']} -> {r['dropT']}; retried {r['retB']} -> {r['retT']}; stage-end rows broken (towns, both sides) {r['stageBad']}; fallbacks B {r['fbB']} T {r['fbT']}")
    print(f"   rivers that move {r['moved']}; bank move median/max m {q(mv,.5)} / {q(mv,1)}; course beside a move > 10 cm median/max m {q(ln,.5)} / {q(ln,1)}; committed area % median/max {q(ar,.5)} / {q(ar,1)}; course x width area % median/max {q(trp,.5)} / {q(trp,1)}")
    print(f"   steps > 1.3x: {r['s13B']} -> {r['s13T']}; > 1.6x: {r['s16B']} -> {r['s16T']}; largest {r['maxB']:.3f} -> {r['maxT']:.3f}; narrowing downstream after: {r['narrow']}")
    print(f"   T widths != my easing of B widths: {r['easeMismatch'][:5]} ({len(r['easeMismatch'])}); river report differs {r['riverRepDiff']}; courses differ {r['courseDiff']}; controls differ {r['ctrlDiff']}; bodies differ {r['bodyDiff']}; flowAccum differs {r['accumDiff']}; land/bridges differ {r['landDiff']}; S1 warnings differ {r['warnDiff']}")
    print(f"   ground: same heights though moved {r['heightsSameMoved']}; heights differ though not moved {r['heightsDiffUnmoved']}")
    print(f"   crossing sites {r['sitesB']} -> {r['sitesT']}; appear {r['appear']} go {r['go']} type changed {r['typech']}; moved (arc or point) {r['sitemoved']} in {r['sitetowns']} towns")
    print(f"   S1 ms summed (informative, {r['towns']} towns, side-by-side load) {r['msB']:.0f} -> {r['msT']:.0f}")
    for k in ('towns','moved','s1refB','s1refT','dropB','dropT','retB','retT','s13B','s13T','s16B','s16T','sitesB','sitesT','appear','go','typech','sitemoved','sitetowns'): add(k,r[k])
    tot['maxB']=max(tot.get('maxB',0),r['maxB']); tot['maxT']=max(tot.get('maxT',0),r['maxT'])
    allmv+=mv; alllen+=ln; allarea+=ar
q=lambda v,p: sorted(v)[int(p*(len(v)-1))] if v else None
print('== ALL', tot, 'bank move median/max', q(allmv,.5), q(allmv,1), '; >1 m', sum(x>1 for x in allmv), '>5 m', sum(x>5 for x in allmv), '>10 m', sum(x>10 for x in allmv), '; course median/max', q(alllen,.5), q(alllen,1), '; committed area % median/max', q(allarea,.5), q(allarea,1))
