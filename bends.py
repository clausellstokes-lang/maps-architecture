# bends.py : flagged vertices between 0.71 and 1.42 cm off the segment of their two neighbours, on a run whose entity has no `shape` row there (S13 LINE 2's open band); from the arenas dumped at the end of S8
import re,math,collections
O='/home/user/maps-scratch/gi/out/p3-%s-ground_0.txt'
for t in ('relief-60-1','relief-60-2','relief-60-3','river-5','fusion-1','fusion-3','integrated-1','integrated-4'):
    fl={};adj=collections.defaultdict(list);sh=set()
    for l in open(O%t):
        l=l.rstrip('\n')
        if l[:2]=='v ':
            m=re.match(r'v (\S+) L(\d) f(\d+) ',l); fl[m[1]]=(int(m[2]),int(m[3]))
        elif l[:2]=='e ':
            m=re.match(r'e (\S+) (\S+) L(\d) \[(.*)\]$',l); rows=[r.split('/') for r in m[4].split(';') if r]
            for a,b in ((m[1],m[2]),(m[2],m[1])): adj[a].append((b,int(m[3]),rows))
        elif l[:7]=='#shape ':
            p=l.split(' '); sh.add((p[1],p[2]))
    P=lambda s:tuple(map(int,s.split(','))); n=0; hit={}; worst=0; far=0
    for v,(lv,f) in fl.items():
        if not f&4: continue
        n+=1; E=adj[v]
        for i in range(len(E)):
            for j in range(i+1,len(E)):
                (a,la,ra),(b,lb,rb)=E[i],E[j]
                if la!=lb: continue
                x=lambda rs:{'/'.join(r[1:-2]) for r in rs if int(r[-2])==la}
                for e in x(ra)&x(rb):
                    if (v,e) in sh or sum(any('/'.join(r[1:-2])==e and int(r[-2])<=la for r in rs) for _,l2,rs in E if l2<=la)!=2: continue
                    (ax,ay),(bx,by),(px,py)=P(a),P(b),P(v); dx,dy=bx-ax,by-ay; l2=dx*dx+dy*dy; d=(px-ax)*dx+(py-ay)*dy
                    if l2==0 or d<0 or d>l2: continue
                    o=abs(dx*(py-ay)-dy*(px-ax))/math.sqrt(l2); worst=max(worst,o)
                    if .71<o<=1.42: hit[(v,e)]=round(o,3)
                    elif o>1.42: far+=1
    print(t,'flagged',n,'| in the band',len(hit),dict(list(hit.items())[:6]),'| beyond it',far,'| farthest',round(worst,3),flush=True)
