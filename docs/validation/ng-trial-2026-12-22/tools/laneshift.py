#!/usr/bin/env python3
"""laneshift.py <a.json> <b.json> : how far town b's lanes lie from town a's. Lanes sampled every 2 m; share of b's lane length farther than 1, 2, 5, 10 m from any lane of a."""
import json,sys,math,collections
def pts(f):
    j=json.load(open(f)); ids=set(j['laneIds']); P=[]
    for w in j['doc']['ways']:
        if w['id'].split('#')[0] not in ids: continue
        for a,b in zip(w['line'],w['line'][1:]):
            L=math.dist((a['x'],a['y']),(b['x'],b['y'])); n=max(1,round(L/200))
            P+=[(a['x']+(b['x']-a['x'])*(i+.5)/n,a['y']+(b['y']-a['y'])*(i+.5)/n,L/n) for i in range(n)]
    return P,len(j['laneIds']),len(j['doc']['blocks'])
A,la,ba=pts(sys.argv[1]); B,lb,bb=pts(sys.argv[2]); G=collections.defaultdict(list)
for x,y,_ in A: G[int(x//1500),int(y//1500)].append((x,y))
T=sum(l for *_,l in B); D={1:0,2:0,5:0,10:0}
for x,y,l in B:
    c,e=int(x//1500),int(y//1500); m=min((math.dist((x,y),q) for i in(-1,0,1) for k in(-1,0,1) for q in G.get((c+i,e+k),())),default=9e9)/100
    for t in D: D[t]+=l*(m>math.hypot(t,1))
print('lanes',la,'→',lb,'blocks',ba,'→',bb,'km',round(sum(l for *_,l in A)/1e5,1),'→',round(T/1e5,1),{f'>{t} m':f'{100*v/T:.0f} %' for t,v in D.items()})
