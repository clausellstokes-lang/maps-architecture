"""Outer roads of the first wall: how far a road's end lies off its gate's own bearing, off its pick's, and the widest sector without a gate. usage: spread.py <jsonl>..."""
import json,sys,math,statistics as st
b=lambda p,c: math.degrees(math.atan2(p[0]-c[0],p[1]-c[1]))%360
g=lambda a,b: abs((a-b+180)%360-180)
for f in sys.argv[1:]:
    off=[];wide=[];towns=0;sect=[];near=[]
    for l in open(f):
        d=json.loads(l)
        if not d.get('walls') or d['kind']!='flat': continue
        c=d['centre']; W=d['walls'][0]; towns+=1; G=[b(p,c) for p in W['main']]; s=sorted(G); m=max((s[(i+1)%len(s)]-s[i])%360 for i in range(len(s))); sect.append((m,d['seed'])); near.append((min(math.dist(p,q)/100 for i,p in enumerate(W['main']) for q in W['main'][:i]),d['seed']))
        x0,y0=min(p[0] for p in d['frame']),min(p[1] for p in d['frame']); x1,y1=max(p[0] for p in d['frame']),max(p[1] for p in d['frame'])
        for w in d['ways']:
            if (w['stage'] or 1)!=1 or not w['pts']: continue
            for e in (0,-1):
                p=w['pts'][e]; r=min(p[0]-x0,x1-p[0],p[1]-y0,y1-p[1])
                if r<6000:
                    o=w['pts'][-1-e] if e==0 else w['pts'][0]; k=min(W['main'],key=lambda q:min(math.dist(q,z) for z in w['pts'][::3]+[o])); off.append((g(b(p,c),b(k,c)),d['seed']))
    print(f.split('/')[-1],'towns',towns,'outer ends',len(off),'over 20 deg off the gate',sum(x>20 for x,_ in off),'in towns',len({s for x,s in off if x>20}),'most',max(off)[0].__round__(),'| widest sector',[(round(a),s) for a,s in sorted(sect)[-4:]],'median',round(st.median(a for a,_ in sect)),'| nearest gates',[(round(a),s) for a,s in sorted(near)[:4]])
