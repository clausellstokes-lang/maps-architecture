import sys;sys.path.insert(0,'/home/user/maps-scratch')
from geo import *
ev=load(sys.argv[1]);i=ev[0]
G=[(g['at']['x'],g['at']['y']) for g in i['gates']]
print('gates',G);print('crossings',[(tuple(c['entry'].values()),tuple(c['exit'].values()),c.get('routed')) for c in i['crossings']]);print('core',[len(c) for c in i['core']])
R=xy(i['ring']);print('ring0',len(i['ring0']),touches(xy(i['ring0'])));print('ring',len(R))
W=[xy(w['ring']) for w in i['waters']]
for t in touches(R):
    print(' T',t[:3]);a=t[0]
    for j in range(t[0]-2,t[1]+4): 
        q=R[j%len(R)];print('   ',j,q,'keep' if f'{q[0]},{q[1]}' in i['keep'] else '','GATE' if q in G else '','shore %.1f'%min(seg(q,w[k-1],w[k]) for w in W for k in range(len(w))), 'core %.1f'%min(seg(q,xy(c)[k-1],xy(c)[k]) for c in i['core'] for k in range(len(c))))
for e in ev[1:]:
    if e.get('line'):print(e['t'],[x[:3] for x in touches(xy(e['line']))][:8])
