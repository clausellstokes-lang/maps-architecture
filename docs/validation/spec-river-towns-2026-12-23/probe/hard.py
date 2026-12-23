import json,sys,math
for f in sys.argv[1:]:
    n=t=0
    for l in open(f):
        d=json.loads(l); n+=1
        if d.get('log') or d.get('thrown'): print('REFUSED',f[-9:],d['kind'],d['seed'],(d.get('log') or [d.get('thrown')])[0][:160])
        if not d.get('walls'): continue
        for w in d['walls']:
            G=w['main']; m=min((math.dist(p,q)/100 for i,p in enumerate(G) for q in G[:i]),default=999)
            if m<150 or w['off']: print(f[-9:],d['kind'],d['seed'],'wall',w['stage'],'gates',len(G),'nearest',round(m),'off',w['off'])
    print(f,'towns',n)
