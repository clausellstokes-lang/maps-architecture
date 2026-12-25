import json,sys,math,glob
xy=lambda p:(p['x'],p['y'])
for f in sorted(glob.glob(''+(sys.argv[1] if len(sys.argv)>1 else "/home/user/maps-scratch/huntcause/dbg")+'/*.cd.jsonl')):
    d=json.loads(open(f).readlines()[-1])
    for u in d['u']:
        r=[xy(p) for p in u['l1'][0]]; E=set(zip(r,r[1:]+r[:1])); D=[(a,b) for a,b in E if (b,a) in E]
        kr=[xy(p) for q in u['kerb'] for p in q]
        def kd(p): return min(math.dist(p,k) for k in kr)
        # a doubled edge with the kerb far from it stands for no street: the kerb passes a street's dead end at half its width
        K=[(xy(a),xy(b)) for q in u['kerb'] for a,b in zip(q,q[1:]+q[:1])]
        def segd(p,a,b):
            dx,dy=b[0]-a[0],b[1]-a[1]; l=dx*dx+dy*dy; t=0 if l==0 else max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l)); return math.dist(p,(a[0]+dx*t,a[1]+dy*t))
        tot=str_=0
        for a,b in D:
            m=((a[0]+b[0])/2,(a[1]+b[1])/2); l=math.dist(a,b)/2/100; tot+=l
            if min(segd(m,p,q) for p,q in K)<700: str_+=l
        bl=sum(1 for t in u['tries'] if t['why']=='crossing')
        print(f.split('/')[-1][:-9],'face',len(r),'pts; doubled line',round(tot),'m, of it with a kerb within 7 m',round(str_),'m; tries',len(u['tries']),'crossing',bl)
