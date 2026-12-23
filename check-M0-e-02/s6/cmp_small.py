#!/usr/bin/env python3
# cmp_small.py: the small fixtures through runRivers + runS1, before (B) and after (T) — check/M0-e-02-close-s6's own fold.
import json,math,collections,sys,glob
D=sys.argv[1] if len(sys.argv)>1 else '/home/user/maps-scratch/waves/check-M0-e-02/s6/out/small'
def load(ps):
    o={}
    for p in ps:
        for l in open(p):
            if l.strip(): r=json.loads(l); o[r['id']]=r
    return o
B=load(sorted(glob.glob(D+'/B*.jsonl'))); T=load(sorted(glob.glob(D+'/T*.jsonl'))); assert set(B)==set(T), (len(B),len(T))
def segs(c): return [math.dist(p,q) for p,q in zip(c,c[1:])]
def ease(w,seg):
    e=w[:]
    for v in range(len(e)-2,-1,-1): e[v]=max(e[v],math.floor(e[v+1]-seg[v]/4+0.5))
    return e
def jumps(w,seg): return sum(1 for a,b,s in zip(w,w[1:],seg) if b-a>s/4+0.5+1e-6)
C=collections.defaultdict(collections.Counter); ex=collections.defaultdict(list)
for i in B:
    b,t=B[i],T[i]; name,cell,bearing,tr,mouth,seed=i.split(); col=f'{tr} {mouth}'; c=C[col]; c['runs']+=1
    for s,x in (('B',b),('T',t)):
        if 'threw' in x: c['threw'+s]+=1
        elif not x['rivers']['ok']: c['riversRefused'+s]+=1; ex['riversRefused'+s].append((i,x['rivers']))
        else:
            if not x['s1'].get('ok'):
                c['s1Refused'+s]+=1; ex['s1Refused'+s].append((i,str(x['s1'])[:160]))
            else:
                c['dropped'+s]+=len(x['s1']['dropped']); c['retried'+s]+=1 if x['s1']['retried'] else 0; c['fallbackRuns'+s]+=1 if x['s1']['fallbacks'] else 0; c['stageBad'+s]+=1 if x['s1']['stageEndBad'] else 0; c['sites'+s]+=len(x['s1']['sites'])
                c['split'+s]+=1 if any('estuary' in q for q in x['s1']['bodies']) else 0
            c['degraded'+s]+=sum(1 for q in x['rivers']['requested'] if q['delivered']!='full')
            c['bodies'+s]+=len(x['bodies'])
    if 'threw' in b or 'threw' in t or not (b['rivers']['ok'] and t['rivers']['ok']): continue
    if b['rivers']!=t['rivers']: c['riverReportDiff']+=1; ex['riverReportDiff'].append(i)
    if b['accum']!=t['accum']: c['accumDiff']+=1
    if [(x['id'],x['kind'],x['flowTo'],x['course'],x['controls']) for x in b['bodies']]!=[(x['id'],x['kind'],x['flowTo'],x['course'],x['controls']) for x in t['bodies']]: c['bodyDiff']+=1; ex['bodyDiff'].append(i); continue
    mv=False
    for x,y in zip(b['bodies'],t['bodies']):
        sg=segs(x['course'])
        if x['w']!=y['w']: mv=True; c['moved '+x['kind']]+=1
        if any(q<p for p,q in zip(y['w'],y['w'][1:])): c['narrowT']+=1; ex['narrowT'].append((i,x['id']))
        if any(q<p for p,q in zip(x['w'],y['w'])): c['belowBefore']+=1
        est = mouth=='estuary' and x['kind']=='river'
        if not est:
            if ease(x['w'],sg)!=y['w']: c['easeMismatch']+=1; ex['easeMismatch'].append((i,x['id']))
            c['jumpB']+=1 if jumps(x['w'],sg) else 0; c['jumpT']+=1 if jumps(y['w'],sg) else 0
        else:
            # upstream of the last 400 m the estuary has no part: there the after widths are my easing of the before's ...
            arc=[0]
            for s in sg: arc.append(arc[-1]+s)
            cut=arc[-1]-40000
            e=ease(x['w'],sg)
            # ... wherever the eased value at the first estuary vertex is itself unchanged (else the estuary's factor of the eased width feeds back)
            c['estRivers']+=1
    if mv: c['runsMoved']+=1
    sb,st=b.get('s1',{}),t.get('s1',{})
    if sb.get('ok') and st.get('ok'):
        if sb['dropped']!=st['dropped']: c['droppedDiff']+=1; ex['droppedDiff'].append((i,sb['dropped'],st['dropped']))
        if sb['fallbacks']!=st['fallbacks']: c['fallbacksDiff']+=1; ex['fallbacksDiff'].append((i,[(f['id'],f['why'][:50]) for f in sb['fallbacks']],[(f['id'],f['why'][:50]) for f in st['fallbacks']]))
        if sb['bodies']!=st['bodies']: c['s1BodiesDiff']+=1; ex['s1BodiesDiff'].append((i,sb['bodies'],st['bodies']))
        kb=collections.Counter((q[0],q[1]) for q in sb['sites']); kt=collections.Counter((q[0],q[1]) for q in st['sites'])
        if len(sb['sites'])!=len(st['sites']): c['siteCountDiff']+=1; ex['siteCountDiff'].append((i,len(sb['sites']),len(st['sites'])))
        elif kb!=kt: c['siteTypeDiff']+=1
        if sb['warnings']!=st['warnings']: c['s1WarnDiff']+=1
tot=collections.Counter()
for col in sorted(C):
    print('==',col,dict(sorted(C[col].items()))); tot.update(C[col])
print('== ALL',dict(sorted(tot.items())))
for k,v in ex.items(): print('--',k,len(v)); [print('     ',x) for x in v[:12]]
