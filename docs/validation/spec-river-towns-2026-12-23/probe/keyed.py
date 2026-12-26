import json,math
T={}
for l in open('../out/key.jsonl'):
    d=json.loads(l)
    if 'walls' in d: T[(d['seed'],d['tag'])]=d
ang=lambda p:math.degrees(math.atan2(p[0],p[1]))%360
for key in ('','KEYED=1,','KEYED=2,'):
    n=m=q=qm=c=0
    for s in range(1,11):
        a,b=T.get((s,key+'HA=220')),T.get((s,key+'HA=222'))
        if not a or not b: continue
        c+=1
        for p in b['walls'][0]['main']: n+=1; m+=min(abs((ang(p)-ang(x)+180)%360-180) for x in a['walls'][0]['main'])>3
        for k in (1,2):
            X=[r['pick'] for r in a['stages'][k]['roads']]
            for r in b['stages'][k]['roads']: q+=1; qm+=min([abs((r['pick']-x+180)%360-180) for x in X] or [999])>3
    print(key or 'today','towns',c,'first-wall gates',n,'at another bearing (over 3 deg)',m,'| later roads',q,'other',qm)
