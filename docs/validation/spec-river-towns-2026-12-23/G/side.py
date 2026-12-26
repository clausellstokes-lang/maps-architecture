"""side streets of S5c: count, length, turning per 100 m, dead ends, how far off the square they leave, how near the four directions of ... (figures per town, medians)"""
import json,sys,math,collections,statistics as st
import numpy as np
for a in sys.argv[1:]:
    lab,f=a.split('=',1); R=collections.defaultdict(list)
    for l in open(f):
        d=json.loads(l)
        if not d.get('net') or d.get('log'): continue
        P=[(w['c'],[(x/100,y/100) for x,y in w['pts']]) for w in d['net'] if len(w['pts'])>1]; deg=collections.Counter()
        for _,p in P:
            for u,v in zip(p,p[1:]): deg[u]+=1; deg[v]+=1
        S=[p for c,p in P if c not in('primary','through')]; T=[];L=[];dead=0;off=[]
        seg=[(u,v) for _,p in P for u,v in zip(p,p[1:])]; at=collections.defaultdict(list)
        for u,v in seg: at[u].append(v); at[v].append(u)
        for p in S:
            q=np.array(p); c=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(q,axis=0).T))]); L.append(c[-1]); dead+=(deg[p[0]]==1)+(deg[p[-1]]==1)
            if c[-1]>40:
                s=np.linspace(0,c[-1],max(2,int(c[-1]/10))+1); z=np.stack([np.interp(s,c,q[:,0]),np.interp(s,c,q[:,1])],1); h=np.unwrap(np.arctan2(*np.diff(z,axis=0).T[::-1])); T.append(math.degrees(np.abs(np.diff(h)).sum())/(c[-1]/100))
            for e,n in((p[0],p[1]),(p[-1],p[-2])):
                o=[v for v in at[e] if v!=n]
                if len(o)==2:
                    b=math.atan2(o[1][1]-o[0][1],o[1][0]-o[0][0]); k=math.degrees(math.atan2(n[1]-e[1],n[0]-e[0])-b)%180; off.append(abs(k-90))
        R['streets'].append(len(S)); R['length m'].append(st.median(L)); R['km'].append(sum(L)/1000); R['deg/100 m'].append(st.median(T)); R['dead ends/street'].append(dead/len(S)); R['off square'].append(st.median(off)); R['S5 s'].append(d['ms']['S5']/1000)
    print(lab,len(R['km']),{k:(round(st.median(v),2),round(min(v),2),round(max(v),2)) for k,v in R.items()})
