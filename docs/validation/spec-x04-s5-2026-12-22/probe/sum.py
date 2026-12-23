import json,sys,statistics as S
for f in sys.argv[1:]:
    R=[json.loads(l) for l in open(f)]; print('##',f,len(R),'towns; fail',[r['town'] for r in R if r.get('fail')],'bugs',[(r['town'],r['bugs'],r['refusals']) for r in R if r.get('bugs')])
    print('reference row broken:',[(r['town'],k,s['bad']) for r in R for k,s in r['st'].items() if s['nbad']])
    print('junction row:',[(r['town'],r['arms']) for r in R if r['arms']]); print('oracle:',[(r['town'],k,s['oracle']) for r in R for k,s in r['st'].items() if s.get('oracle')])
    print('stage | towns | stage ms med | both med / p95 / max | walk med / max | bare med | arms med/max | refs med | live med | subjects min-max | pending')
    tot={}
    for k in ('S1','S3','S4','S5','S6','S8'):
        X=[r['st'][k] for r in R if k in r['st']]
        if not X: continue
        g=lambda n:sorted(x[n] for x in X if n in x); m=lambda n:S.median(g(n)); q=g('ms')
        print(k,'|',len(X),'|',round(m('stage')),'|',m('ms'),'/',q[int(.95*(len(q)-1))],'/',q[-1],'|',m('walk'),'/',g('walk')[-1],'|',m('bare'),'|',(S.median(g('armMs')),g('armMs')[-1]) if g('armMs') else '-','|',m('refs'),'|',m('live'),'|',g('subjects')[0],'-',g('subjects')[-1],'|',m('pending'))
    t=sorted(sum(s['ms']+s.get('armMs',0) for s in r['st'].values()) for r in R); w=sorted(sum(s['stage'] for s in r['st'].values()) for r in R); print('per town ms: med',round(S.median(t),1),'max',round(t[-1],1),'of',round(S.median(w)))
    P=[p for r in R for p in r.get('pruned') or []]; print('trimmed',sum(p.get('trimmed',0) for p in P),'pruned',sum(p.get('pruned',0) for p in P))
